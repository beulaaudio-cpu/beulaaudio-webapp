import { NextRequest, NextResponse } from 'next/server';
import { getNeonSql } from '@/lib/neon/client';

export interface VerifiedAdmin {
  uid: string;
  email: string;
  role: 'super_admin' | 'manager' | 'technician';
  financeAccess: boolean;
}

interface Options {
  superOnly?: boolean;
  finance?: boolean;
}

/**
 * Verifies the caller's admin status using Neon database.
 * Expects Authorization header with admin email (simplified for free-tier session auth).
 */
export async function requireAdmin(
  req: NextRequest,
  opts: Options = {}
): Promise<{ admin: VerifiedAdmin } | { response: NextResponse }> {
  const header = req.headers.get('authorization') || '';
  const email = header.startsWith('Bearer ') ? header.slice(7).trim() : '';

  if (!email) {
    return { response: NextResponse.json({ error: 'Sign in required' }, { status: 401 }) };
  }

  try {
    const sql = getNeonSql();
    const rows = await sql`
      SELECT uid, email, name, role, enabled, finance_access
      FROM admins
      WHERE email = ${email} AND enabled = TRUE
      LIMIT 1;
    `;

    if (rows.length === 0) {
      return { response: NextResponse.json({ error: 'Not an administrator' }, { status: 403 }) };
    }

    const rec = rows[0];
    const role = (rec.role as VerifiedAdmin['role']) || 'technician';
    const financeAccess = role === 'super_admin' || (role === 'manager' && rec.finance_access === true);

    if (opts.superOnly && role !== 'super_admin') {
      return { response: NextResponse.json({ error: 'Super administrator only' }, { status: 403 }) };
    }
    if (opts.finance && !financeAccess) {
      return { response: NextResponse.json({ error: 'Finance access required' }, { status: 403 }) };
    }

    return {
      admin: {
        uid: rec.uid,
        email: rec.email,
        role,
        financeAccess,
      },
    };
  } catch {
    return { response: NextResponse.json({ error: 'Invalid or expired session' }, { status: 401 }) };
  }
}
