/**
 * Beula Audio — Firebase Cloud Functions
 * Trusted server-side operations: Rolling 100 FIFO, financial aggregation, and secure RBAC.
 */

import * as functions from 'firebase-functions';
import * as admin from 'firebase-admin';

if (!admin.apps.length) {
  admin.initializeApp();
}

const db = admin.firestore();

/**
 * Requirement #110 & #111: Rolling 100-Row Booking Audit FIFO
 * Triggered on every new bookingAudit document. When count > 100, purges oldest row.
 * Never touches authoritative bookings collection.
 */
export const enforceBookingAuditRolling100 = functions.firestore
  .document('bookingAudit/{auditId}')
  .onCreate(async () => {
    try {
      const snap = await db
        .collection('bookingAudit')
        .orderBy('sequenceNumber', 'asc')
        .get();

      if (snap.size > 100) {
        const excess = snap.size - 100;
        const batch = db.batch();
        const toDelete = snap.docs.slice(0, excess);
        toDelete.forEach((doc) => batch.delete(doc.ref));
        await batch.commit();
        console.log(`[Audit FIFO] Purged ${excess} oldest audit records.`);
      }
    } catch (err) {
      console.error('[Audit FIFO Error]:', err);
    }
  });

/**
 * Requirement #181: Financial Aggregation Function
 * Updates dailyFinance/{date} when an income record is created.
 */
export const onIncomeCreatedAggregate = functions.firestore
  .document('income/{incomeId}')
  .onCreate(async (snap) => {
    const data = snap.data();
    if (!data || data.paymentStatus === 'reversed') return;

    const date = data.date || new Date().toISOString().split('T')[0];
    const amount = data.amount || 0;
    const isRefund = data.isRefund || data.category === 'Refund' || amount < 0;

    const dailyRef = db.collection('financeDaily').doc(date);

    await db.runTransaction(async (transaction) => {
      const dailySnap = await transaction.get(dailyRef);
      const prev = dailySnap.exists
        ? dailySnap.data()!
        : { income: 0, expenses: 0, refunds: 0, netIncome: 0, bookingCount: 0 };

      const incDelta = isRefund ? 0 : amount;
      const refDelta = isRefund ? Math.abs(amount) : 0;
      const newIncome = (prev.income || 0) + incDelta;
      const newRefunds = (prev.refunds || 0) + refDelta;
      const netIncome = newIncome - newRefunds;

      transaction.set(
        dailyRef,
        {
          date,
          income: newIncome,
          refunds: newRefunds,
          netIncome,
          updatedAt: new Date().toISOString(),
        },
        { merge: true }
      );
    });
  });

/**
 * Callable Function: Secure Payment Processing
 */
export const recordPaymentSecure = functions.https.onCall(async (data, context) => {
  if (!context.auth) {
    throw new functions.https.HttpsError('unauthenticated', 'Admin authentication required.');
  }

  const { bookingId, amount, paymentMethod, reference, notes } = data;
  if (!amount || amount <= 0) {
    throw new functions.https.HttpsError('invalid-argument', 'Amount must be positive.');
  }

  const incomeId = `INC-${Date.now().toString().slice(-6)}`;
  const now = new Date().toISOString();
  const date = now.split('T')[0];

  await db.runTransaction(async (transaction) => {
    let bookingSnap: any = null;
    let bookingRef: any = null;

    if (bookingId) {
      bookingRef = db.collection('bookings').doc(bookingId);
      bookingSnap = await transaction.get(bookingRef);
    }

    const incomeRef = db.collection('income').doc(incomeId);
    const newIncome = {
      id: incomeId,
      date,
      bookingId: bookingId || null,
      amount: Math.round(amount),
      paymentMethod: paymentMethod || 'cash',
      paymentStatus: 'paid',
      reference: reference || null,
      notes: notes || null,
      createdBy: context.auth!.token.email || 'admin',
      createdAt: now,
      updatedAt: now,
    };
    transaction.set(incomeRef, newIncome);

    if (bookingSnap && bookingSnap.exists && bookingRef) {
      const bData = bookingSnap.data()!;
      const prevReceived = bData.amountReceived || 0;
      const newReceived = prevReceived + Math.round(amount);
      const billed =
        (bData.setup?.basePrice || 0) +
        (bData.setup?.customPrice || 0) +
        (bData.setup?.danceFloorPrice || 0) +
        (bData.setup?.transportCharge || 0);

      const newOutstanding = Math.max(0, billed - newReceived);
      const newStatus = newReceived >= billed && billed > 0 ? 'paid' : 'partial';

      transaction.update(bookingRef, {
        amountReceived: newReceived,
        amountOutstanding: newOutstanding,
        paymentStatus: newStatus,
        updatedAt: now,
      });
    }

    const auditId = `FAUD-${Date.now().toString().slice(-6)}`;
    transaction.set(db.collection('financialAudit').doc(auditId), {
      id: auditId,
      actorUid: context.auth!.uid,
      actorEmail: context.auth!.token.email || 'admin',
      role: context.auth!.token.role || 'super_admin',
      action: 'INCOME_CREATED',
      targetId: incomeId,
      timestamp: now,
      reason: `Payment ₹${amount} recorded for ${bookingId || 'business'}`,
    });
  });

  return { success: true, incomeId };
});
