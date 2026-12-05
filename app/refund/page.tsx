import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Refund Policy — Beula Audio",
  description: "Beula Audio refund policy — cancellation and refund terms for event bookings.",
};

export default function RefundPolicy() {
  return (
    <div className="max-w-3xl mx-auto px-6 sm:px-10 lg:px-16 py-12 text-white">
      <nav className="mb-10 flex items-center gap-2">
        <Link
          href="/"
          className="text-xs font-mono text-zinc-400 hover:text-amber-300 transition-colors"
        >
          ← Back to Home
        </Link>
      </nav>

      <h1 className="font-serif text-4xl sm:text-5xl font-bold mb-6 tracking-tight">
        Refund Policy
      </h1>
      <p className="text-zinc-400 mb-8 text-sm leading-relaxed">
        Last updated: December 5, 2026
      </p>

      <section className="mb-10">
        <h2 className="font-serif text-2xl font-bold mb-4">1. Overview</h2>
        <p className="text-zinc-300 mb-4 leading-relaxed">
          We aim to deliver every event on time and as promised. If circumstances
          change, this Refund Policy explains your options for cancelling a
          booking and receiving a refund.
        </p>
      </section>

      <section className="mb-10">
        <h2 className="font-serif text-2xl font-bold mb-4">2. Cancellations by You</h2>
        <ul className="list-disc pl-6 text-zinc-300 mb-4 leading-relaxed space-y-2">
          <li>
            You may cancel your booking at any time before the event is marked as
            <strong>completed</strong>. Cancellation is allowed even after the
            equipment is &quot;on live&quot; at your venue.
          </li>
          <li>
            To cancel, contact us by phone or email with your booking reference
            ID.
          </li>
          <li>
            Cancellations made more than 7 days before the event date are
            eligible for a full refund of any advance payment made.
          </li>
          <li>
            Cancellations made within 7 days of the event date may be subject to
            a cancellation fee covering non-recoverable costs (transport,
            crew scheduling, etc.), communicated to you before the refund is
            processed.
          </li>
        </ul>
      </section>

      <section className="mb-10">
        <h2 className="font-serif text-2xl font-bold mb-4">3. Cancellations by Beula Audio</h2>
        <p className="text-zinc-300 mb-4 leading-relaxed">
          If we are unable to fulfill your booking due to equipment failure,
          crew unavailability, or other circumstances within our control, we will:
        </p>
        <ul className="list-disc pl-6 text-zinc-300 mb-4 leading-relaxed space-y-2">
          <li>Notify you as soon as possible.</li>
          <li>Offer an alternative date or equivalent equipment, if available.</li>
          <li>
            Provide a full refund of any advance payment if no suitable
            alternative is acceptable to you.
          </li>
        </ul>
      </section>

      <section className="mb-10">
        <h2 className="font-serif text-2xl font-bold mb-4">4. Refund Processing</h2>
        <ul className="list-disc pl-6 text-zinc-300 mb-4 leading-relaxed space-y-2">
          <li>
            Approved refunds are processed within 7–10 business days.
          </li>
          <li>
            Refunds are issued through the same method used for payment (cash,
            bank transfer, or UPI), as agreed with you.
          </li>
          <li>
            We do not refund amounts paid for transportation if the crew has
            already dispatched to your venue.
          </li>
        </ul>
      </section>

      <section className="mb-10">
        <h2 className="font-serif text-2xl font-bold mb-4">5. No-Show Policy</h2>
        <p className="text-zinc-300 mb-4 leading-relaxed">
          If the event proceeds but no client representative is available at the
          venue for setup, the booking may be treated as cancelled by you, and
          refund eligibility will be assessed under Section 2.
        </p>
      </section>

      <section className="mb-10">
        <h2 className="font-serif text-2xl font-bold mb-4">6. Contact Us</h2>
        <p className="text-zinc-300 mb-4 leading-relaxed">
          To request a cancellation or refund, contact us at:
        </p>
        <ul className="list-disc pl-6 text-zinc-300 mb-4 leading-relaxed space-y-2">
          <li><strong>Email:</strong> beulaaudio@gmail.com</li>
          <li><strong>Phone:</strong> +91 89395 30757</li>
          <li><strong>Include:</strong> Your name, phone, and booking reference ID.</li>
        </ul>
      </section>
    </div>
  );
}