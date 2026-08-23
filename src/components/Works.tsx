"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { ArrowUpRight, ArrowRight, MapPin, Sparkles, Loader2 } from "lucide-react";
import { getPublishedProjects, DEFAULT_PROJECTS, Project, convertGoogleDriveUrl } from "@/lib/projectsService";
import Link from "next/link";

export default function Works() {
  const [projectsList, setProjectsList] = useState<Project[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    setIsLoading(true);
    getPublishedProjects()
      .then((data) => {
        if (data && data.length > 0) {
          setProjectsList(data);
        } else {
          setProjectsList(DEFAULT_PROJECTS);
        }
      })
      .catch(() => setProjectsList(DEFAULT_PROJECTS))
      .finally(() => setIsLoading(false));
  }, []);

  // Separate featured project (first featured or first project) and supporting projects
  const featuredProject =
    projectsList.find((p) => p.featured) || projectsList[0] || DEFAULT_PROJECTS[0];

  const supportingProjects = projectsList.filter((p) => p.id !== featuredProject?.id);

  return (
    <section id="work" className="relative w-full bg-slate-950 px-6 py-28 text-white">
      <div className="mx-auto max-w-6xl space-y-16">
        
        {/* Editorial Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-8 border-b border-slate-800/80 pb-8">
          <div className="space-y-3 max-w-xl">
            <div className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-widest text-violet-400">
              <Sparkles size={13} />
              Digital Product Portfolio
            </div>
            <h2 className="text-4xl sm:text-6xl font-serif font-light tracking-tight text-white leading-tight">
              Interfaces That <span className="italic font-normal text-slate-300">Make an Impact</span>
            </h2>
          </div>

          <div className="flex items-center gap-4">
            <Link
              href="#contact"
              className="group flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-400 hover:text-white transition-colors"
            >
              <span>Explore Studio</span>
              <ArrowRight size={14} className="transition-transform group-hover:translate-x-1" />
            </Link>
          </div>
        </div>

        {/* Loading Spinner State */}
        {isLoading ? (
          <div className="py-24 flex flex-col items-center justify-center gap-3 text-slate-500">
            <Loader2 size={24} className="animate-spin text-violet-400" />
            <span className="text-xs font-mono uppercase tracking-wider">
              Loading Showcase Projects...
            </span>
          </div>
        ) : (
          /* Editorial Composition Showcase Grid */
          <div className="space-y-12">
            
            {/* Featured Hero Project Card (Large Feature) */}
            {featuredProject && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6 }}
              >
                <Link
                  href={`/projects/${featuredProject.slug || featuredProject.id}`}
                  className="group relative block overflow-hidden rounded-3xl border border-slate-800 bg-slate-900 shadow-2xl transition-all duration-500 hover:border-slate-700"
                >
                  <div className="grid grid-cols-1 lg:grid-cols-12 min-h-[460px] items-stretch">
                    
                    {/* Hero Image Container */}
                    <div className="lg:col-span-8 relative overflow-hidden bg-slate-950 min-h-[300px] lg:min-h-full">
                      <img
                        src={
                          convertGoogleDriveUrl(
                            featuredProject.heroImage ||
                            featuredProject.mockupImg ||
                            "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1600&q=80"
                          )
                        }
                        alt={featuredProject.title}
                        className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-transparent lg:hidden" />
                    </div>

                    {/* Featured Details Panel */}
                    <div className="lg:col-span-4 p-8 sm:p-10 flex flex-col justify-between space-y-8 bg-slate-900/90 backdrop-blur">
                      <div className="space-y-6">
                        <div className="flex items-center justify-between">
                          <span className="text-[10px] font-mono uppercase tracking-widest px-3 py-1 rounded-full bg-violet-600/10 border border-violet-500/20 text-violet-300">
                            {featuredProject.category}
                          </span>
                          <span className="text-xs font-semibold text-slate-400">
                            {featuredProject.year || "2026"}
                          </span>
                        </div>

                        <div className="space-y-3">
                          <h3 className="text-3xl font-serif text-white group-hover:text-violet-200 transition-colors">
                            {featuredProject.title}
                          </h3>
                          <p className="text-xs text-slate-400 flex items-center gap-1.5">
                            <MapPin size={13} className="text-violet-400 shrink-0" />
                            {featuredProject.location}
                          </p>
                        </div>

                        <p className="text-sm text-slate-300 line-clamp-4 leading-relaxed font-light">
                          {featuredProject.description || featuredProject.desc}
                        </p>
                      </div>

                      {/* Interactive arrow footer */}
                      <div className="pt-6 border-t border-slate-800 flex items-center justify-between">
                        <span className="text-xs font-semibold uppercase tracking-wider text-slate-400 group-hover:text-white transition-colors">
                          View Project
                        </span>
                        <div className="h-10 w-10 rounded-full border border-slate-700 bg-slate-800/80 flex items-center justify-center text-white transition-all group-hover:bg-white group-hover:text-slate-950 group-hover:border-white">
                          <ArrowUpRight size={16} />
                        </div>
                      </div>

                    </div>

                  </div>
                </Link>
              </motion.div>
            )}

            {/* Supporting Project Cards (Grid layout) */}
            {supportingProjects.length > 0 && (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {supportingProjects.map((project, index) => (
                  <motion.div
                    key={project.id}
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.5, delay: index * 0.1 }}
                  >
                    <Link
                      href={`/projects/${project.slug || project.id}`}
                      className="group relative flex flex-col justify-between overflow-hidden rounded-3xl border border-slate-800 bg-slate-900 p-6 shadow-xl transition-all duration-300 hover:border-slate-700 hover:shadow-2xl h-full"
                    >
                      <div className="space-y-6">
                        {/* Thumbnail image */}
                        <div className="relative aspect-[16/10] overflow-hidden rounded-2xl border border-slate-800 bg-slate-950">
                          <img
                            src={
                              convertGoogleDriveUrl(
                                project.heroImage ||
                                project.mockupImg ||
                                "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=800&q=80"
                              )
                            }
                            alt={project.title}
                            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                          />
                        </div>

                        <div className="space-y-2">
                          <div className="flex items-center justify-between">
                            <span className="text-[10px] font-mono uppercase tracking-widest text-violet-400">
                              {project.category}
                            </span>
                            <span className="text-xs text-slate-500 font-mono">
                              {project.year || "2026"}
                            </span>
                          </div>

                          <h3 className="text-xl font-serif text-white group-hover:text-violet-200 transition-colors">
                            {project.title}
                          </h3>

                          <p className="text-xs text-slate-400 flex items-center gap-1.5">
                            <MapPin size={12} className="text-violet-400 shrink-0" />
                            {project.location}
                          </p>
                        </div>
                      </div>

                      {/* Card Footer */}
                      <div className="mt-6 pt-4 border-t border-slate-800/80 flex items-center justify-between">
                        <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 group-hover:text-white transition-colors">
                          View Details
                        </span>
                        <div className="h-8 w-8 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center text-slate-300 transition-all group-hover:bg-white group-hover:text-slate-950 group-hover:border-white">
                          <ArrowUpRight size={14} />
                        </div>
                      </div>
                    </Link>
                  </motion.div>
                ))}
              </div>
            )}

          </div>
        )}

      </div>
    </section>
  );
}
