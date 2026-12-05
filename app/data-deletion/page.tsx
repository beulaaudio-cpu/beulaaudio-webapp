import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Data Deletion — Beula Audio",
  description: "Request deletion of your personal data from Beula Audio.",
};

export default function DataDeletionPage() {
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
        Data Deletion Request
      </h1>
      <p className="text-zinc-400 mb-8 text-sm leading-relaxed">
        Exercise your right to erasure (&quot;right to be forgotten&quot;) under data
        protection law.
      </p>

      <section className="mb-10">
        <h2 className="font-serif text-2xl font-bold mb-4">How It Works</h2>
        <p className="text-zinc-300 mb-4 leading-relaxed">
          Submit the form below with your name and phone number. We will locate
          any booking records associated with your contact details and delete
          them from our systems. You will receive a confirmation by email or
          phone once the deletion is complete.
        </p>
        <p className="text-zinc-400 text-sm leading-relaxed">
          Deleted data cannot be recovered. If you need to make a new booking in
          the future, you will need to create a new reservation.
        </p>
      </section>

      <section className="mb-10">
        <h2 className="font-serif text-2xl font-bold mb-4">Request Deletion</h2>
        <form className="space-y-4 max-w-lg">
          <div>
            <label className="block font-mono text-[10px] tracking-wider text-zinc-400 uppercase mb-1.5 font-semibold">
              Full Name
            </label>
            <input
              type="text"
              required
              placeholder="e.g. Suresh Kumar"
              className="w-full pl-4 pr-4 py-3 rounded-xl border border-white/15 bg-black text-white font-sans text-sm focus:border-amber-400 focus:outline-none transition-colors"
            />
          </div>

          <div>
            <label className="block font-mono text-[10px] tracking-wider text-zinc-400 uppercase mb-1.5 font-semibold">
              Phone Number
            </label>
            <input
              type="tel"
              required
              inputMode="numeric"
              placeholder="e.g. 9876543210"
              className="w-full pl-4 pr-4 py-3 rounded-xl border border-white/15 bg-black text-white font-sans text-sm focus:border-amber-400 focus:outline-none transition-colors"
            />
          </div>

          <div>
            <label className="block font-mono text-[10px] tracking-wider text-zinc-400 uppercase mb-1.5 font-semibold">
              Booking Reference ID (optional)
            </label>
            <input
              type="text"
              placeholder="e.g. BK-ABC123"
              className="w-full pl-4 pr-4 py-3 rounded-xl border border-white/15 bg-black text-white font-sans text-sm focus:border-amber-400 focus:outline-none transition-colors"
            />
          </div>

          <div className="pt-4">
            <button
              type="submit"
              className="w-full px-8 py-3 rounded-full bg-amber-400 hover:bg-amber-300 text-black font-mono text-xs font-bold tracking-widest uppercase transition-colors flex items-center justify-center gap-2 active:scale-95 shadow-[0_0_20px_rgba(251,191,36,0.3)]"
            >
              Submit Deletion Request
            </button>
          </div>
        </form>
      </section>

      <section className="mb-10">
        <h2 className="font-serif text-2xl font-bold mb-4">Contact Us Instead</h2>
        <p className="text-zinc-300 mb-4 leading-relaxed">
          Prefer to request deletion by phone or email? Contact us directly:
        </p>
        <ul className="list-disc pl-6 text-zinc-300 mb-4 leading-relaxed space-y-2">
          <li>
            <strong>Email:</strong> beulaaudio@gmail.com
          </li>
          <li>
            <strong>Phone:</strong> +91 89395 30757
          </li>
          <li>
            <strong>Subject:</strong> Data Deletion Request — [Your Name]
          </li>
        </ul>
      </section>
    </div>
  );
}