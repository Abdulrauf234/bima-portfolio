import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

export default function ThankYou() {
  return (
    <section className="bg-white px-6 py-20 text-slate-900 sm:py-24">
      <div className="relative mx-auto flex max-w-5xl flex-col items-start justify-between gap-7 overflow-hidden rounded-3xl border border-slate-200 bg-slate-50 px-7 py-8 sm:flex-row sm:items-center sm:px-10 sm:py-9">
        <div className="pointer-events-none absolute -right-12 -top-24 h-56 w-56 rounded-full border border-violet-200" />
        <div className="pointer-events-none absolute -right-4 -top-16 h-40 w-40 rounded-full border border-violet-200/80" />
        <div className="relative">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-violet-700">A closing note</p>
          <h2 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">Thank You for Visiting.</h2>
          <p className="mt-3 max-w-xl text-sm leading-6 text-slate-600">
            Thank you for taking the time to explore the work and information on this site.
          </p>
        </div>
        <Link href="#contact" className="relative inline-flex shrink-0 items-center gap-2 rounded-full bg-slate-900 px-5 py-3 text-sm font-semibold text-white transition hover:bg-violet-700">
          Get in touch <ArrowUpRight size={16} />
        </Link>
      </div>
    </section>
  );
}
