import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Terms of Service — Beula Audio",
  description: "Beula Audio terms of service — booking, payment, and service conditions.",
};

export default function TermsOfService() {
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
        Terms of Service
      </h1>
      <p className="text-zinc-400 mb-8 text-sm leading-relaxed">
        Last updated: December 5, 2026
      </p>

      <section className="mb-10">
        <h2 className="font-serif text-2xl font-bold mb-4">1. Agreement to Terms</h2>
        <p className="text-zinc-300 mb-4 leading-relaxed">
          By accessing or using beulaaudio.com (&quot;the Site&quot;) and making a booking
          through Beula Audio, you agree to these Terms of Service. If you do
          not agree, you may not use the Site or our services.
        </p>
      </section>

      <section className="mb-10">
        <h2 className="font-serif text-2xl font-bold mb-4">2. Booking Process</h2>
        <ul className="list-disc pl-6 text-zinc-300 mb-4 leading-relaxed space-y-2">
          <li>
            All bookings made through the Site are reservation requests and are
            subject to equipment availability.
          </li>
          <li>
            We confirm bookings by phone or email after checking our inventory
            for your event date and time.
          </li>
          <li>
            A booking is confirmed only when we contact you and you accept the
            final price, including any applicable transport charges.
          </li>
        </ul>
      </section>

      <section className="mb-10">
        <h2 className="font-serif text-2xl font-bold mb-4">3. Pricing and Fees</h2>
        <ul className="list-disc pl-6 text-zinc-300 mb-4 leading-relaxed space-y-2">
          <li>
            Package prices shown on the Site are base rates for the equipment
            only, excluding transportation.
          </li>
          <li>
            Transport/delivery charges depend on your event venue location and
            are quoted separately before confirmation.
          </li>
          <li>
            There are no hidden fees. All applicable charges are disclosed
            before you confirm your booking.
          </li>
          <li>
            Prices are in Indian Rupees (₹) and may be updated without notice.
            Existing bookings are honored at the quoted price.
          </li>
        </ul>
      </section>

      <section className="mb-10">
        <h2 className="font-serif text-2xl font-bold mb-4">4. Cancellation Policy</h2>
        <ul className="list-disc pl-6 text-zinc-300 mb-4 leading-relaxed space-y-2">
          <li>
            You may cancel a booking at any time before the event is completed,
            including after setup is &quot;on live,&quot; by contacting us.
          </li>
          <li>
            Bookings cannot be cancelled or modified after the event is marked
            as &quot;completed.&quot;
          </li>
          <li>
            Refunds, if applicable, are processed according to our
            <a href="/refund" className="text-amber-400 hover:underline">
              Refund Policy
            </a>
          .
          </li>
        </ul>
      </section>

      <section className="mb-10">
        <h2 className="font-serif text-2xl font-bold mb-4">5. Equipment and Setup</h2>
        <ul className="list-disc pl-6 text-zinc-300 mb-4 leading-relaxed space-y-2">
          <li>
            We provide audio and lighting equipment as described in your chosen
            package or custom configuration.
          </li>
          <li>
            Setup, operation, and teardown are performed by our crew at the
            agreed venue and time.
          </li>
          <li>
            The client is responsible for providing power access and a safe
            working area at the venue.
          </li>
        </ul>
      </section>

      <section className="mb-10">
        <h2 className="font-serif text-2xl font-bold mb-4">6. Client Responsibilities</h2>
        <ul className="list-disc pl-6 text-zinc-300 mb-4 leading-relaxed space-y-2">
          <li>Provide accurate contact and venue information.</li>
          <li>Ensure the venue is accessible for our delivery and setup crew.</li>
          <li>
            Be present or authorize a representative during the event for
            coordination.
          </li>
          <li>Use the equipment only as intended and report any damage
            immediately.</li>
        </ul>
      </section>

      <section className="mb-10">
        <h2 className="font-serif text-2xl font-bold mb-4">7. Limitation of Liability</h2>
        <p className="text-zinc-300 mb-4 leading-relaxed">
          Beula Audio is not liable for indirect, incidental, or consequential
          damages arising from your event, including but not limited to event
          delays, equipment malfunction beyond our control, or circumstances
          outside our reasonable control (force majeure). Our liability is
          limited to the amount paid for the affected booking.
        </p>
      </section>

      <section className="mb-10">
        <h2 className="font-serif text-2xl font-bold mb-4">8. Governing Law</h2>
        <p className="text-zinc-300 mb-4 leading-relaxed">
          These Terms are governed by the laws of India. Any disputes will be
          resolved in the courts of Tamil Nadu, India.
        </p>
      </section>

      <section className="mb-10">
        <h2 className="font-serif text-2xl font-bold mb-4">9. Contact Us</h2>
        <p className="text-zinc-300 mb-4 leading-relaxed">
          For questions about these Terms, contact us at:
        </p>
        <ul className="list-disc pl-6 text-zinc-300 mb-4 leading-relaxed space-y-2">
          <li><strong>Email:</strong> beulaaudio@gmail.com</li>
          <li><strong>Phone:</strong> +91 89395 30757</li>
        </ul>
      </section>
    </div>
  );
}