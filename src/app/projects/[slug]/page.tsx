"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { getProjectBySlug, Project, convertGoogleDriveUrl } from "@/lib/projectsService";
import Navbar from "@/components/Navbar";
import CursorGlow from "@/components/CursorGlow";
import Contact from "@/components/Contact";
import {
  ArrowLeft,
  MapPin,
  Calendar,
  User,
  Sparkles,
  Loader2,
  X,
  ChevronLeft,
  ChevronRight,
  Maximize2,
} from "lucide-react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";

export default function ProjectDetailPage() {
  const params = useParams();
  const router = useRouter();
  const slug = params?.slug as string;

  const [project, setProject] = useState<Project | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeGalleryIndex, setActiveGalleryIndex] = useState<number | null>(null);

  useEffect(() => {
    if (!slug) return;
    setLoading(true);
    getProjectBySlug(slug)
      .then((data) => setProject(data))
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  }, [slug]);

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center text-slate-400 gap-3">
        <Loader2 size={24} className="animate-spin text-violet-400" />
        <span className="text-xs font-mono uppercase tracking-wider">
          Loading Project Details...
        </span>
      </div>
    );
  }

  if (!project) {
    return (
      <div className="min-h-screen bg-slate-950 text-white flex flex-col items-center justify-center p-6 text-center space-y-4">
        <h1 className="text-3xl font-serif">Project Not Found</h1>
        <p className="text-xs text-slate-400 max-w-sm">
          The requested portfolio project could not be located or may have been unpublished.
        </p>
        <Link
          href="/"
          className="px-5 py-2.5 rounded-xl bg-violet-600 hover:bg-violet-500 text-xs font-bold text-white transition-colors"
        >
          Return to Portfolio
        </Link>
      </div>
    );
  }

  const galleryList = [
    ...(project.heroImage ? [project.heroImage] : []),
    ...(project.galleryImages || []),
  ].map((url) => convertGoogleDriveUrl(url));

  return (
    <div className="min-h-screen bg-slate-950 text-white relative overflow-x-hidden">
      <CursorGlow />
      <Navbar />

      {/* Hero Section */}
      <section className="relative pt-32 pb-16 px-6 max-w-6xl mx-auto space-y-12">
        {/* Back Link */}
        <Link
          href="/#work"
          className="inline-flex items-center gap-2 text-xs font-semibold text-slate-400 hover:text-white transition-colors group"
        >
          <ArrowLeft size={14} className="transition-transform group-hover:-translate-x-1" />
          Back to Featured Works
        </Link>

        {/* Header Information */}
        <div className="space-y-6">
          <div className="flex flex-wrap items-center gap-3">
            <span className="text-xs font-mono uppercase tracking-widest px-3.5 py-1 rounded-full bg-violet-600/10 border border-violet-500/20 text-violet-300">
              {project.category}
            </span>
            {project.featured && (
              <span className="text-xs font-mono uppercase tracking-widest px-3.5 py-1 rounded-full bg-amber-500/10 border border-amber-500/20 text-amber-300">
                Featured Work
              </span>
            )}
          </div>

          <h1 className="text-4xl sm:text-6xl lg:text-7xl font-serif font-light text-white leading-tight">
            {project.title}
          </h1>

          {/* Project Metadata bar */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-6 pt-6 border-t border-slate-800/80 text-xs">
            <div className="space-y-1">
              <span className="text-slate-500 uppercase font-mono text-[10px] tracking-wider block">
                Location
              </span>
              <p className="font-semibold text-slate-200 flex items-center gap-1.5">
                <MapPin size={13} className="text-violet-400" />
                {project.location}
              </p>
            </div>

            <div className="space-y-1">
              <span className="text-slate-500 uppercase font-mono text-[10px] tracking-wider block">
                Year
              </span>
              <p className="font-semibold text-slate-200 flex items-center gap-1.5">
                <Calendar size={13} className="text-violet-400" />
                {project.year || "2026"}
              </p>
            </div>

            <div className="space-y-1">
              <span className="text-slate-500 uppercase font-mono text-[10px] tracking-wider block">
                Role / Discipline
              </span>
              <p className="font-semibold text-slate-200 flex items-center gap-1.5">
                <User size={13} className="text-violet-400" />
                {project.role || "Lead Architect"}
              </p>
            </div>

            <div className="space-y-1">
              <span className="text-slate-500 uppercase font-mono text-[10px] tracking-wider block">
                Status
              </span>
              <p className="font-semibold text-emerald-400 flex items-center gap-1.5">
                <Sparkles size={13} /> Completed
              </p>
            </div>
          </div>
        </div>

        {/* Hero Feature Image */}
        <div className="relative aspect-[16/9] w-full rounded-3xl overflow-hidden border border-slate-800 bg-slate-900 shadow-2xl">
          <img
            src={
              convertGoogleDriveUrl(
                project.heroImage ||
                project.mockupImg ||
                "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1600&q=80"
              )
            }
            alt={project.title}
            className="w-full h-full object-cover"
          />
        </div>

        {/* Description Breakdown */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 pt-8">
          <div className="lg:col-span-4 space-y-4">
            <h2 className="text-2xl font-serif text-white">Project Overview</h2>
            <div className="h-0.5 w-12 bg-violet-500" />
          </div>

          <div className="lg:col-span-8 space-y-6 text-slate-300 text-sm sm:text-base leading-relaxed font-light">
            <p className="whitespace-pre-line">
              {project.description || project.longDesc || project.desc}
            </p>
          </div>
        </div>

        {/* Project Gallery Grid */}
        {project.galleryImages && project.galleryImages.length > 0 && (
          <div className="space-y-8 pt-12 border-t border-slate-800">
            <div className="flex items-center justify-between">
              <h2 className="text-2xl font-serif text-white">Project Gallery</h2>
              <span className="text-xs font-mono text-slate-400">
                {project.galleryImages.length} Photographs
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {project.galleryImages.map((imgUrl, idx) => (
                <div
                  key={idx}
                  onClick={() => setActiveGalleryIndex(idx + 1)}
                  className="group relative aspect-[4/3] rounded-2xl overflow-hidden border border-slate-800 bg-slate-900 cursor-pointer shadow-lg"
                >
                  <img
                    src={convertGoogleDriveUrl(imgUrl)}
                    alt={`${project.title} Gallery ${idx + 1}`}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center text-white transition-opacity">
                    <div className="p-3 rounded-full bg-slate-900/80 backdrop-blur border border-white/20">
                      <Maximize2 size={16} />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

      </section>

      {/* Lightbox Modal */}
      <AnimatePresence>
        {activeGalleryIndex !== null && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[120] bg-black/90 backdrop-blur-md flex items-center justify-center p-4"
            onClick={() => setActiveGalleryIndex(null)}
          >
            <button
              onClick={() => setActiveGalleryIndex(null)}
              className="absolute top-6 right-6 p-3 rounded-full bg-slate-900 border border-slate-800 text-slate-400 hover:text-white transition-colors"
            >
              <X size={20} />
            </button>

            {/* Prev arrow */}
            {activeGalleryIndex > 0 && (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  setActiveGalleryIndex(activeGalleryIndex - 1);
                }}
                className="absolute left-6 p-3 rounded-full bg-slate-900 border border-slate-800 text-slate-400 hover:text-white transition-colors"
              >
                <ChevronLeft size={20} />
              </button>
            )}

            <motion.img
              key={activeGalleryIndex}
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              src={galleryList[activeGalleryIndex]}
              alt="Gallery Lightbox"
              className="max-h-[85vh] max-w-full rounded-2xl object-contain shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            />

            {/* Next arrow */}
            {activeGalleryIndex < galleryList.length - 1 && (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  setActiveGalleryIndex(activeGalleryIndex + 1);
                }}
                className="absolute right-6 p-3 rounded-full bg-slate-900 border border-slate-800 text-slate-400 hover:text-white transition-colors"
              >
                <ChevronRight size={20} />
              </button>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      <Contact />
    </div>
  );
}
