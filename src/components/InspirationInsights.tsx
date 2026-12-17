"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { ArrowUpRight, Loader2 } from "lucide-react";
import { AboutInfo, DEFAULT_ABOUT, getAboutInfo, InsightEntry } from "@/lib/aboutService";

export default function InspirationInsights() {
  const [items, setItems] = useState<InsightEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    getAboutInfo()
      .then((data: AboutInfo) => {
        if (active) setItems((data.insights || DEFAULT_ABOUT.insights).filter((item) => item.published));
      })
      .catch((cause) => {
        console.error("Could not load inspiration items:", cause);
        if (active) setError("Inspiration items could not be loaded.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  return (
    <section id="insights" className="bg-[#faf9f7] px-6 py-24 text-slate-900">
      <div className="mx-auto max-w-6xl">
        <div className="mb-10 max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-violet-600">Collected notes</p>
          <h2 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">Inspiration &amp; Insights</h2>
          <p className="mt-3 text-sm leading-6 text-slate-600">Owner-published references and discoveries.</p>
        </div>

        {loading ? (
          <div className="flex items-center gap-2 py-8 text-sm text-slate-500" role="status">
            <Loader2 className="animate-spin" size={18} /> Loading inspiration
          </div>
        ) : error ? (
          <p className="py-6 text-sm text-rose-700" role="alert">{error}</p>
        ) : items.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 px-6 py-10 text-center text-sm text-slate-500">
            No inspiration has been published yet.
          </div>
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {items.map((item) => (
              <article key={item.id} className="overflow-hidden rounded-2xl border border-slate-200 bg-white transition hover:-translate-y-1 hover:shadow-xl hover:shadow-slate-900/5">
                {item.imageUrl && (
                  <div className="relative aspect-[4/3] w-full">
                    <Image src={item.imageUrl} alt="" fill sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw" className="object-cover" />
                  </div>
                )}
                <div className="space-y-3 p-5">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-violet-700">{item.category}</p>
                  <h3 className="text-lg font-semibold tracking-tight">{item.title}</h3>
                  {item.description && <p className="text-sm leading-6 text-slate-600">{item.description}</p>}
                  {item.sourceUrl && (
                    <a href={item.sourceUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-xs font-semibold text-violet-700 hover:text-violet-950">
                      Visit source <ArrowUpRight size={14} />
                    </a>
                  )}
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
