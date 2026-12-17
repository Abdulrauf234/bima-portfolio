"use client";

import { useState, useEffect, useCallback } from "react";
import { User } from "firebase/auth";
import {
  Project,
  getAllProjects,
  createProject,
  updateProject,
  deleteProject as deleteProjectDoc,
  uploadImageToStorage,
  generateSlug,
  convertGoogleDriveUrl,
} from "@/lib/projectsService";
import { getAboutInfo, saveAboutInfo, DEFAULT_ABOUT, AboutInfo, InsightEntry } from "@/lib/aboutService";
import { auth, db, storage } from "@/lib/firebase";
import {
  LayoutDashboard,
  FolderKanban,
  Plus,
  Edit,
  Trash2,
  Eye,
  LogOut,
  Settings,
  Upload,
  Check,
  X,
  Loader2,
  Sparkles,
  ArrowUp,
  ArrowDown,
  Globe,
  Star,
  ExternalLink,
  Image as ImageIcon,
  CheckCircle2,
  AlertCircle,
  User as UserIcon,
  FileText,
  Lightbulb,
} from "lucide-react";
import Link from "next/link";

interface AdminDashboardProps {
  user: User;
  onLogout: () => void;
}

function getErrorMessage(error: unknown, fallback: string): string {
  return error instanceof Error ? error.message : fallback;
}

export default function AdminDashboard({ user, onLogout }: AdminDashboardProps) {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<"overview" | "projects" | "ongoing" | "editor" | "about" | "workstations" | "insights" | "settings">("overview");
  const [editingProject, setEditingProject] = useState<Project | null>(null);
  const [editorReturnTab, setEditorReturnTab] = useState<"projects" | "ongoing">("projects");
  const [isSaving, setIsSaving] = useState(false);
  const [toast, setToast] = useState<{ type: "success" | "error"; message: string } | null>(null);
  const [uploadProgress, setUploadProgress] = useState<number | null>(null);
  const [galleryUploadProgress, setGalleryUploadProgress] = useState<number | null>(null);
  const [galleryUrlInput, setGalleryUrlInput] = useState("");
  const [showPreviewModal, setShowPreviewModal] = useState(false);

  // About Page State
  const [aboutData, setAboutData] = useState<AboutInfo>(DEFAULT_ABOUT);
  const [isSavingAbout, setIsSavingAbout] = useState(false);
  const [aboutUploadProgress, setAboutUploadProgress] = useState<number | null>(null);
  const [insights, setInsights] = useState<InsightEntry[]>([]);
  const [editingInsight, setEditingInsight] = useState<InsightEntry | null>(null);
  const [isSavingInsight, setIsSavingInsight] = useState(false);
  const [insightUploadProgress, setInsightUploadProgress] = useState<number | null>(null);
  const ongoingProjects = projects.filter((project) => project.status && project.status !== "Completed");

  const showToast = useCallback((type: "success" | "error", message: string) => {
    setToast({ type, message });
    setTimeout(() => setToast(null), 3500);
  }, []);

  const loadProjects = useCallback(async () => {
    try {
      const data = await getAllProjects();
      setProjects(data);
    } catch (err) {
      console.error(err);
      showToast("error", "Failed to load projects.");
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    let active = true;
    getAllProjects()
      .then((data) => {
        if (active) setProjects(data);
      })
      .catch((error) => {
        console.error(error);
        if (active) showToast("error", "Failed to load projects.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    getAboutInfo()
      .then((data) => {
        if (active && data) {
          setAboutData(data);
          setInsights(data.insights || []);
        }
      })
      .catch((err) => console.warn("Could not load about info for admin:", err));

    return () => {
      active = false;
    };
  }, [showToast]);

  const handleSaveInsight = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!editingInsight) return;

    setIsSavingInsight(true);
    try {
      const saved = {
        ...editingInsight,
        id: editingInsight.id || `insight-${Date.now()}`,
        title: editingInsight.title.trim(),
        category: editingInsight.category.trim(),
        description: editingInsight.description.trim(),
        imageUrl: editingInsight.imageUrl.trim(),
        sourceUrl: editingInsight.sourceUrl.trim(),
        updatedAt: new Date().toISOString(),
      };
      const next = editingInsight.id
        ? insights.map((item) => item.id === saved.id ? saved : item)
        : [...insights, saved];
      await saveAboutInfo({ ...aboutData, insights: next });
      setAboutData((current) => ({ ...current, insights: next }));
      setInsights(next);
      setEditingInsight(null);
      showToast("success", "Inspiration item saved.");
    } catch (error) {
      showToast("error", error instanceof Error ? error.message : "Could not save inspiration item.");
    } finally {
      setIsSavingInsight(false);
    }
  };

  const handleDeleteInsight = async (id: string) => {
    if (!confirm("Delete this inspiration item?")) return;
    try {
      const next = insights.filter((item) => item.id !== id);
      await saveAboutInfo({ ...aboutData, insights: next });
      setAboutData((current) => ({ ...current, insights: next }));
      setInsights(next);
      showToast("success", "Inspiration item deleted.");
    } catch (error) {
      showToast("error", error instanceof Error ? error.message : "Could not delete inspiration item.");
    }
  };

  const handleInsightImageUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file || !editingInsight) return;

    try {
      setInsightUploadProgress(0);
      const imageUrl = await uploadImageToStorage(file, "inspiration", setInsightUploadProgress);
      setEditingInsight((current) => current ? { ...current, imageUrl } : null);
      showToast("success", "Image uploaded.");
    } catch (error) {
      showToast("error", error instanceof Error ? error.message : "Image upload failed.");
    } finally {
      setInsightUploadProgress(null);
      event.target.value = "";
    }
  };

  const handleSaveAbout = async () => {
    setIsSavingAbout(true);
    try {
      await saveAboutInfo(aboutData);
      showToast("success", "Profile content updated live.");
    } catch (error: unknown) {
      console.error("Save About Error:", error);
      showToast("error", getErrorMessage(error, "Failed to update About details."));
    } finally {
      setIsSavingAbout(false);
    }
  };

  const handleAboutHeroUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      setAboutUploadProgress(0);
      const downloadUrl = await uploadImageToStorage(file, "about/owner", (pct) => {
        setAboutUploadProgress(pct);
      });
      setAboutData((prev) => ({ ...prev, heroImage: downloadUrl }));
      showToast("success", "Owner profile photo uploaded successfully!");
    } catch (error: unknown) {
      showToast("error", getErrorMessage(error, "Upload failed."));
    } finally {
      setAboutUploadProgress(null);
    }
  };

  const handleCreateNew = (returnTab: "projects" | "ongoing" = "projects") => {
    setEditorReturnTab(returnTab);
    const newProj: Project = {
      id: "",
      slug: "",
      title: "",
      location: "",
      category: "",
      description: "",
      heroImage: "",
      galleryImages: [],
      featured: false,
      published: false,
      order: projects.length + 1,
      year: "",
      role: "",
    };
    setEditingProject(newProj);
    setActiveTab("editor");
  };

  const handleEdit = (project: Project, returnTab: "projects" | "ongoing" = "projects") => {
    setEditorReturnTab(returnTab);
    setEditingProject({ ...project });
    setActiveTab("editor");
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this project?")) return;
    if (!id) {
      showToast("error", "Cannot delete: project has no ID.");
      return;
    }

    // Immediately remove from local state for instant UI feedback
    setProjects((prev) => prev.filter((p) => p.id !== id));

    try {
      await deleteProjectDoc(id);
      showToast("success", "Project deleted successfully.");
    } catch (error: unknown) {
      console.error("Delete error:", error);
      showToast("error", `Failed to delete: ${getErrorMessage(error, "Check Firestore permissions.")}`);
      // Re-load to restore state since delete failed
      await loadProjects();
    }
  };

  const handleTogglePublish = async (project: Project) => {
    try {
      const updated = !project.published;
      await updateProject(project.id, { published: updated });
      showToast("success", `Project ${updated ? "published" : "unpublished"}.`);
      setProjects((prev) =>
        prev.map((p) => (p.id === project.id ? { ...p, published: updated } : p))
      );
    } catch (err) {
      showToast("error", "Failed to update status.");
    }
  };

  const handleToggleFeatured = async (project: Project) => {
    try {
      const updated = !project.featured;
      await updateProject(project.id, { featured: updated });
      showToast("success", `Project ${updated ? "marked featured" : "unfeatured"}.`);
      setProjects((prev) =>
        prev.map((p) => (p.id === project.id ? { ...p, featured: updated } : p))
      );
    } catch (err) {
      showToast("error", "Failed to update featured status.");
    }
  };

  const handleMoveOrder = async (index: number, direction: "up" | "down") => {
    if (
      (direction === "up" && index === 0) ||
      (direction === "down" && index === projects.length - 1)
    )
      return;

    const newProjects = [...projects];
    const targetIndex = direction === "up" ? index - 1 : index + 1;
    const temp = newProjects[index];
    newProjects[index] = newProjects[targetIndex];
    newProjects[targetIndex] = temp;

    // Update order values
    newProjects.forEach((p, idx) => {
      p.order = idx + 1;
    });

    setProjects(newProjects);

    try {
      await Promise.all(
        newProjects.map((p) => updateProject(p.id, { order: p.order }))
      );
      showToast("success", "Order updated.");
    } catch (err) {
      showToast("error", "Failed to save order changes.");
    }
  };

  const handleSaveEditor = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProject) return;
    setIsSaving(true);

    try {
      if (!editingProject.title.trim()) {
        throw new Error("Project title is required.");
      }
      if (editorReturnTab === "ongoing" && !editingProject.status) {
        throw new Error("Choose a development status for this ongoing project.");
      }
      if (
        editingProject.progress != null &&
        (!Number.isInteger(editingProject.progress) ||
          editingProject.progress < 0 ||
          editingProject.progress > 100)
      ) {
        throw new Error("Project progress must be a whole number from 0 to 100.");
      }

      const slug = editingProject.slug.trim() || generateSlug(editingProject.title);
      const dataToSave = {
        ...editingProject,
        slug,
      };

      if (editingProject.id) {
        await updateProject(editingProject.id, dataToSave);
        showToast("success", "Project updated successfully!");
      } else {
        const newId = await createProject(dataToSave);
        showToast("success", "Project created successfully!");
        setEditingProject((prev) => (prev ? { ...prev, id: newId } : null));
      }

      await loadProjects();
      setActiveTab(editorReturnTab);
    } catch (error: unknown) {
      console.error(error);
      showToast("error", getErrorMessage(error, "Failed to save project."));
    } finally {
      setIsSaving(false);
    }
  };

  const handleHeroFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      setUploadProgress(0);
      const downloadUrl = await uploadImageToStorage(file, "projects/hero", (pct) => {
        setUploadProgress(pct);
      });
      setEditingProject((prev) => (prev ? { ...prev, heroImage: downloadUrl } : null));
      showToast("success", "Hero image uploaded to Firebase Storage!");
    } catch (error: unknown) {
      showToast("error", getErrorMessage(error, "Upload failed."));
    } finally {
      setUploadProgress(null);
    }
  };

  const handleGalleryFilesUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    try {
      setGalleryUploadProgress(10);
      const newUrls: string[] = [];

      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        const url = await uploadImageToStorage(file, "projects/gallery");
        newUrls.push(url);
        setGalleryUploadProgress(Math.round(((i + 1) / files.length) * 100));
      }

      setEditingProject((prev) =>
        prev
          ? { ...prev, galleryImages: [...(prev.galleryImages || []), ...newUrls] }
          : null
      );
      showToast("success", `${newUrls.length} gallery image(s) uploaded!`);
    } catch (error: unknown) {
      showToast("error", getErrorMessage(error, "Gallery upload failed."));
    } finally {
      setGalleryUploadProgress(null);
    }
  };

  const handleAddGalleryUrl = (e: React.FormEvent) => {
    e.preventDefault();
    if (!galleryUrlInput.trim()) return;
    const convertedUrl = convertGoogleDriveUrl(galleryUrlInput.trim());
    setEditingProject((prev) =>
      prev
        ? {
            ...prev,
            galleryImages: [...(prev.galleryImages || []), convertedUrl],
          }
        : null
    );
    setGalleryUrlInput("");
    showToast("success", "Gallery image link added!");
  };

  const removeGalleryImage = (index: number) => {
    setEditingProject((prev) => {
      if (!prev) return null;
      const updated = [...(prev.galleryImages || [])];
      updated.splice(index, 1);
      return { ...prev, galleryImages: updated };
    });
  };

  const moveGalleryImage = (index: number, direction: "left" | "right") => {
    setEditingProject((prev) => {
      if (!prev) return null;
      const images = [...(prev.galleryImages || [])];
      const targetIndex = direction === "left" ? index - 1 : index + 1;
      if (targetIndex < 0 || targetIndex >= images.length) return prev;
      const temp = images[index];
      images[index] = images[targetIndex];
      images[targetIndex] = temp;
      return { ...prev, galleryImages: images };
    });
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col md:flex-row">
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

      {/* Navigation Sidebar */}
      <aside className="w-full md:w-64 bg-slate-900 border-b md:border-b-0 md:border-r border-slate-800 p-6 flex flex-col justify-between">
        <div className="space-y-8">
          {/* Brand Header */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="h-8 w-8 rounded-xl bg-violet-600/20 border border-violet-500/30 flex items-center justify-center text-violet-400">
                <Sparkles size={16} />
              </div>
              <div>
                <h1 className="text-sm font-bold tracking-tight text-white uppercase">
                  BIMA CMS
                </h1>
                <span className="text-[10px] text-slate-400 block font-mono">
                  Portfolio Admin
                </span>
              </div>
            </div>
            <Link
              href="/"
              target="_blank"
              className="md:hidden text-slate-400 hover:text-white p-2"
              title="View Public Site"
            >
              <ExternalLink size={16} />
            </Link>
          </div>

          {/* Navigation Links */}
          <nav className="space-y-1.5">
            <button
              onClick={() => setActiveTab("overview")}
              className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                activeTab === "overview"
                  ? "bg-violet-600/10 border border-violet-500/40 text-violet-300"
                  : "text-slate-400 hover:text-slate-200 hover:bg-slate-800/60"
              }`}
            >
              <LayoutDashboard size={15} /> Overview
            </button>

            <button
              onClick={() => setActiveTab("projects")}
              className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                activeTab === "projects"
                  ? "bg-violet-600/10 border border-violet-500/40 text-violet-300"
                  : "text-slate-400 hover:text-slate-200 hover:bg-slate-800/60"
              }`}
            >
              <div className="flex items-center gap-3">
                <FolderKanban size={15} /> Projects
              </div>
              <span className="px-2 py-0.5 rounded-full bg-slate-800 text-[10px] text-slate-400 font-mono">
                {projects.length}
              </span>
            </button>

            <button
              onClick={() => setActiveTab("ongoing")}
              className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                activeTab === "ongoing"
                  ? "bg-violet-600/10 border border-violet-500/40 text-violet-300"
                  : "text-slate-400 hover:text-slate-200 hover:bg-slate-800/60"
              }`}
            >
              <span className="flex items-center gap-3"><FolderKanban size={15} /> Ongoing Projects</span>
              <span className="px-2 py-0.5 rounded-full bg-slate-800 text-[10px] text-slate-400 font-mono">{ongoingProjects.length}</span>
            </button>

            <button
              onClick={() => setActiveTab("workstations")}
              className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                activeTab === "workstations"
                  ? "bg-violet-600/10 border border-violet-500/40 text-violet-300"
                  : "text-slate-400 hover:text-slate-200 hover:bg-slate-800/60"
              }`}
            >
              <Settings size={15} /> Workstations &amp; Applications
            </button>

            {editingProject && (
              <button
                onClick={() => setActiveTab("editor")}
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                  activeTab === "editor"
                    ? "bg-violet-600/10 border border-violet-500/40 text-violet-300"
                    : "text-slate-400 hover:text-slate-200 hover:bg-slate-800/60"
                }`}
              >
                <Edit size={15} /> Editor
              </button>
            )}

            <button
              onClick={() => setActiveTab("about")}
              className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                activeTab === "about"
                  ? "bg-violet-600/10 border border-violet-500/40 text-violet-300"
                  : "text-slate-400 hover:text-slate-200 hover:bg-slate-800/60"
              }`}
            >
              <UserIcon size={15} /> About Page &amp; Hero
            </button>

            <button
              onClick={() => setActiveTab("insights")}
              className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                activeTab === "insights"
                  ? "bg-violet-600/10 border border-violet-500/40 text-violet-300"
                  : "text-slate-400 hover:text-slate-200 hover:bg-slate-800/60"
              }`}
            >
              <span className="flex items-center gap-3"><Lightbulb size={15} /> Inspiration</span>
              <span className="px-2 py-0.5 rounded-full bg-slate-800 text-[10px] text-slate-400 font-mono">{insights.length}</span>
            </button>

            <button
              onClick={() => setActiveTab("settings")}
              className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                activeTab === "settings"
                  ? "bg-violet-600/10 border border-violet-500/40 text-violet-300"
                  : "text-slate-400 hover:text-slate-200 hover:bg-slate-800/60"
              }`}
            >
              <Settings size={15} /> Settings
            </button>
          </nav>
        </div>

        {/* Footer Actions */}
        <div className="pt-6 border-t border-slate-800/80 space-y-3">
          <Link
            href="/"
            target="_blank"
            className="hidden md:flex items-center justify-between px-3.5 py-2 rounded-xl text-xs font-medium text-slate-400 hover:text-white bg-slate-950/60 border border-slate-800/80 transition-colors"
          >
            <span className="flex items-center gap-2">
              <Globe size={13} /> View Live Website
            </span>
            <ExternalLink size={12} />
          </Link>

          <div className="flex items-center justify-between pt-2">
            <div className="truncate max-w-[120px]">
              <span className="text-[11px] font-semibold text-slate-300 block truncate">
                {user.email}
              </span>
              <span className="text-[9px] text-emerald-400 block font-mono">● Online</span>
            </div>
            <button
              onClick={onLogout}
              className="p-2 rounded-lg text-slate-400 hover:text-red-400 hover:bg-red-950/30 transition-colors cursor-pointer"
              title="Sign Out"
            >
              <LogOut size={16} />
            </button>
          </div>
        </div>
      </aside>

      {/* Main Workspace Area */}
      <main className="flex-1 overflow-y-auto p-6 md:p-10 space-y-8">
        
        {/* TAB 1: OVERVIEW */}
        {activeTab === "overview" && (
          <div className="space-y-8 max-w-6xl">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="text-2xl font-bold tracking-tight text-white">Dashboard Overview</h2>
                <p className="text-xs text-slate-400">
                  Quick metrics and status of your architectural project showcase.
                </p>
              </div>
              <button
                onClick={() => handleCreateNew()}
                className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-violet-600 hover:bg-violet-500 text-xs font-bold text-white transition-all shadow-lg shadow-violet-600/10 cursor-pointer self-start"
              >
                <Plus size={15} /> Add New Project
              </button>
            </div>

            {/* Metrics cards */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-2">
                <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
                  Total Projects
                </span>
                <div className="text-3xl font-extrabold text-white">{projects.length}</div>
                <span className="text-[10px] text-slate-500 block">Managed in Firestore</span>
              </div>

              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-2">
                <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
                  Published Live
                </span>
                <div className="text-3xl font-extrabold text-emerald-400">
                  {projects.filter((p) => p.published).length}
                </div>
                <span className="text-[10px] text-slate-500 block">Visible on main website</span>
              </div>

              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-2">
                <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
                  Featured Projects
                </span>
                <div className="text-3xl font-extrabold text-violet-400">
                  {projects.filter((p) => p.featured).length}
                </div>
                <span className="text-[10px] text-slate-500 block">Prioritized in hero showcase</span>
              </div>
            </div>

            {/* Recent projects list */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-white uppercase tracking-wider">
                  Recent Portfolio Items
                </h3>
                <button
                  onClick={() => setActiveTab("projects")}
                  className="text-xs font-semibold text-violet-400 hover:text-violet-300"
                >
                  Manage All →
                </button>
              </div>

              {loading ? (
                <div className="py-8 flex justify-center text-slate-500">
                  <Loader2 size={20} className="animate-spin text-violet-400" />
                </div>
              ) : (
                <div className="divide-y divide-slate-800/60">
                  {projects.slice(0, 5).map((project) => (
                    <div
                      key={project.id}
                      className="py-3.5 flex items-center justify-between gap-4"
                    >
                      <div className="flex items-center gap-3.5 min-w-0">
                        <img
                          src={project.heroImage || "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=400&q=80"}
                          alt={project.title}
                          className="h-10 w-14 rounded-lg object-cover border border-slate-800 shrink-0"
                        />
                        <div className="min-w-0">
                          <h4 className="text-xs font-bold text-white truncate">{project.title}</h4>
                          <span className="text-[11px] text-slate-400 block truncate">
                            {project.location} • {project.category}
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        {project.featured && (
                          <span className="px-2 py-0.5 rounded-full bg-violet-950/60 border border-violet-800/50 text-[10px] font-semibold text-violet-300">
                            Featured
                          </span>
                        )}
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-semibold border ${
                            project.published
                              ? "bg-emerald-950/60 border-emerald-800/50 text-emerald-300"
                              : "bg-slate-800 border-slate-700 text-slate-400"
                          }`}
                        >
                          {project.published ? "Published" : "Draft"}
                        </span>
                        <button
                          onClick={() => handleEdit(project)}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
                        >
                          <Edit size={14} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 2: PROJECTS MANAGEMENT */}
        {activeTab === "projects" && (
          <div className="space-y-6 max-w-6xl">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="text-2xl font-bold tracking-tight text-white">Manage Projects</h2>
                <p className="text-xs text-slate-400">
                  Reorder, toggle publication status, or edit project details.
                </p>
              </div>
              <button
                onClick={() => handleCreateNew()}
                className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-violet-600 hover:bg-violet-500 text-xs font-bold text-white transition-all shadow-lg shadow-violet-600/10 cursor-pointer self-start"
              >
                <Plus size={15} /> Add New Project
              </button>
            </div>

            {loading ? (
              <div className="py-16 flex flex-col items-center justify-center gap-2 text-slate-500">
                <Loader2 size={24} className="animate-spin text-violet-400" />
                <span className="text-xs font-semibold">Loading projects from Firestore...</span>
              </div>
            ) : (
              <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden">
                <div className="divide-y divide-slate-800/80">
                  {projects.map((project, idx) => (
                    <div
                      key={project.id}
                      className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-slate-850/40 transition-colors"
                    >
                      {/* Left side: reorder buttons & thumbnail info */}
                      <div className="flex items-center gap-4 min-w-0">
                        <div className="flex flex-col gap-1 text-slate-500">
                          <button
                            onClick={() => handleMoveOrder(idx, "up")}
                            disabled={idx === 0}
                            className="hover:text-white disabled:opacity-30 cursor-pointer"
                            title="Move Up"
                          >
                            <ArrowUp size={14} />
                          </button>
                          <button
                            onClick={() => handleMoveOrder(idx, "down")}
                            disabled={idx === projects.length - 1}
                            className="hover:text-white disabled:opacity-30 cursor-pointer"
                            title="Move Down"
                          >
                            <ArrowDown size={14} />
                          </button>
                        </div>

                        <img
                          src={convertGoogleDriveUrl(project.heroImage) || "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=400&q=80"}
                          alt={project.title}
                          className="h-14 w-20 rounded-xl object-cover border border-slate-800 shrink-0"
                        />

                        <div className="min-w-0 space-y-1">
                          <div className="flex items-center gap-2">
                            <h3 className="text-sm font-bold text-white truncate">
                              {project.title}
                            </h3>
                            <span className="text-[10px] text-slate-500 font-mono">
                              #{project.order}
                            </span>
                          </div>
                          <p className="text-xs text-slate-400 truncate">
                            {project.location} • <span className="text-violet-400">{project.category}</span>
                          </p>
                        </div>
                      </div>

                      {/* Right side: quick controls */}
                      <div className="flex items-center gap-2.5 self-end sm:self-center">
                        <button
                          onClick={() => handleToggleFeatured(project)}
                          className={`flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
                            project.featured
                              ? "bg-violet-950/60 border-violet-800 text-violet-300"
                              : "bg-slate-950/40 border-slate-800 text-slate-400 hover:text-slate-200"
                          }`}
                        >
                          <Star size={12} className={project.featured ? "fill-violet-400 text-violet-400" : ""} />
                          {project.featured ? "Featured" : "Feature"}
                        </button>

                        <button
                          onClick={() => handleTogglePublish(project)}
                          className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
                            project.published
                              ? "bg-emerald-950/60 border-emerald-800 text-emerald-300"
                              : "bg-slate-950/40 border-slate-800 text-slate-500 hover:text-slate-300"
                          }`}
                        >
                          {project.published ? "Published" : "Draft"}
                        </button>

                        <Link
                          href={`/projects/${project.slug || project.id}`}
                          target="_blank"
                          className="p-2 rounded-xl bg-slate-950/40 border border-slate-800 text-slate-400 hover:text-white transition-colors"
                          title="Preview Detail Page"
                        >
                          <Eye size={14} />
                        </Link>

                        <button
                          onClick={() => handleEdit(project)}
                          className="p-2 rounded-xl bg-slate-950/40 border border-slate-800 text-slate-400 hover:text-violet-300 transition-colors cursor-pointer"
                          title="Edit Project"
                        >
                          <Edit size={14} />
                        </button>

                        <button
                          onClick={() => handleDelete(project.id)}
                          className="p-2 rounded-xl bg-slate-950/40 border border-slate-800 text-slate-400 hover:text-red-400 hover:bg-red-950/30 transition-colors cursor-pointer"
                          title="Delete Project"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {activeTab === "ongoing" && (
          <div className="max-w-6xl space-y-6">
            <div className="flex flex-wrap items-end justify-between gap-4 border-b border-slate-800 pb-5">
              <div>
                <h2 className="text-2xl font-bold tracking-tight text-white">Ongoing Projects</h2>
                <p className="mt-1 text-xs text-slate-400">
                  Manage project status, progress, technologies, and publication from one place.
                </p>
              </div>
              <button
                type="button"
                onClick={() => handleCreateNew("ongoing")}
                className="inline-flex items-center gap-2 rounded-xl bg-violet-600 px-4 py-2.5 text-xs font-bold text-white transition hover:bg-violet-500"
              >
                <Plus size={14} /> Add Ongoing Project
              </button>
            </div>

            {loading ? (
              <div className="flex justify-center py-12 text-slate-400" role="status">
                <Loader2 size={20} className="animate-spin text-violet-400" />
              </div>
            ) : ongoingProjects.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-slate-700 px-6 py-12 text-center">
                <p className="text-sm font-semibold text-slate-200">No ongoing projects are set up yet.</p>
                <p className="mt-2 text-xs text-slate-400">Add a project, choose its development status, then publish it when ready.</p>
              </div>
            ) : (
              <div className="space-y-3">
                {ongoingProjects.map((project) => (
                  <article key={project.id} className="flex flex-col gap-4 rounded-2xl border border-slate-800 bg-slate-900 p-4 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex min-w-0 items-center gap-4">
                      {project.heroImage ? (
                        <img
                          src={convertGoogleDriveUrl(project.heroImage)}
                          alt=""
                          className="h-14 w-20 shrink-0 rounded-xl border border-slate-800 object-cover"
                        />
                      ) : (
                        <div className="flex h-14 w-20 shrink-0 items-center justify-center rounded-xl border border-dashed border-slate-700 text-[10px] text-slate-500">No image</div>
                      )}
                      <div className="min-w-0">
                        <h3 className="truncate text-sm font-semibold text-white">{project.title}</h3>
                        <p className="mt-1 text-xs text-slate-400">
                          {project.status}
                          {typeof project.progress === "number" ? ` · ${project.progress}%` : ""}
                          {project.published ? " · Published" : " · Draft"}
                        </p>
                        {!!project.technologies?.length && (
                          <p className="mt-1 truncate text-[11px] text-slate-500">{project.technologies.join(", ")}</p>
                        )}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleEdit(project, "ongoing")}
                      className="inline-flex items-center justify-center gap-2 self-end rounded-xl border border-slate-700 px-3.5 py-2 text-xs font-semibold text-slate-200 transition hover:border-violet-500/60 hover:text-white sm:self-auto"
                    >
                      <Edit size={13} /> Edit project
                    </button>
                  </article>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 3: PROJECT EDITOR (CREATE & EDIT) */}
        {activeTab === "editor" && editingProject && (
          <div className="space-y-6 max-w-4xl">
            <div className="flex items-center justify-between border-b border-slate-800 pb-4">
              <div>
                <h2 className="text-2xl font-bold tracking-tight text-white">
                  {editingProject.id ? `Edit Project: ${editingProject.title}` : "Add New Project"}
                </h2>
                <p className="text-xs text-slate-400">
                  Update project metadata, hero image, and gallery collection.
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setShowPreviewModal(true)}
                  className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-800 text-xs font-semibold text-slate-300 hover:text-white transition-colors cursor-pointer"
                >
                  <Eye size={14} /> Preview
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab(editorReturnTab)}
                  className="px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-800 text-xs font-semibold text-slate-400 hover:text-white transition-colors cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            </div>

            <form onSubmit={handleSaveEditor} className="space-y-8">
              {/* Basic Metadata */}
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-6">
                <h3 className="text-xs font-bold text-violet-400 uppercase tracking-wider">
                  Basic Attributes
                </h3>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
                      Project Title *
                    </label>
                    <input
                      type="text"
                      required
                      value={editingProject.title}
                      onChange={(e) => {
                        const val = e.target.value;
                        setEditingProject((prev) =>
                          prev
                            ? {
                                ...prev,
                                title: val,
                                slug: prev.slug || generateSlug(val),
                              }
                            : null
                        );
                      }}
                      className="w-full rounded-xl bg-slate-950 border border-slate-800 px-3.5 py-2.5 text-xs font-semibold text-white focus:outline-none focus:border-violet-500 transition-colors"
                      placeholder="e.g. Horizon Residence"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
                      URL Slug
                    </label>
                    <input
                      type="text"
                      value={editingProject.slug}
                      onChange={(e) =>
                        setEditingProject((prev) =>
                          prev ? { ...prev, slug: generateSlug(e.target.value) } : null
                        )
                      }
                      className="w-full rounded-xl bg-slate-950 border border-slate-800 px-3.5 py-2.5 text-xs font-semibold text-white font-mono focus:outline-none focus:border-violet-500 transition-colors"
                      placeholder="e.g. horizon-residence"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
                      Location
                    </label>
                    <input
                      type="text"
                      value={editingProject.location}
                      onChange={(e) =>
                        setEditingProject((prev) =>
                          prev ? { ...prev, location: e.target.value } : null
                        )
                      }
                      className="w-full rounded-xl bg-slate-950 border border-slate-800 px-3.5 py-2.5 text-xs font-semibold text-white focus:outline-none focus:border-violet-500 transition-colors"
                      placeholder="e.g. Los Angeles, CA"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
                      Category
                    </label>
                    <input
                      type="text"
                      value={editingProject.category}
                      onChange={(e) =>
                        setEditingProject((prev) =>
                          prev ? { ...prev, category: e.target.value } : null
                        )
                      }
                      className="w-full rounded-xl bg-slate-950 border border-slate-800 px-3.5 py-2.5 text-xs font-semibold text-white focus:outline-none focus:border-violet-500 transition-colors"
                      placeholder="e.g. Residential Architecture"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
                      Role / Service
                    </label>
                    <input
                      type="text"
                      value={editingProject.role || ""}
                      onChange={(e) =>
                        setEditingProject((prev) =>
                          prev ? { ...prev, role: e.target.value } : null
                        )
                      }
                      className="w-full rounded-xl bg-slate-950 border border-slate-800 px-3.5 py-2.5 text-xs font-semibold text-white focus:outline-none focus:border-violet-500 transition-colors"
                      placeholder="e.g. Lead Architect"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
                      Year
                    </label>
                    <input
                      type="text"
                      value={editingProject.year || ""}
                      onChange={(e) =>
                        setEditingProject((prev) =>
                          prev ? { ...prev, year: e.target.value } : null
                        )
                      }
                      className="w-full rounded-xl bg-slate-950 border border-slate-800 px-3.5 py-2.5 text-xs font-semibold text-white focus:outline-none focus:border-violet-500 transition-colors"
                      placeholder="e.g. 2026"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 border-t border-slate-800 pt-5">
                  <label className="space-y-1">
                    <span className="text-[11px] font-bold text-slate-400 uppercase">Development status</span>
                    <select
                      value={editingProject.status || ""}
                      onChange={(event) => setEditingProject((current) => current ? { ...current, status: event.target.value ? event.target.value as NonNullable<Project["status"]> : null } : null)}
                      className="w-full rounded-xl bg-slate-950 border border-slate-800 px-3.5 py-2.5 text-xs text-white"
                    >
                      <option value="">Not set</option>
                      <option>Planning</option>
                      <option>In Development</option>
                      <option>Testing</option>
                      <option>Coming Soon</option>
                      <option>Completed</option>
                    </select>
                  </label>
                  <label className="space-y-1">
                    <span className="text-[11px] font-bold text-slate-400 uppercase">Progress (optional)</span>
                    <input
                      type="number"
                      min="0"
                      max="100"
                      value={editingProject.progress ?? ""}
                      onChange={(event) => setEditingProject((current) => current ? { ...current, progress: event.target.value === "" ? null : Number(event.target.value) } : null)}
                      className="w-full rounded-xl bg-slate-950 border border-slate-800 px-3.5 py-2.5 text-xs text-white"
                    />
                  </label>
                  <label className="space-y-1">
                    <span className="text-[11px] font-bold text-slate-400 uppercase">Technologies (optional)</span>
                    <input
                      type="text"
                      value={(editingProject.technologies || []).join(", ")}
                      onChange={(event) => setEditingProject((current) => current ? { ...current, technologies: event.target.value.split(",").map((value) => value.trim()).filter(Boolean) } : null)}
                      className="w-full rounded-xl bg-slate-950 border border-slate-800 px-3.5 py-2.5 text-xs text-white"
                      placeholder="Only enter tools used on this project"
                    />
                  </label>
                </div>

                <div className="space-y-1">
                  <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
                    Description
                  </label>
                  <textarea
                    rows={4}
                    value={editingProject.description}
                    onChange={(e) =>
                      setEditingProject((prev) =>
                        prev ? { ...prev, description: e.target.value } : null
                      )
                    }
                    className="w-full rounded-xl bg-slate-950 border border-slate-800 p-3.5 text-xs font-medium text-white focus:outline-none focus:border-violet-500 transition-colors leading-relaxed"
                    placeholder="Provide detailed project background..."
                  />
                </div>

                {/* Toggles */}
                <div className="flex items-center gap-6 pt-2">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={editingProject.published}
                      onChange={(e) =>
                        setEditingProject((prev) =>
                          prev ? { ...prev, published: e.target.checked } : null
                        )
                      }
                      className="h-4 w-4 rounded accent-violet-600"
                    />
                    <span className="text-xs font-semibold text-slate-300">Published Live</span>
                  </label>

                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={editingProject.featured}
                      onChange={(e) =>
                        setEditingProject((prev) =>
                          prev ? { ...prev, featured: e.target.checked } : null
                        )
                      }
                      className="h-4 w-4 rounded accent-violet-600"
                    />
                    <span className="text-xs font-semibold text-slate-300">Mark as Featured</span>
                  </label>
                </div>
              </div>

              {/* Main / Hero Image Section */}
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4">
                <h3 className="text-xs font-bold text-violet-400 uppercase tracking-wider">
                  Main / Hero Presentation Image
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 items-start">
                  <div className="space-y-4">
                    <div className="space-y-1">
                      <label className="text-[10px] font-semibold text-slate-400 block">
                        Option A: External Image URL
                      </label>
                      <input
                        type="url"
                        value={editingProject.heroImage}
                        onChange={(e) => {
                          const val = e.target.value;
                          const converted = convertGoogleDriveUrl(val);
                          setEditingProject((prev) =>
                            prev ? { ...prev, heroImage: converted } : null
                          );
                        }}
                        placeholder="Paste image URL or Google Drive link..."
                        className="w-full rounded-xl bg-slate-950 border border-slate-800 px-3.5 py-2 text-xs text-white focus:outline-none focus:border-violet-500 transition-colors"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-[10px] font-semibold text-slate-400 block">
                        Option B: Upload File to Firebase Storage
                      </label>
                      <label className="flex items-center justify-center gap-2 w-full py-3 px-4 rounded-xl border border-dashed border-slate-700 bg-slate-950/60 hover:bg-slate-950 hover:border-violet-500/50 text-xs font-semibold text-slate-300 cursor-pointer transition-all">
                        <Upload size={14} className="text-violet-400" />
                        <span>Choose Image File</span>
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleHeroFileUpload}
                          className="hidden"
                        />
                      </label>
                      {uploadProgress !== null && (
                        <div className="space-y-1 pt-1">
                          <div className="flex justify-between text-[10px] text-slate-400">
                            <span>Uploading...</span>
                            <span>{uploadProgress}%</span>
                          </div>
                          <div className="w-full h-1 bg-slate-800 rounded-full overflow-hidden">
                            <div
                              className="h-full bg-violet-500 transition-all duration-300"
                              style={{ width: `${uploadProgress}%` }}
                            />
                          </div>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Preview box */}
                  <div className="relative aspect-[16/10] rounded-xl border border-slate-800 bg-slate-950 overflow-hidden group flex items-center justify-center">
                    {editingProject.heroImage ? (
                      <>
                        <img
                          src={convertGoogleDriveUrl(editingProject.heroImage)}
                          alt="Hero Preview"
                          className="w-full h-full object-cover"
                        />
                        <button
                          type="button"
                          onClick={() =>
                            setEditingProject((prev) =>
                              prev ? { ...prev, heroImage: "" } : null
                            )
                          }
                          className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 flex items-center justify-center text-xs font-bold text-red-400 transition-opacity"
                        >
                          Remove Image
                        </button>
                      </>
                    ) : (
                      <div className="text-center space-y-1 text-slate-600 p-4">
                        <ImageIcon size={24} className="mx-auto" />
                        <span className="text-[11px] block font-semibold">No Image Provided</span>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Gallery Images Section */}
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-bold text-violet-400 uppercase tracking-wider">
                    Gallery Images Collection ({editingProject.galleryImages?.length || 0})
                  </h3>
                  <label className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-950 border border-slate-800 text-xs font-semibold text-violet-300 hover:text-white cursor-pointer transition-colors">
                    <Upload size={13} /> Upload Gallery Images
                    <input
                      type="file"
                      multiple
                      accept="image/*"
                      onChange={handleGalleryFilesUpload}
                      className="hidden"
                    />
                  </label>
                </div>

                <div className="flex gap-2 bg-slate-950/40 p-3 rounded-xl border border-slate-800/80">
                  <input
                    type="url"
                    value={galleryUrlInput}
                    onChange={(e) => setGalleryUrlInput(e.target.value)}
                    placeholder="Add image URL or Google Drive link to gallery..."
                    className="flex-1 rounded-xl bg-slate-950 border border-slate-800 px-3.5 py-2 text-xs text-white focus:outline-none focus:border-violet-500 transition-colors"
                  />
                  <button
                    type="button"
                    onClick={handleAddGalleryUrl}
                    className="px-4 py-2 rounded-xl bg-violet-600 hover:bg-violet-500 text-xs font-bold text-white transition-colors cursor-pointer whitespace-nowrap"
                  >
                    Add Link
                  </button>
                </div>

                {galleryUploadProgress !== null && (
                  <div className="space-y-1">
                    <div className="flex justify-between text-[10px] text-slate-400">
                      <span>Uploading gallery files...</span>
                      <span>{galleryUploadProgress}%</span>
                    </div>
                    <div className="w-full h-1 bg-slate-800 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-violet-500 transition-all duration-300"
                        style={{ width: `${galleryUploadProgress}%` }}
                      />
                    </div>
                  </div>
                )}

                {/* Grid of gallery thumbs */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                  {(editingProject.galleryImages || []).map((url, idx) => (
                    <div
                      key={idx}
                      className="relative aspect-square rounded-xl border border-slate-800 bg-slate-950 overflow-hidden group"
                    >
                      <img src={url} alt={`Gallery ${idx + 1}`} className="w-full h-full object-cover" />
                      <div className="absolute inset-0 bg-black/70 opacity-0 group-hover:opacity-100 flex items-center justify-center gap-2 transition-opacity">
                        <button
                          type="button"
                          onClick={() => moveGalleryImage(idx, "left")}
                          disabled={idx === 0}
                          className="p-1 text-white hover:text-violet-300 disabled:opacity-20 cursor-pointer"
                        >
                          ←
                        </button>
                        <button
                          type="button"
                          onClick={() => removeGalleryImage(idx)}
                          className="p-1 text-red-400 hover:text-red-300 cursor-pointer"
                        >
                          <Trash2 size={14} />
                        </button>
                        <button
                          type="button"
                          onClick={() => moveGalleryImage(idx, "right")}
                          disabled={idx === (editingProject.galleryImages?.length || 0) - 1}
                          className="p-1 text-white hover:text-violet-300 disabled:opacity-20 cursor-pointer"
                        >
                          →
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Submit Save */}
              <div className="flex justify-end gap-3 pt-4">
                <button
                  type="submit"
                  disabled={isSaving}
                  className="flex items-center gap-2 px-6 py-3 rounded-xl bg-violet-600 hover:bg-violet-500 disabled:opacity-60 text-xs font-bold text-white transition-all shadow-lg shadow-violet-600/10 cursor-pointer"
                >
                  {isSaving ? (
                    <>
                      <Loader2 size={15} className="animate-spin" /> Saving Changes...
                    </>
                  ) : (
                    <>
                      <Check size={15} /> Save &amp; Publish Project
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        )}

        {/* TAB 4: ABOUT PAGE & HERO PROFILE EDITOR */}
        {activeTab === "about" && (
          <div className="space-y-8 max-w-4xl">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-800">
              <div>
                <div className="inline-flex items-center gap-2 text-xs font-bold text-violet-400 uppercase tracking-wider mb-1">
                  <UserIcon size={14} /> Owner Profile &amp; Hero Content
                </div>
                <h2 className="text-2xl font-bold tracking-tight text-white">About Page Manager</h2>
                <p className="text-xs text-slate-400">
                  Edit the Owner Name, Hero Photo, UX Design Title, Biography, and Skills displayed on your public /about page.
                </p>
              </div>

              <button
                onClick={handleSaveAbout}
                disabled={isSavingAbout}
                className="flex items-center gap-2 px-6 py-3 rounded-xl bg-violet-600 hover:bg-violet-500 disabled:opacity-60 text-xs font-bold text-white transition-all shadow-lg shadow-violet-600/10 cursor-pointer self-start sm:self-auto"
              >
                {isSavingAbout ? (
                  <>
                    <Loader2 size={15} className="animate-spin" /> Saving Changes...
                  </>
                ) : (
                  <>
                    <Check size={15} /> Save About Page
                  </>
                )}
              </button>
            </div>

            <div className="space-y-8">
              {/* SECTION 1: HERO TEXT & OWNER IDENTIFIERS */}
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-6">
                <h3 className="text-xs font-bold text-violet-400 uppercase tracking-wider flex items-center gap-2">
                  <Sparkles size={14} /> Owner Hero Text &amp; Titles
                </h3>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <label className="block space-y-1.5">
                    <span className="text-[11px] font-bold uppercase text-slate-400">Owner Name</span>
                    <input
                      type="text"
                      value={aboutData.name || ""}
                      onChange={(e) => setAboutData({ ...aboutData, name: e.target.value })}
                      placeholder="e.g. Bima Rauf"
                      className="w-full rounded-xl bg-slate-950 border border-slate-800 px-4 py-2.5 text-xs font-semibold text-white focus:outline-none focus:border-violet-500"
                    />
                  </label>

                  <label className="block space-y-1.5">
                    <span className="text-[11px] font-bold uppercase text-slate-400">Main Title / Headline</span>
                    <input
                      type="text"
                      value={aboutData.title || ""}
                      onChange={(e) => setAboutData({ ...aboutData, title: e.target.value })}
                      placeholder="e.g. Lead UI/UX Designer & Product Architect"
                      className="w-full rounded-xl bg-slate-950 border border-slate-800 px-4 py-2.5 text-xs font-semibold text-white focus:outline-none focus:border-violet-500"
                    />
                  </label>
                </div>

                <label className="block space-y-1.5">
                  <span className="text-[11px] font-bold uppercase text-slate-400">UX Design Tagline / Subtitle</span>
                  <textarea
                    rows={2}
                    value={aboutData.uxTitle || ""}
                    onChange={(e) => setAboutData({ ...aboutData, uxTitle: e.target.value })}
                    placeholder="e.g. Crafting human-centered digital experiences, wireframes, and scalable design systems"
                    className="w-full rounded-xl bg-slate-950 border border-slate-800 px-4 py-2.5 text-xs font-medium text-white focus:outline-none focus:border-violet-500"
                  />
                </label>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <label className="block space-y-1.5">
                    <span className="text-[11px] font-bold uppercase text-slate-400">Status Badge Text</span>
                    <input
                      type="text"
                      value={aboutData.badgeText || ""}
                      onChange={(e) => setAboutData({ ...aboutData, badgeText: e.target.value })}
                      placeholder="Available for Select Projects"
                      className="w-full rounded-xl bg-slate-950 border border-slate-800 px-4 py-2.5 text-xs font-semibold text-white focus:outline-none focus:border-violet-500"
                    />
                  </label>

                  <label className="block space-y-1.5">
                    <span className="text-[11px] font-bold uppercase text-slate-400">Location</span>
                    <input
                      type="text"
                      value={aboutData.location || ""}
                      onChange={(e) => setAboutData({ ...aboutData, location: e.target.value })}
                      placeholder="Lagos / Abuja, NG"
                      className="w-full rounded-xl bg-slate-950 border border-slate-800 px-4 py-2.5 text-xs font-semibold text-white focus:outline-none focus:border-violet-500"
                    />
                  </label>

                  <label className="block space-y-1.5">
                    <span className="text-[11px] font-bold uppercase text-slate-400">Contact Email</span>
                    <input
                      type="email"
                      value={aboutData.email || ""}
                      onChange={(e) => setAboutData({ ...aboutData, email: e.target.value })}
                      placeholder="contact@bimaportfolio.com"
                      className="w-full rounded-xl bg-slate-950 border border-slate-800 px-4 py-2.5 text-xs font-semibold text-white focus:outline-none focus:border-violet-500"
                    />
                  </label>
                </div>
              </div>

              {/* SECTION 2: OWNER HERO PHOTO */}
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-6">
                <h3 className="text-xs font-bold text-violet-400 uppercase tracking-wider flex items-center gap-2">
                  <ImageIcon size={14} /> Owner Profile / Hero Image
                </h3>

                <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
                  <div className="md:col-span-8 space-y-4">
                    <label className="block space-y-1.5">
                      <span className="text-[11px] font-bold uppercase text-slate-400">Image Direct URL</span>
                      <input
                        type="text"
                        value={aboutData.heroImage || ""}
                        onChange={(e) =>
                          setAboutData({ ...aboutData, heroImage: convertGoogleDriveUrl(e.target.value) })
                        }
                        placeholder="https://images.unsplash.com/... or Google Drive link"
                        className="w-full rounded-xl bg-slate-950 border border-slate-800 px-4 py-2.5 text-xs font-mono text-white focus:outline-none focus:border-violet-500"
                      />
                    </label>

                    <div className="space-y-1.5">
                      <span className="text-[11px] font-bold uppercase text-slate-400 block">
                        Upload New Photo to Cloud
                      </span>
                      <label className="flex items-center justify-center gap-2 px-4 py-3 rounded-xl border border-dashed border-slate-700 bg-slate-950/60 hover:bg-slate-950 text-xs font-semibold text-slate-300 cursor-pointer transition-colors">
                        <Upload size={14} className="text-violet-400" />
                        {aboutUploadProgress !== null
                          ? `Uploading (${aboutUploadProgress}%)...`
                          : "Choose Owner Photo File"}
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleAboutHeroUpload}
                          className="hidden"
                        />
                      </label>
                    </div>
                  </div>

                  {/* Photo Preview */}
                  <div className="md:col-span-4 flex flex-col items-center">
                    <span className="text-[10px] font-mono text-slate-400 uppercase mb-2">Live Photo Preview</span>
                    <div className="w-32 h-32 rounded-2xl overflow-hidden border-2 border-violet-500/40 bg-slate-950 relative shadow-xl">
                      {aboutData.heroImage ? (
                        <img
                          src={convertGoogleDriveUrl(aboutData.heroImage)}
                          alt="Owner Preview"
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-slate-600 text-[10px]">
                          No Photo
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {/* SECTION 3: BIOGRAPHY & PHILOSOPHY */}
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-6">
                <h3 className="text-xs font-bold text-violet-400 uppercase tracking-wider flex items-center gap-2">
                  <FileText size={14} /> Biography &amp; Design Approach
                </h3>

                <label className="block space-y-1.5">
                  <span className="text-[11px] font-bold uppercase text-slate-400">
                    Biography Paragraphs (Separate each paragraph with an empty line)
                  </span>
                  <textarea
                    rows={6}
                    value={(aboutData.biography || []).join("\n\n")}
                    onChange={(e) =>
                      setAboutData({
                        ...aboutData,
                        biography: e.target.value.split("\n\n").filter(Boolean),
                      })
                    }
                    placeholder="Paragraph 1...\n\nParagraph 2...\n\nParagraph 3..."
                    className="w-full rounded-xl bg-slate-950 border border-slate-800 px-4 py-3 text-xs leading-relaxed text-white focus:outline-none focus:border-violet-500 font-light"
                  />
                </label>

                <label className="block space-y-1.5">
                  <span className="text-[11px] font-bold uppercase text-slate-400">
                    Design Philosophy / Quote
                  </span>
                  <textarea
                    rows={3}
                    value={aboutData.approach || ""}
                    onChange={(e) => setAboutData({ ...aboutData, approach: e.target.value })}
                    placeholder="I don't design simply to make something look good..."
                    className="w-full rounded-xl bg-slate-950 border border-slate-800 px-4 py-3 text-xs italic text-slate-200 focus:outline-none focus:border-violet-500"
                  />
                </label>
              </div>

              {/* SECTION 4: CONTRIBUTIONS & SKILLS */}
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-6">
                <h3 className="text-xs font-bold text-violet-400 uppercase tracking-wider flex items-center gap-2">
                  <CheckCircle2 size={14} /> Key Contributions &amp; Skills
                </h3>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <label className="block space-y-1.5">
                    <span className="text-[11px] font-bold uppercase text-slate-400">
                      Contributions (comma separated)
                    </span>
                    <textarea
                      rows={4}
                      value={(aboutData.contributions || []).join(", ")}
                      onChange={(e) =>
                        setAboutData({
                          ...aboutData,
                          contributions: e.target.value.split(",").map((s) => s.trim()).filter(Boolean),
                        })
                      }
                      placeholder="User research, Prototypes, Design systems"
                      className="w-full rounded-xl bg-slate-950 border border-slate-800 px-4 py-2.5 text-xs text-white focus:outline-none focus:border-violet-500"
                    />
                  </label>

                  <label className="block space-y-1.5">
                    <span className="text-[11px] font-bold uppercase text-slate-400">
                      Skills (comma separated)
                    </span>
                    <textarea
                      rows={4}
                      value={(aboutData.skills || []).join(", ")}
                      onChange={(e) =>
                        setAboutData({
                          ...aboutData,
                          skills: e.target.value.split(",").map((s) => s.trim()).filter(Boolean),
                        })
                      }
                      placeholder="UX Strategy, Figma, Wireframing, Prototyping"
                      className="w-full rounded-xl bg-slate-950 border border-slate-800 px-4 py-2.5 text-xs text-white focus:outline-none focus:border-violet-500"
                    />
                  </label>
                </div>
              </div>

              {/* Save Footer Button */}
              <div className="flex justify-end pt-4">
                <button
                  onClick={handleSaveAbout}
                  disabled={isSavingAbout}
                  className="flex items-center gap-2 px-8 py-3.5 rounded-xl bg-violet-600 hover:bg-violet-500 disabled:opacity-60 text-xs font-bold text-white transition-all shadow-xl shadow-violet-600/20 cursor-pointer"
                >
                  {isSavingAbout ? (
                    <>
                      <Loader2 size={16} className="animate-spin" /> Saving About Page...
                    </>
                  ) : (
                    <>
                      <Check size={16} /> Save &amp; Publish About Profile
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        )}

        {activeTab === "workstations" && (
          <div className="max-w-4xl space-y-6">
            <div className="border-b border-slate-800 pb-5">
              <h2 className="text-2xl font-bold tracking-tight text-white">Workstations &amp; Applications</h2>
              <p className="mt-1 text-xs text-slate-400">
                Edit the tools shown in this section. Use one entry per line; only saved entries appear on the website.
              </p>
            </div>

            <div className="space-y-5 rounded-2xl border border-slate-800 bg-slate-900 p-5 sm:p-6">
              <label className="block space-y-2">
                <span className="text-xs font-semibold text-slate-200">Applications and tools</span>
                <textarea
                  rows={10}
                  value={(aboutData.tools || []).join("\n")}
                  onChange={(event) =>
                    setAboutData({
                      ...aboutData,
                      tools: event.target.value.split("\n").map((tool) => tool.trim()).filter(Boolean),
                    })
                  }
                  placeholder="Add existing tools here, one per line"
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 text-sm text-white focus:border-violet-500 focus:outline-none"
                />
              </label>

              <div className="flex flex-wrap items-center justify-between gap-4 border-t border-slate-800 pt-4">
                <p className="text-xs text-slate-400">{aboutData.tools.filter((tool) => tool.trim()).length} entries</p>
                <button
                  type="button"
                  onClick={handleSaveAbout}
                  disabled={isSavingAbout}
                  className="inline-flex items-center gap-2 rounded-xl bg-violet-600 px-5 py-2.5 text-xs font-bold text-white transition hover:bg-violet-500 disabled:opacity-60"
                >
                  {isSavingAbout ? <><Loader2 size={14} className="animate-spin" /> Saving…</> : <><Check size={14} /> Save Workstations &amp; Applications</>}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* TAB 5: SETTINGS */}
        {activeTab === "insights" && (
          <div className="max-w-5xl space-y-6">
            <div className="flex flex-wrap items-end justify-between gap-4 border-b border-slate-800 pb-5">
              <div>
                <h2 className="text-2xl font-bold text-white">Inspiration &amp; Insights</h2>
                <p className="mt-1 text-xs text-slate-400">Publish only discoveries and links you provide. Unpublished items stay in this dashboard.</p>
              </div>
              <button
                type="button"
                onClick={() => setEditingInsight({ id: "", title: "", description: "", category: "", imageUrl: "", sourceUrl: "", published: false, order: insights.length + 1 })}
                className="inline-flex items-center gap-2 rounded-xl bg-rose-700 px-4 py-2.5 text-xs font-bold text-white hover:bg-rose-800"
              >
                <Plus size={14} /> Add item
              </button>
            </div>

            {editingInsight && (
              <form onSubmit={handleSaveInsight} className="grid gap-4 rounded-2xl border border-slate-800 bg-slate-900 p-5 sm:grid-cols-2">
                <label className="space-y-1 text-xs text-slate-400">
                  Title *
                  <input required maxLength={120} value={editingInsight.title} onChange={(event) => setEditingInsight({ ...editingInsight, title: event.target.value })} className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-white" />
                </label>
                <label className="space-y-1 text-xs text-slate-400">
                  Category *
                  <input required maxLength={60} value={editingInsight.category} onChange={(event) => setEditingInsight({ ...editingInsight, category: event.target.value })} className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-white" />
                </label>
                <label className="space-y-1 text-xs text-slate-400 sm:col-span-2">
                  Description
                  <textarea rows={3} maxLength={1000} value={editingInsight.description} onChange={(event) => setEditingInsight({ ...editingInsight, description: event.target.value })} className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-white" />
                </label>
                <label className="space-y-1 text-xs text-slate-400">
                  Source link
                  <input type="url" value={editingInsight.sourceUrl} onChange={(event) => setEditingInsight({ ...editingInsight, sourceUrl: event.target.value })} className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-white" />
                </label>
                <div className="space-y-2 text-xs text-slate-400">
                  Cover image URL
                  <input type="url" value={editingInsight.imageUrl} onChange={(event) => setEditingInsight({ ...editingInsight, imageUrl: event.target.value })} className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-white" />
                  <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-slate-700 px-3 py-2 text-slate-200">
                    <Upload size={13} /> {insightUploadProgress === null ? "Upload to Firebase Storage" : `Uploading ${insightUploadProgress}%`}
                    <input type="file" accept="image/*" onChange={handleInsightImageUpload} className="hidden" />
                  </label>
                </div>
                <label className="flex items-center gap-2 text-xs text-slate-300 sm:col-span-2">
                  <input type="checkbox" checked={editingInsight.published} onChange={(event) => setEditingInsight({ ...editingInsight, published: event.target.checked })} />
                  Publish on the website
                </label>
                <div className="flex gap-2 sm:col-span-2">
                  <button disabled={isSavingInsight} className="rounded-lg bg-rose-700 px-4 py-2 text-xs font-bold text-white disabled:opacity-50">{isSavingInsight ? "Saving…" : "Save item"}</button>
                  <button type="button" onClick={() => setEditingInsight(null)} className="rounded-lg border border-slate-700 px-4 py-2 text-xs text-slate-300">Cancel</button>
                </div>
              </form>
            )}

            <div className="space-y-3">
              {insights.length === 0 && <p className="rounded-2xl border border-dashed border-slate-700 p-8 text-center text-sm text-slate-400">No inspiration items yet. Add an item when you have something to share.</p>}
              {insights.map((item) => (
                <article key={item.id} className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-800 bg-slate-900 p-4">
                  <div className="min-w-0">
                    <h3 className="truncate text-sm font-semibold text-white">{item.title}</h3>
                    <p className="mt-1 text-xs text-slate-400">{item.category} · {item.published ? "Published" : "Draft"}</p>
                  </div>
                  <div className="flex gap-2">
                    <button type="button" onClick={() => setEditingInsight({ ...item })} className="rounded-lg border border-slate-700 p-2 text-slate-300 hover:text-white" aria-label={`Edit ${item.title}`}><Edit size={14} /></button>
                    <button type="button" onClick={() => handleDeleteInsight(item.id)} className="rounded-lg border border-slate-700 p-2 text-slate-300 hover:text-red-400" aria-label={`Delete ${item.title}`}><Trash2 size={14} /></button>
                  </div>
                </article>
              ))}
            </div>
          </div>
        )}

        {/* TAB 5: SETTINGS */}
        {activeTab === "settings" && (
          <div className="space-y-6 max-w-3xl">
            <div>
              <h2 className="text-2xl font-bold tracking-tight text-white">System Settings</h2>
              <p className="text-xs text-slate-400">
                Firebase connection and website security configuration.
              </p>
            </div>

            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4">
              <h3 className="text-xs font-bold text-violet-400 uppercase tracking-wider">
                Firebase Backend Status
              </h3>
              <div className="space-y-2 text-xs text-slate-300 font-mono">
                <div className="flex justify-between py-1.5 border-b border-slate-800">
                  <span className="text-slate-500">Auth Service</span>
                  <span className={auth ? "text-emerald-400" : "text-rose-400"}>{auth ? "Configured" : "Not configured"}</span>
                </div>
                <div className="flex justify-between py-1.5 border-b border-slate-800">
                  <span className="text-slate-500">Firestore DB</span>
                  <span className={db ? "text-emerald-400" : "text-rose-400"}>{db ? "Configured" : "Not configured"}</span>
                </div>
                <div className="flex justify-between py-1.5 border-b border-slate-800">
                  <span className="text-slate-500">Storage Bucket</span>
                  <span className={storage ? "text-emerald-400" : "text-rose-400"}>{storage ? "Configured" : "Not configured"}</span>
                </div>
                <div className="flex justify-between py-1.5">
                  <span className="text-slate-500">Admin Account</span>
                  <span className="text-white">{user.email}</span>
                </div>
              </div>
            </div>
          </div>
        )}

      </main>

      {/* Live Preview Modal */}
      {showPreviewModal && editingProject && (
        <div className="fixed inset-0 z-[110] bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-slate-950 border border-slate-800 rounded-3xl max-w-2xl w-full p-6 space-y-4 relative overflow-hidden">
            <button
              onClick={() => setShowPreviewModal(false)}
              className="absolute top-4 right-4 text-slate-400 hover:text-white p-2"
            >
              <X size={18} />
            </button>
            <span className="text-[10px] font-bold text-violet-400 uppercase tracking-widest block">
              Card Preview
            </span>
            <div className="rounded-2xl overflow-hidden border border-slate-800 bg-slate-900 aspect-[16/10] relative">
              <img
                src={editingProject.heroImage}
                alt={editingProject.title}
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/20 to-transparent p-6 flex flex-col justify-end">
                <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400 block mb-1">
                  {editingProject.category}
                </span>
                <h3 className="text-xl font-bold text-white">{editingProject.title}</h3>
                <p className="text-xs text-slate-300">{editingProject.location}</p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
