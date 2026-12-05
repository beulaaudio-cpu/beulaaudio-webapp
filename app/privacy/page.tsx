import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Privacy Policy — Beula Audio",
  description: "Beula Audio privacy policy — how we collect, use, and protect your personal data.",
};

export default function PrivacyPolicy() {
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
        Privacy Policy
      </h1>
      <p className="text-zinc-400 mb-8 text-sm leading-relaxed">
        Last updated: December 5, 2026
      </p>

      <section className="mb-10">
        <h2 className="font-serif text-2xl font-bold mb-4">1. Introduction</h2>
        <p className="text-zinc-300 mb-4 leading-relaxed">
          Beula Audio (&quot;we,&quot; &quot;us,&quot; or &quot;our&quot;) operates beulaaudio.com and related
          services. This Privacy Policy explains what personal information we
          collect, how we use it, and your rights regarding that data.
        </p>
      </section>

      <section className="mb-10">
        <h2 className="font-serif text-2xl font-bold mb-4">2. Information We Collect</h2>
        <p className="text-zinc-300 mb-4 leading-relaxed">
          We collect only the personal data necessary to provide our audio
          equipment rental and event production services:
        </p>
        <ul className="list-disc pl-6 text-zinc-300 mb-4 leading-relaxed space-y-2">
          <li>
            <strong>Name and phone number:</strong> For booking coordination and
            event-day contact.
          </li>
          <li>
            <strong>Event details:</strong> Event date, timing, district, and
            venue address to schedule delivery and setup.
          </li>
          <li>
            <strong>Equipment selection:</strong> Which audio/lighting package
            or custom items you reserve.
          </li>
          <li>
            <strong>Email address (optional):</strong> For booking confirmations
            and updates, if you provide it.
          </li>
          <li>
            <strong>Account information (authenticated users):</strong> Email and
            profile data if you sign in via our secure session system.
          </li>
        </ul>
        <p className="text-zinc-400 text-sm">
          We do <em>not</em> collect payment card numbers, government IDs, or
          sensitive personal data. Payments are handled offline/in person.
        </p>
      </section>

      <section className="mb-10">
        <h2 className="font-serif text-2xl font-bold mb-4">3. How We Use Your Data</h2>
        <ul className="list-disc pl-6 text-zinc-300 mb-4 leading-relaxed space-y-2">
          <li>To process and confirm your equipment reservation.</li>
          <li>To coordinate delivery, setup, and on-site logistics.</li>
          <li>To contact you about your booking status or schedule changes.</li>
          <li>To operate and improve our website and services.</li>
          <li>To comply with legal obligations and resolve disputes.</li>
        </ul>
      </section>

      <section className="mb-10">
        <h2 className="font-serif text-2xl font-bold mb-4">4. Data Sharing</h2>
        <p className="text-zinc-300 mb-4 leading-relaxed">
          We do not sell, rent, or trade your personal data to third parties.
          We may share data only with:
        </p>
        <ul className="list-disc pl-6 text-zinc-300 mb-4 leading-relaxed space-y-2">
          <li>
            Service providers directly involved in delivering your event (e.g.,
            delivery partners), limited to what they need to perform their role.
          </li>
          <li>Legal authorities if required by law or to protect rights and safety.</li>
        </ul>
      </section>

      <section className="mb-10">
        <h2 className="font-serif text-2xl font-bold mb-4">5. Data Retention</h2>
        <p className="text-zinc-300 mb-4 leading-relaxed">
          Booking records are retained for as long as needed to fulfill your
          service, handle payments, and meet tax/accounting obligations. You may
          request deletion at any time using the process in Section 8.
        </p>
      </section>

      <section className="mb-10">
        <h2 className="font-serif text-2xl font-bold mb-4">6. Cookies</h2>
        <p className="text-zinc-300 mb-4 leading-relaxed">
          We use essential cookies for session management and site functionality.
          We do not use advertising or tracking cookies. See our
          <a href="/cookies" className="text-amber-400 hover:underline">
            Cookie Policy
          </a>
          for details.
        </p>
      </section>

      <section className="mb-10">
        <h2 className="font-serif text-2xl font-bold mb-4">7. Your Rights</h2>
        <p className="text-zinc-300 mb-4 leading-relaxed">
          You have the right to:
        </p>
        <ul className="list-disc pl-6 text-zinc-300 mb-4 leading-relaxed space-y-2">
          <li>Access the personal data we hold about you.</li>
          <li>Correct inaccurate information.</li>
          <li>Request deletion of your data (&quot;right to be forgotten&quot;).</li>
          <li>Withdraw consent where we rely on it.</li>
          <li>Lodge a complaint with a supervisory authority.</li>
        </ul>
      </section>

      <section className="mb-10">
        <h2 className="font-serif text-2xl font-bold mb-4">8. Data Deletion Request</h2>
        <p className="text-zinc-300 mb-4 leading-relaxed">
          To request access to, correction of, or deletion of your personal
          data, contact us at:
        </p>
        <p className="text-amber-300 font-mono text-sm mb-4">
          beulaaudio@gmail.com
        </p>
        <p className="text-zinc-400 text-sm">
          Include your name, phone number, and booking reference (if available).
          We will respond within 30 days.
        </p>
      </section>

      <section className="mb-10">
        <h2 className="font-serif text-2xl font-bold mb-4">9. Security</h2>
        <p className="text-zinc-300 mb-4 leading-relaxed">
          We store booking data in a secured PostgreSQL database with encrypted
          connections and role-based access. Session authentication uses
          httpOnly, Secure, SameSite cookies. However, no internet transmission
          is 100% secure, and we cannot guarantee absolute security.
        </p>
      </section>

      <section className="mb-10">
        <h2 className="font-serif text-2xl font-bold mb-4">10. Changes to This Policy</h2>
        <p className="text-zinc-300 mb-4 leading-relaxed">
          We may update this Privacy Policy from time to time. Changes are
          posted on this page with an updated &quot;Last updated&quot; date.
        </p>
      </section>

      <section className="mb-10">
        <h2 className="font-serif text-2xl font-bold mb-4">11. Contact Us</h2>
        <p className="text-zinc-300 mb-4 leading-relaxed">
          For questions about this Privacy Policy or your data, contact:
        </p>
        <ul className="list-disc pl-6 text-zinc-300 mb-4 leading-relaxed space-y-2">
          <li><strong>Email:</strong> beulaaudio@gmail.com</li>
          <li><strong>Phone:</strong> +91 89395 30757</li>
          <li><strong>Address:</strong> Beula Audio, Tamil Nadu, India</li>
        </ul>
      </section>
    </div>
  );
}