"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  User,
  Sparkles,
  Briefcase,
  GraduationCap,
  Wrench,
  CheckCircle2,
  Mail,
  MapPin,
  Loader2,
  ShieldCheck,
} from "lucide-react";
import CursorGlow from "@/components/CursorGlow";
import Navbar from "@/components/Navbar";
import { getAboutInfo, DEFAULT_ABOUT, AboutInfo } from "@/lib/aboutService";
import { convertGoogleDriveUrl } from "@/lib/projectsService";

export default function AboutPage() {
  const [about, setAbout] = useState<AboutInfo>(DEFAULT_ABOUT);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    setIsLoading(false);
    getAboutInfo()
      .then((data) => {
        if (data) setAbout(data);
      })
      .catch((err) => console.warn("Failed to load custom about data:", err));
  }, []);

  return (
    <main className="relative min-h-screen w-full bg-slate-950 text-white overflow-x-hidden">
      <CursorGlow />
      <Navbar />

      {/* Subtle Background Glow Elements */}
      <div className="pointer-events-none absolute top-0 left-1/2 -translate-x-1/2 h-[500px] w-[800px] rounded-full bg-violet-600/10 blur-[140px]" />
      <div className="pointer-events-none absolute bottom-0 right-0 h-[400px] w-[500px] bg-sky-600/5 blur-[120px]" />

      <section className="relative z-10 mx-auto max-w-5xl px-6 pt-32 pb-28">
        
        {/* Navigation Back Link */}
        <div className="mb-8">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-400 hover:text-white transition-colors"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Back to Portfolio</span>
          </Link>
        </div>

        {/* HERO SECTION: Apple White & Dark Blue Fusion Card */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, type: "spring", stiffness: 80 }}
          className="relative overflow-hidden rounded-3xl border border-slate-800 bg-gradient-to-b from-slate-900 to-slate-950 shadow-2xl p-8 sm:p-12 mb-16"
        >
          {/* Subtle Ambient Radial Highlight */}
          <div className="pointer-events-none absolute -inset-px rounded-3xl bg-[radial-gradient(600px_circle_at_top_right,rgba(139,92,246,0.12),transparent_70%)]" />

          <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            
            {/* Owner Hero Image Container (Apple Minimalism Frame) */}
            <div className="lg:col-span-4 flex justify-center">
              <div className="relative group w-48 h-48 sm:w-56 sm:h-56 lg:w-64 lg:h-64 rounded-3xl p-2 bg-gradient-to-b from-white via-slate-100 to-slate-200 shadow-2xl border border-white/60 dark:border-slate-700/60 shrink-0 transition-transform duration-500 hover:scale-[1.02]">
                <div className="w-full h-full rounded-2xl overflow-hidden bg-slate-900 relative">
                  <img
                    src={
                      convertGoogleDriveUrl(
                        about.heroImage || DEFAULT_ABOUT.heroImage
                      )
                    }
                    alt={about.name || "Portfolio Owner"}
                    className="w-full h-full object-cover object-center transition-transform duration-700 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950/60 via-transparent to-transparent opacity-60" />
                </div>

                {/* Status indicator badge */}
                <div className="absolute -bottom-3 left-1/2 -translate-x-1/2 whitespace-nowrap bg-white text-slate-950 px-3.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest shadow-xl border border-slate-200 flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                  <span>{about.badgeText || "Available for Hire"}</span>
                </div>
              </div>
            </div>

            {/* Owner Hero Information Text */}
            <div className="lg:col-span-8 space-y-5 text-center lg:text-left">
              
              <div className="inline-flex items-center gap-2 rounded-full border border-violet-500/30 bg-violet-500/10 px-3.5 py-1 text-xs font-semibold text-violet-300">
                <User className="h-3.5 w-3.5 text-violet-400" />
                <span>ABOUT THE OWNER</span>
              </div>

              {/* Owner Name */}
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-white font-serif">
                {about.name || DEFAULT_ABOUT.name}
              </h1>

              {/* Owner Main Title */}
              <h2 className="text-lg sm:text-xl font-medium text-violet-300 tracking-wide">
                {about.title || DEFAULT_ABOUT.title}
              </h2>

              {/* Owner UX Design Tagline / Subtitle */}
              <div className="inline-block rounded-2xl bg-white/95 dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 p-4 sm:p-5 shadow-lg">
                <p className="text-sm font-semibold text-slate-900 dark:text-slate-200 leading-relaxed">
                  ✨ {about.uxTitle || DEFAULT_ABOUT.uxTitle}
                </p>
              </div>

              {/* Contact meta */}
              <div className="pt-2 flex flex-wrap items-center justify-center lg:justify-start gap-4 text-xs font-medium text-slate-400">
                {about.location && (
                  <span className="flex items-center gap-1.5">
                    <MapPin size={14} className="text-violet-400" />
                    {about.location}
                  </span>
                )}
                {about.email && (
                  <span className="flex items-center gap-1.5">
                    <Mail size={14} className="text-violet-400" />
                    {about.email}
                  </span>
                )}
              </div>

            </div>

          </div>
        </motion.div>

        {/* SECTION 2: BIOGRAPHY (Apple White Card Style) */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-50px" }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/80 p-8 sm:p-10 shadow-xl space-y-6 text-slate-800 dark:text-slate-200 mb-12"
        >
          <div className="flex items-center gap-2.5 pb-2 border-b border-slate-200 dark:border-slate-800">
            <Sparkles className="h-5 w-5 text-violet-500" />
            <h3 className="text-xl font-bold tracking-tight text-slate-900 dark:text-white">
              Biography &amp; Philosophy
            </h3>
          </div>

          <div className="space-y-4 text-sm sm:text-base leading-relaxed font-light text-slate-700 dark:text-slate-300">
            {about.biography && about.biography.length > 0 ? (
              about.biography.map((para, idx) => <p key={idx}>{para}</p>)
            ) : (
              DEFAULT_ABOUT.biography.map((para, idx) => <p key={idx}>{para}</p>)
            )}
          </div>
        </motion.div>

        {/* SECTION 3: KEY CONTRIBUTIONS & DESIGN APPROACH */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-12">
          
          {/* Contributions Card */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-50px" }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="rounded-3xl border border-slate-800 bg-slate-900/90 p-8 shadow-xl space-y-6"
          >
            <div className="flex items-center gap-2 text-violet-400">
              <CheckCircle2 className="h-5 w-5" />
              <h3 className="text-xs font-bold uppercase tracking-wider">What I Contribute</h3>
            </div>
            
            <div className="space-y-3">
              {(about.contributions || DEFAULT_ABOUT.contributions).map((item, idx) => (
                <div
                  key={idx}
                  className="flex items-start gap-3 rounded-2xl border border-slate-800 bg-slate-950/60 p-3.5 text-xs font-medium text-slate-200 hover:border-violet-500/40 transition-colors"
                >
                  <span className="flex h-5 w-5 items-center justify-center rounded-full bg-violet-600/20 text-violet-400 text-[10px] font-bold shrink-0 mt-0.5">
                    ✓
                  </span>
                  <span>{item}</span>
                </div>
              ))}
            </div>
          </motion.div>

          {/* Design Approach Card (Apple Crisp Box) */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-50px" }}
            transition={{ duration: 0.5, delay: 0.3 }}
            className="rounded-3xl border border-violet-500/30 bg-gradient-to-br from-violet-950/40 via-slate-900 to-slate-950 p-8 shadow-xl flex flex-col justify-between space-y-6"
          >
            <div className="space-y-4">
              <div className="flex items-center gap-2 text-violet-300">
                <ShieldCheck className="h-5 w-5 text-violet-400" />
                <h3 className="text-xs font-bold uppercase tracking-wider">Design Approach</h3>
              </div>
              
              <blockquote className="text-sm sm:text-base italic font-serif leading-relaxed text-slate-200 border-l-2 border-violet-400 pl-4 py-1">
                "{about.approach || DEFAULT_ABOUT.approach}"
              </blockquote>
            </div>

            <div className="pt-4 border-t border-slate-800/80">
              <span className="text-xs font-mono text-violet-400 uppercase tracking-widest block">
                Human-Centered Strategy
              </span>
            </div>
          </motion.div>

        </div>

        {/* SECTION 4: SKILLS & TOOLS (Interactive Badge Grid) */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-50px" }}
          transition={{ duration: 0.5, delay: 0.4 }}
          className="rounded-3xl border border-slate-800 bg-slate-900/60 p-8 sm:p-10 shadow-xl space-y-6 mb-12"
        >
          <div className="flex items-center gap-2 text-violet-400">
            <Wrench className="h-5 w-5" />
            <h3 className="text-xs font-bold uppercase tracking-wider">Core Skills &amp; Tools</h3>
          </div>

          <div className="flex flex-wrap gap-2.5">
            {(about.skills || DEFAULT_ABOUT.skills).map((skill, idx) => (
              <span
                key={idx}
                className="rounded-full border border-slate-700/80 bg-slate-800/70 px-4 py-2 text-xs font-semibold text-slate-200 hover:border-violet-500 hover:text-white transition-all shadow-sm"
              >
                {skill}
              </span>
            ))}
            {(about.tools || DEFAULT_ABOUT.tools).map((tool, idx) => (
              <span
                key={`tool-${idx}`}
                className="rounded-full border border-violet-500/30 bg-violet-600/10 px-4 py-2 text-xs font-semibold text-violet-300 hover:bg-violet-600/20 transition-all shadow-sm"
              >
                🛠️ {tool}
              </span>
            ))}
          </div>
        </motion.div>

        {/* SECTION 5: EXPERIENCE & EDUCATION */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 mb-16">
          
          {/* Experience */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-50px" }}
            transition={{ duration: 0.5, delay: 0.5 }}
            className="lg:col-span-8 rounded-3xl border border-slate-800 bg-slate-900/80 p-8 shadow-xl space-y-6"
          >
            <div className="flex items-center gap-2 text-violet-400">
              <Briefcase className="h-5 w-5" />
              <h3 className="text-xs font-bold uppercase tracking-wider">Professional Experience</h3>
            </div>

            <div className="space-y-6">
              {(about.experience || DEFAULT_ABOUT.experience).map((exp, idx) => (
                <div key={idx} className="space-y-4 border-b border-slate-800/80 pb-6 last:border-0 last:pb-0">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div>
                      <h4 className="text-lg font-bold text-white">{exp.company}</h4>
                      <p className="text-xs text-violet-400 font-medium">{exp.role}</p>
                    </div>
                    {exp.period && (
                      <span className="rounded-full bg-slate-800 border border-slate-700 px-3 py-1 text-[11px] font-mono text-slate-400 self-start sm:self-auto">
                        {exp.period}
                      </span>
                    )}
                  </div>

                  {exp.projects && exp.projects.length > 0 && (
                    <div className="grid gap-3 pt-2 sm:grid-cols-3">
                      {exp.projects.map((proj, pIdx) => (
                        <div
                          key={pIdx}
                          className="rounded-2xl border border-slate-800 bg-slate-950/70 p-4 space-y-1.5"
                        >
                          <span className="text-xs font-bold text-white block">{proj.name}</span>
                          <p className="text-[11px] text-slate-400 leading-relaxed">{proj.description}</p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </motion.div>

          {/* Education */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-50px" }}
            transition={{ duration: 0.5, delay: 0.6 }}
            className="lg:col-span-4 rounded-3xl border border-slate-800 bg-slate-900/80 p-8 shadow-xl space-y-6"
          >
            <div className="flex items-center gap-2 text-violet-400">
              <GraduationCap className="h-5 w-5" />
              <h3 className="text-xs font-bold uppercase tracking-wider">Education</h3>
            </div>

            <div className="space-y-4">
              {(about.education || DEFAULT_ABOUT.education).map((edu, idx) => (
                <div key={idx} className="rounded-2xl border border-slate-800 bg-slate-950/60 p-5 space-y-2">
                  <h4 className="text-sm font-bold text-white">{edu.degree}</h4>
                  <p className="text-xs text-slate-400">{edu.institution}</p>
                  {edu.year && (
                    <span className="inline-block text-[10px] font-mono text-violet-400 bg-violet-950/40 border border-violet-800/40 rounded-full px-2.5 py-0.5">
                      {edu.year}
                    </span>
                  )}
                </div>
              ))}
            </div>
          </motion.div>

        </div>

        {/* CTA FOOTER */}
        <div className="text-center space-y-4">
          <Link
            href="/#contact"
            className="inline-flex items-center gap-2.5 rounded-full bg-white px-8 py-4 text-sm font-bold text-slate-950 transition-all duration-300 hover:bg-violet-100 hover:shadow-xl hover:shadow-violet-500/20"
          >
            <span>Let's Build Something Great</span>
            <ArrowRight className="h-4 w-4 text-slate-950" />
          </Link>
        </div>

      </section>
    </main>
  );
}
