"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, User } from "lucide-react";
import { getAboutInfo, DEFAULT_ABOUT, AboutInfo } from "@/lib/aboutService";
import { convertGoogleDriveUrl } from "@/lib/projectsService";

export default function AboutMe() {
  const [about, setAbout] = useState<AboutInfo>(DEFAULT_ABOUT);

  useEffect(() => {
    getAboutInfo()
      .then((data) => {
        if (data) setAbout(data);
      })
      .catch((err) => console.warn("Could not fetch about info for component:", err));
  }, []);

  return (
    <section id="about" className="relative w-full bg-slate-950 px-6 pt-4 pb-28 text-white">
      <div className="pointer-events-none absolute bottom-0 left-1/2 h-[450px] w-[600px] -translate-x-1/2 rounded-full bg-violet-600/5 blur-[140px]" />

      <div className="mx-auto max-w-5xl">
        <div className="mb-12 h-[1px] w-full bg-gradient-to-r from-transparent via-slate-800/80 to-transparent" />

        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-50px" }}
          transition={{ duration: 0.6, type: "spring", stiffness: 80 }}
          className="group relative overflow-hidden rounded-3xl border border-slate-800 bg-slate-950/60 p-8 sm:p-12 transition-all duration-300 hover:border-violet-500/40 hover:bg-slate-900/50 shadow-2xl"
        >
          <div className="pointer-events-none absolute -inset-px rounded-3xl opacity-0 transition-opacity duration-300 group-hover:opacity-100 bg-[radial-gradient(500px_circle_at_center,rgba(139,92,246,0.08),transparent_80%)]" />

          <div className="relative z-10 flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
            
            <div className="flex flex-col sm:flex-row items-center sm:items-start gap-6 text-center sm:text-left">
              {/* Thumbnail of owner */}
              <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl overflow-hidden border border-slate-700 bg-slate-900 shrink-0 shadow-lg">
                <img
                  src={convertGoogleDriveUrl(about.heroImage || DEFAULT_ABOUT.heroImage)}
                  alt={about.name || "Owner"}
                  className="w-full h-full object-cover object-center"
                />
              </div>

              <div className="space-y-2 max-w-xl">
                <div className="inline-flex items-center gap-2 rounded-full border border-violet-500/20 bg-violet-500/10 px-3.5 py-1 text-xs font-semibold text-violet-400">
                  <User className="h-3.5 w-3.5" />
                  <span>ABOUT {about.name ? about.name.toUpperCase() : "THE OWNER"}</span>
                </div>
                <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white font-serif">
                  {about.name || DEFAULT_ABOUT.name}
                </h2>
                <p className="text-xs sm:text-sm font-semibold text-violet-300">
                  {about.title || DEFAULT_ABOUT.title}
                </p>
                <p className="text-xs leading-relaxed text-slate-400 font-light line-clamp-2">
                  {about.uxTitle || DEFAULT_ABOUT.uxTitle}
                </p>
              </div>
            </div>

            <div className="flex justify-center md:justify-end pt-2 md:pt-0 shrink-0">
              <Link
                href="/about"
                className="group/btn inline-flex items-center gap-2.5 rounded-full bg-white px-7 py-3.5 text-sm font-semibold text-slate-950 transition-all duration-300 hover:bg-violet-100 hover:shadow-lg hover:shadow-violet-500/20"
              >
                <span>Explore Full Story</span>
                <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover/btn:translate-x-1 text-slate-950" />
              </Link>
            </div>

          </div>
        </motion.div>
      </div>
    </section>
  );
}
