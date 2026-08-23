"use client";

import { useState, useEffect } from "react";
import { X, Plus, Trash2, Save, Laptop, Sparkles, Cloud, Loader2, CheckCircle2, AlertCircle } from "lucide-react";
import { getProjects, saveProjects, DEFAULT_PROJECTS, Project } from "@/lib/projectsService";

export default function AdminPanel({ onClose }: { onClose: () => void }) {
  const [projects, setProjects] = useState<Project[]>([]);
  const [activeTab, setActiveTab] = useState<number>(0);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [toast, setToast] = useState<{ type: "success" | "error"; message: string } | null>(null);

  const showToast = (type: "success" | "error", message: string) => {
    setToast({ type, message });
    setTimeout(() => setToast(null), 3500);
  };

  useEffect(() => {
    setIsLoading(true);
    getProjects()
      .then((data) => setProjects(data))
      .catch(() => {
        setProjects(DEFAULT_PROJECTS);
        showToast("error", "Could not reach cloud. Check your Firebase config.");
      })
      .finally(() => setIsLoading(false));
  }, []);

  const handleChange = (index: number, field: keyof Project, value: string) => {
    setProjects((prev) => {
      const updated = [...prev];
      (updated[index] as unknown as Record<string, string>)[field as string] = value;
      return updated;
    });
  };

  const addProject = () => {
    const newProject: Project = {
      id: `proj-${Date.now()}`,
      slug: `new-project-${Date.now()}`,
      title: "New Project " + (projects.length + 1),
      location: "Location TBD",
      category: "web",
      description: "",
      heroImage: "",
      galleryImages: [],
      featured: false,
      published: true,
      order: projects.length + 1,
      desc: "",
      longDesc: "",
      role: "",
      year: String(new Date().getFullYear()),
      color: "from-slate-900 to-indigo-950",
      accentColor: "#818cf8",
      mockupImg: "",
    };
    setProjects((prev) => [...prev, newProject]);
    setActiveTab(projects.length); // Switch to newly created project
  };

  const deleteProject = (index: number) => {
    const nextProjects = projects.filter((_, i) => i !== index);
    setProjects(nextProjects);
    if (activeTab >= nextProjects.length) {
      setActiveTab(Math.max(0, nextProjects.length - 1));
    }
  };

  const saveChanges = async () => {
    setIsSaving(true);
    try {
      await saveProjects(projects);
      showToast("success", "Projects saved to cloud! Changes are now live everywhere.");
      // Give the toast a moment to show before reloading
      setTimeout(() => window.location.reload(), 1800);
    } catch (error) {
      console.error("Error saving projects to Firestore", error);
      showToast("error", "Save failed. The image may be too large — try a URL instead of an upload.");
    } finally {
      setIsSaving(false);
    }
  };

  const compressAndSetImage = (file: File) => {
    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement("canvas");
        const MAX_WIDTH = 800;
        const MAX_HEIGHT = 600;
        let width = img.width;
        let height = img.height;

        if (width > height) {
          if (width > MAX_WIDTH) {
            height *= MAX_WIDTH / width;
            width = MAX_WIDTH;
          }
        } else {
          if (height > MAX_HEIGHT) {
            width *= MAX_HEIGHT / height;
            height = MAX_HEIGHT;
          }
        }

        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        if (ctx) {
          ctx.drawImage(img, 0, 0, width, height);
          try {
            const compressed = canvas.toDataURL("image/jpeg", 0.6);
            handleChange(activeTab, "mockupImg", compressed);
          } catch (e) {
            console.error("Canvas toDataURL compression failed", e);
            alert("Failed to compress image. Try a smaller file.");
          }
        }
      };
      if (typeof event.target?.result === "string") {
        img.src = event.target.result;
      }
    };
    reader.readAsDataURL(file);
  };

  const currentProject = projects[activeTab];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-lg p-3 md:p-6">
      {/* Toast Notification */}
      {toast && (
        <div
          className={`fixed top-5 left-1/2 -translate-x-1/2 z-[100] flex items-center gap-2.5 px-5 py-3 rounded-2xl shadow-2xl border text-xs font-semibold transition-all animate-in fade-in slide-in-from-top-4 duration-300 ${
            toast.type === "success"
              ? "bg-emerald-950/90 border-emerald-700/60 text-emerald-300"
              : "bg-red-950/90 border-red-700/60 text-red-300"
          }`}
        >
          {toast.type === "success" ? (
            <CheckCircle2 size={15} className="shrink-0" />
          ) : (
            <AlertCircle size={15} className="shrink-0" />
          )}
          {toast.message}
        </div>
      )}
      <div className="relative flex flex-col md:flex-row w-full max-w-5xl h-[92vh] md:h-[80vh] overflow-hidden rounded-3xl bg-slate-900 border border-slate-800 shadow-2xl">
        
        {/* Sidebar: Navigation List */}
        <div className="w-full md:w-80 flex flex-col border-b md:border-b-0 md:border-r border-slate-800/80 bg-slate-950/40 p-4">
          <div className="flex items-center justify-between pb-4 border-b border-slate-800/50">
            <div className="flex items-center gap-2">
              <Sparkles size={16} className="text-violet-400" />
              <h2 className="text-sm font-bold tracking-wider text-slate-300 uppercase">
                Works Manager
              </h2>
            </div>
            <button
              onClick={onClose}
              className="md:hidden rounded-full p-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors"
            >
              <X size={16} />
            </button>
          </div>

          {/* Project Tabs list */}
          <div className="flex flex-row md:flex-col gap-2 overflow-x-auto md:overflow-x-visible md:overflow-y-auto mt-4 py-2 md:py-0 pr-1 flex-1 scrollbar-thin">
            {projects.map((proj, idx) => (
              <button
                key={proj.id}
                onClick={() => setActiveTab(idx)}
                className={`flex-shrink-0 flex items-center justify-between text-left px-4 py-2.5 rounded-xl border text-xs font-semibold transition-all duration-200 md:w-full ${
                  activeTab === idx
                    ? "bg-violet-600/10 border-violet-500 text-white shadow-md shadow-violet-500/5"
                    : "bg-slate-900/50 border-slate-800/80 text-slate-400 hover:text-slate-200 hover:bg-slate-800/50"
                }`}
              >
                <span className="truncate max-w-[120px] md:max-w-[160px]">
                  {proj.title || `Untitled Project #${idx + 1}`}
                </span>
                <span className="hidden md:inline rounded-full bg-slate-850 px-2 py-0.5 text-[10px] text-slate-400 border border-slate-800 capitalize">
                  {proj.category}
                </span>
              </button>
            ))}
          </div>

          <div className="mt-4 pt-4 border-t border-slate-800/50">
            <button
              onClick={addProject}
              className="w-full flex items-center justify-center gap-2 rounded-xl bg-slate-800 hover:bg-slate-700 py-2.5 text-xs font-bold text-white transition-colors"
            >
              <Plus size={14} /> Add Project
            </button>
          </div>
        </div>

        {/* Workspace Form / Editor */}
        <div className="flex-1 flex flex-col min-h-0 bg-slate-900">
          {/* Header section (Visible only on Desktop) */}
          <div className="hidden md:flex items-center justify-between px-6 py-4 border-b border-slate-800/80">
            <h1 className="text-base font-bold text-white flex items-center gap-2">
              <Laptop size={16} className="text-violet-400" />
              Editing: <span className="text-violet-300 font-semibold">{currentProject?.title || "Project Details"}</span>
              <span className="ml-2 flex items-center gap-1 text-[10px] font-semibold text-emerald-400 bg-emerald-950/40 border border-emerald-800/40 rounded-full px-2 py-0.5">
                <Cloud size={10} /> Cloud Sync
              </span>
            </h1>
            <button
              onClick={onClose}
              className="rounded-full p-1.5 hover:bg-slate-800 text-slate-400 hover:text-white transition-colors"
            >
              <X size={18} />
            </button>
          </div>

          {/* Form workspace body */}
          <div className="flex-1 overflow-y-auto p-4 md:p-6 space-y-6">
            {isLoading ? (
              <div className="h-full flex flex-col items-center justify-center gap-3 text-slate-500">
                <Loader2 size={24} className="animate-spin text-violet-400" />
                <span className="text-xs font-semibold">Loading from cloud...</span>
              </div>
            ) : currentProject ? (
              <div className="space-y-4">
                <div className="flex items-center justify-between pb-2 border-b border-slate-800/40">
                  <h3 className="text-xs font-bold text-slate-400 tracking-wider uppercase">
                    Attributes
                  </h3>
                  <button
                    onClick={() => deleteProject(activeTab)}
                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-red-950/40 hover:bg-red-950/70 border border-red-800/40 text-[11px] font-semibold text-red-400 transition-colors"
                  >
                    <Trash2 size={12} /> Delete Project
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <label className="block space-y-1">
                    <span className="text-[11px] font-bold text-slate-400 tracking-wider uppercase">Project Title</span>
                    <input
                      type="text"
                      placeholder="e.g. Nova Pay"
                      value={currentProject.title}
                      onChange={(e) => handleChange(activeTab, "title", e.target.value)}
                      className="w-full rounded-xl bg-slate-950 border border-slate-850 px-3 py-2 text-xs font-semibold text-white placeholder-slate-650 focus:outline-none focus:border-violet-500 transition-colors"
                    />
                  </label>

                  <label className="block space-y-1">
                    <span className="text-[11px] font-bold text-slate-400 tracking-wider uppercase">Platform Category</span>
                    <select
                      value={currentProject.category}
                      onChange={(e) => handleChange(activeTab, "category", e.target.value as any)}
                      className="w-full rounded-xl bg-slate-950 border border-slate-850 px-3 py-2 text-xs font-semibold text-white focus:outline-none focus:border-violet-500 transition-colors"
                    >
                      <option value="web">Web Platform</option>
                      <option value="mobile">Mobile App</option>
                    </select>
                  </label>

                  <label className="block space-y-1">
                    <span className="text-[11px] font-bold text-slate-400 tracking-wider uppercase">Year</span>
                    <input
                      type="text"
                      placeholder="e.g. 2026"
                      value={currentProject.year}
                      onChange={(e) => handleChange(activeTab, "year", e.target.value)}
                      className="w-full rounded-xl bg-slate-950 border border-slate-850 px-3 py-2 text-xs font-semibold text-white placeholder-slate-650 focus:outline-none focus:border-violet-500 transition-colors"
                    />
                  </label>

                  <label className="block space-y-1">
                    <span className="text-[11px] font-bold text-slate-400 tracking-wider uppercase">Role</span>
                    <input
                      type="text"
                      placeholder="e.g. Lead Designer"
                      value={currentProject.role}
                      onChange={(e) => handleChange(activeTab, "role", e.target.value)}
                      className="w-full rounded-xl bg-slate-950 border border-slate-850 px-3 py-2 text-xs font-semibold text-white placeholder-slate-650 focus:outline-none focus:border-violet-500 transition-colors"
                    />
                  </label>

                  <label className="block space-y-1">
                    <span className="text-[11px] font-bold text-slate-400 tracking-wider uppercase">Accent Color</span>
                    <div className="flex gap-2 items-center">
                      <input
                        type="color"
                        value={currentProject.accentColor && currentProject.accentColor.startsWith("#") ? currentProject.accentColor : "#818cf8"}
                        onChange={(e) => handleChange(activeTab, "accentColor", e.target.value)}
                        className="w-10 h-8 rounded-lg cursor-pointer bg-transparent border-0"
                      />
                      <input
                        type="text"
                        placeholder="#818cf8"
                        value={currentProject.accentColor || "#818cf8"}
                        onChange={(e) => handleChange(activeTab, "accentColor", e.target.value)}
                        className="flex-1 rounded-xl bg-slate-950 border border-slate-850 px-3 py-2 text-xs font-semibold text-white focus:outline-none focus:border-violet-500 transition-colors"
                      />
                    </div>
                  </label>

                  <label className="block space-y-1">
                    <span className="text-[11px] font-bold text-slate-400 tracking-wider uppercase">BG Gradient Class</span>
                    <input
                      type="text"
                      placeholder="from-slate-900 to-indigo-950"
                      value={currentProject.color}
                      onChange={(e) => handleChange(activeTab, "color", e.target.value)}
                      className="w-full rounded-xl bg-slate-950 border border-slate-850 px-3 py-2 text-xs font-semibold text-white placeholder-slate-650 focus:outline-none focus:border-violet-500 transition-colors"
                    />
                  </label>
                </div>
                
                <div className="block space-y-2 border-t border-slate-800/40 pt-4">
                  <span className="text-[11px] font-bold text-slate-400 tracking-wider uppercase block">Mockup Image</span>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-start">
                    <div className="space-y-3">
                      <label className="block space-y-1">
                        <span className="text-[10px] font-semibold text-slate-500">Image URL</span>
                        <input
                          type="text"
                          placeholder="https://images.unsplash.com/... or base64 data"
                          value={currentProject.mockupImg || ""}
                          onChange={(e) => handleChange(activeTab, "mockupImg", e.target.value)}
                          className="w-full rounded-xl bg-slate-950 border border-slate-850 px-3 py-2 text-xs font-semibold text-white placeholder-slate-650 focus:outline-none focus:border-violet-500 transition-colors"
                        />
                      </label>
                      
                      <div className="space-y-1">
                        <span className="text-[10px] font-semibold text-slate-500 block">Upload Image File</span>
                        <input
                          type="file"
                          accept="image/*"
                          onChange={(e) => {
                            const file = e.target.files?.[0];
                            if (file) {
                              compressAndSetImage(file);
                            }
                          }}
                          className="w-full text-xs text-slate-400 file:mr-3 file:py-1.5 file:px-3 file:rounded-xl file:border-0 file:text-[11px] file:font-semibold file:bg-violet-600/20 file:text-violet-300 hover:file:bg-violet-600/30 file:cursor-pointer cursor-pointer"
                        />
                      </div>
                    </div>
                    
                    {/* Image Preview */}
                    <div className="flex flex-col items-center justify-center border border-dashed border-slate-850 rounded-2xl p-4 bg-slate-950/20 aspect-[16/10] relative overflow-hidden group">
                      {currentProject.mockupImg ? (
                        <>
                          <img
                            src={currentProject.mockupImg}
                            alt="Mockup Preview"
                            className="w-full h-full object-cover rounded-lg"
                          />
                          <button
                            type="button"
                            onClick={() => handleChange(activeTab, "mockupImg", "")}
                            className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 flex items-center justify-center text-xs font-bold text-red-400 transition-opacity rounded-lg cursor-pointer"
                          >
                            Remove Image
                          </button>
                        </>
                      ) : (
                        <div className="text-center space-y-1 text-slate-600">
                          <span className="text-[10px] uppercase font-mono block">No Mockup Image</span>
                          <span className="text-[9px] block">Using default SVG browser frame</span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                <div className="space-y-4 pt-2 border-t border-slate-800/40">
                  <label className="block space-y-1">
                    <span className="text-[11px] font-bold text-slate-400 tracking-wider uppercase">Short Description</span>
                    <textarea
                      placeholder="Brief card summary..."
                      value={currentProject.desc}
                      onChange={(e) => handleChange(activeTab, "desc", e.target.value)}
                      className="w-full rounded-xl bg-slate-950 border border-slate-850 px-3 py-2 text-xs font-semibold text-white placeholder-slate-650 focus:outline-none focus:border-violet-500 transition-colors"
                      rows={2}
                    />
                  </label>

                  <label className="block space-y-1">
                    <span className="text-[11px] font-bold text-slate-400 tracking-wider uppercase">Case Study (Long) Description</span>
                    <textarea
                      placeholder="Full case study breakdown..."
                      value={currentProject.longDesc}
                      onChange={(e) => handleChange(activeTab, "longDesc", e.target.value)}
                      className="w-full rounded-xl bg-slate-950 border border-slate-850 px-3 py-2 text-xs font-semibold text-white placeholder-slate-650 focus:outline-none focus:border-violet-500 transition-colors"
                      rows={5}
                    />
                  </label>
                </div>
              </div>
            ) : (
              <div className="h-full flex items-center justify-center text-slate-550 text-xs">
                Create a project or select one from the list to start editing.
              </div>
            )}
          </div>

          {/* Footer Save Area */}
          <div className="px-6 py-4 bg-slate-950/20 border-t border-slate-800/80 flex items-center justify-between">
            <button
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-xs font-bold text-slate-400 hover:text-white transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={saveChanges}
              disabled={isSaving || isLoading}
              className="flex items-center gap-1.5 rounded-xl bg-violet-600 hover:bg-violet-500 disabled:opacity-60 disabled:cursor-not-allowed px-5 py-2.5 text-xs font-bold text-white transition-colors shadow-lg shadow-violet-600/10"
            >
              {isSaving ? (
                <><Loader2 size={14} className="animate-spin" /> Saving to Cloud...</>
              ) : (
                <><Save size={14} /> Save &amp; Publish</>
              )}
            </button>
          </div>
        </div>

      </div>
    </div>
  );
}
