"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowUpRight, Loader2 } from "lucide-react";
import { getPublishedProjects, Project, convertGoogleDriveUrl } from "@/lib/projectsService";

export default function OngoingProjects() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    getPublishedProjects()
      .then((items) => {
        if (active) {
          setProjects(items.filter((item) => item.status && item.status !== "Completed"));
        }
      })
      .catch((cause) => {
        console.error("Could not load ongoing projects:", cause);
        if (active) setError("Ongoing projects could not be loaded.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  return (
    <section id="ongoing" className="bg-white px-6 py-24 text-slate-900">
      <div className="mx-auto max-w-6xl">
        <div className="mb-10 flex flex-wrap items-end justify-between gap-4 border-b border-slate-200 pb-6">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-violet-600">In progress</p>
            <h2 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">Ongoing Projects</h2>
          </div>
          <p className="max-w-md text-sm leading-6 text-slate-500">
            Projects appear here when their status is set in the project editor.
          </p>
        </div>

        {loading ? (
          <div className="flex items-center justify-center gap-2 py-12 text-sm text-slate-500" role="status">
            <Loader2 className="animate-spin" size={18} /> Loading projects
          </div>
        ) : error ? (
          <p className="py-8 text-sm text-rose-700" role="alert">{error}</p>
        ) : projects.length === 0 ? (
          <p className="rounded-2xl border border-dashed border-slate-300 px-6 py-10 text-center text-sm text-slate-500">
            No ongoing projects have been published.
          </p>
        ) : (
          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {projects.map((project) => (
              <article key={project.id} className="group overflow-hidden rounded-2xl border border-slate-200 bg-white transition hover:-translate-y-1 hover:border-violet-200 hover:shadow-xl hover:shadow-slate-900/5">
                {project.heroImage && (
                  <div className="relative aspect-[16/10] w-full">
                    <Image
                    src={convertGoogleDriveUrl(project.heroImage)}
                    alt={project.title}
                    fill
                    sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                    className="object-cover"
                    />
                  </div>
                )}
                <div className="space-y-4 p-5">
                  <div className="flex items-center justify-between gap-3">
                    <span className="rounded-full bg-violet-50 px-3 py-1 text-[11px] font-semibold text-violet-800">{project.status}</span>
                    {project.updatedAt && (
                      <time className="text-[11px] text-slate-500">
                        Updated {formatUpdatedAt(project.updatedAt)}
                      </time>
                    )}
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold tracking-tight">{project.title}</h3>
                    <p className="mt-2 line-clamp-3 text-sm leading-6 text-slate-600">{project.description || project.desc}</p>
                  </div>
                  {typeof project.progress === "number" && (
                    <div className="space-y-1.5">
                      <div className="flex justify-between text-[11px] text-slate-500"><span>Progress</span><span>{project.progress}%</span></div>
                      <div className="h-1.5 overflow-hidden rounded-full bg-slate-100">
                        <div className="h-full rounded-full bg-violet-600" style={{ width: `${project.progress}%` }} />
                      </div>
                    </div>
                  )}
                  {!!project.technologies?.length && (
                    <ul className="flex flex-wrap gap-2" aria-label="Technologies">
                      {project.technologies.map((technology) => (
                        <li key={technology} className="rounded-full border border-slate-200 px-2.5 py-1 text-[10px] text-slate-600">{technology}</li>
                      ))}
                    </ul>
                  )}
                  <Link href={`/projects/${project.slug || project.id}`} className="inline-flex items-center gap-1 text-xs font-semibold text-violet-700 hover:text-violet-950">
                    View project <ArrowUpRight size={14} />
                  </Link>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

function formatUpdatedAt(value: NonNullable<Project["updatedAt"]>): string {
  let date: Date;
  if (value instanceof Date) {
    date = value;
  } else if (typeof value === "string") {
    date = new Date(value);
  } else if ("toDate" in value && typeof value.toDate === "function") {
    date = value.toDate();
  } else if ("seconds" in value && typeof value.seconds === "number") {
    date = new Date(value.seconds * 1000);
  } else {
    return "recently";
  }
  return Number.isNaN(date.getTime()) ? "recently" : date.toLocaleDateString();
}
