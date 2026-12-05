import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Cookie Policy — Beula Audio",
  description: "Beula Audio cookie policy — what cookies we use and why.",
};

export default function CookiePolicy() {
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
        Cookie Policy
      </h1>
      <p className="text-zinc-400 mb-8 text-sm leading-relaxed">
        Last updated: December 5, 2026
      </p>

      <section className="mb-10">
        <h2 className="font-serif text-2xl font-bold mb-4">1. What Are Cookies</h2>
        <p className="text-zinc-300 mb-4 leading-relaxed">
          Cookies are small text files stored on your device when you visit a
          website. They help the site remember your preferences, maintain your
          session, and improve functionality.
        </p>
      </section>

      <section className="mb-10">
        <h2 className="font-serif text-2xl font-bold mb-4">2. Cookies We Use</h2>
        <p className="text-zinc-300 mb-4 leading-relaxed">
          We use only essential cookies. We do not use advertising, analytics,
          or third-party tracking cookies.
        </p>
        <table className="w-full text-left text-zinc-300 mb-4">
          <thead>
            <tr className="border-b border-white/10">
              <th className="pb-2 text-xs font-mono text-zinc-500">Cookie</th>
              <th className="pb-2 text-xs font-mono text-zinc-500">Purpose</th>
              <th className="pb-2 text-xs font-mono text-zinc-500">Expires</th>
            </tr>
          </thead>
          <tbody>
            <tr className="border-b border-white/10">
              <td className="py-2 text-sm font-mono">beula_session</td>
              <td className="py-2 text-sm">Maintains your signed-in session (admin/client dashboard).</td>
              <td className="py-2 text-sm">7 days</td>
            </tr>
            <tr className="border-b border-white/10">
              <td className="py-2 text-sm font-mono">beula_csrf</td>
              <td className="py-2 text-sm">Cross-site request forgery protection for state-changing actions.</td>
              <td className="py-2 text-sm">7 days</td>
            </tr>
          </tbody>
        </table>
      </section>

      <section className="mb-10">
        <h2 className="font-serif text-2xl font-bold mb-4">3. Third-Party Cookies</h2>
        <p className="text-zinc-300 mb-4 leading-relaxed">
          We do not set third-party cookies, and we do not allow advertisers or
          analytics providers to track you through our Site.
        </p>
      </section>

      <section className="mb-10">
        <h2 className="font-serif text-2xl font-bold mb-4">4. Your Choices</h2>
        <ul className="list-disc pl-6 text-zinc-300 mb-4 leading-relaxed space-y-2">
          <li>
            You can accept or decline cookies through the cookie consent banner
            on your first visit.
          </li>
          <li>
            You can delete or block cookies at any time through your browser
            settings. Note that disabling essential cookies may prevent you from
            signing in or completing a booking.
          </li>
        </ul>
      </section>

      <section className="mb-10">
        <h2 className="font-serif text-2xl font-bold mb-4">5. Contact Us</h2>
        <p className="text-zinc-300 mb-4 leading-relaxed">
          For questions about this Cookie Policy, contact us at
          <strong>beulaaudio@gmail.com</strong> or call
          <strong>+91 89395 30757</strong>.
        </p>
      </section>
    </div>
  );
}