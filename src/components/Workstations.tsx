"use client";

import { useEffect, useState } from "react";
import { Wrench } from "lucide-react";
import { AboutInfo, DEFAULT_ABOUT, getAboutInfo } from "@/lib/aboutService";

export default function Workstations() {
  const [about, setAbout] = useState<AboutInfo>(DEFAULT_ABOUT);

  useEffect(() => {
    let active = true;
    getAboutInfo()
      .then((data) => {
        if (active) setAbout(data);
      })
      .catch((error) => console.error("Could not load profile tools:", error));

    return () => {
      active = false;
    };
  }, []);

  const tools = about.tools.filter((tool) => tool.trim());

  return (
    <section id="workstations" className="bg-white px-6 py-24 text-slate-900">
      <div className="mx-auto max-w-6xl">
        <div className="mb-10 flex items-end justify-between gap-4 border-b border-slate-200 pb-6">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-violet-600">Applications</p>
            <h2 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">Workstations &amp; Applications</h2>
          </div>
          <Wrench className="mb-1 hidden text-violet-600 sm:block" size={22} />
        </div>

        {tools.length === 0 ? (
          <p className="rounded-2xl border border-dashed border-slate-300 px-6 py-10 text-center text-sm text-slate-500">
            No tools have been added to the owner profile.
          </p>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {tools.map((tool) => (
              <article key={tool} className="group flex min-h-28 items-center gap-4 rounded-2xl border border-slate-200 bg-white p-5 transition hover:border-violet-200 hover:bg-violet-50/40">
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-sm font-bold text-violet-800 transition group-hover:bg-white">
                  {tool.trim().slice(0, 2).toUpperCase()}
                </span>
                <h3 className="text-sm font-semibold text-slate-800">{tool}</h3>
              </article>
            ))}
          </div>
        )}
        <p className="mt-5 text-xs text-slate-500">Manage this list from the Workstations &amp; Applications dashboard.</p>
      </div>
    </section>
  );
}
