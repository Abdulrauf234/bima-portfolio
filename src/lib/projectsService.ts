import {
  collection,
  doc,
  getDocs,
  getDoc,
  setDoc,
  addDoc,
  deleteDoc,
  query,
  where,
  Timestamp,
  DocumentData,
} from "firebase/firestore";
import { ref, getDownloadURL, uploadBytesResumable } from "firebase/storage";
import { getAuth } from "firebase/auth";
import { db, storage, getFirebaseAuthHeaders } from "./firebase";

export interface Project {
  id: string;
  slug: string;
  title: string;
  location: string;
  category: string; // e.g. "Residential", "Commercial", "Architecture", "Interior"
  description: string;
  heroImage: string;
  galleryImages: string[];
  featured: boolean;
  published: boolean;
  order: number;
  status?: "Planning" | "In Development" | "Testing" | "Coming Soon" | "Completed" | null;
  progress?: number | null;
  technologies?: string[];
  createdAt?: string | Timestamp | Date;
  updatedAt?: string | Timestamp | Date;

  // Legacy field support for smooth fallback & backwards compatibility
  desc?: string;
  longDesc?: string;
  role?: string;
  year?: string;
  color?: string;
  accentColor?: string;
  mockupImg?: string;
}

export const DEFAULT_PROJECTS: Project[] = [
  {
    id: "nexa-finance",
    slug: "nexa-finance",
    title: "Nexa Finance",
    location: "Lagos, NG",
    category: "Fintech Dashboard",
    description:
      "A clean financial experience designed around clarity, trust and effortless navigation. Features real-time liquidity analytics, automated portfolio balancing, and high-frequency transfer controls.",
    heroImage: "https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=1600&q=80",
    galleryImages: [
      "https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1543269865-cbf427effbad?auto=format&fit=crop&w=1200&q=80",
    ],
    featured: true,
    published: true,
    order: 1,
    year: "2026",
    role: "Lead UI/UX Designer",
    color: "from-slate-900 to-sky-950",
    accentColor: "#38bdf8",
  },
  {
    id: "vanta-studio",
    slug: "vanta-studio",
    title: "Vanta Studio",
    location: "New York, US",
    category: "Creative SaaS Platform",
    description:
      "A dark-mode first design workspace for digital product teams, focusing on spatial canvas organization, live multiplayer prototyping, and automated design system token management.",
    heroImage: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=1600&q=80",
    galleryImages: [
      "https://images.unsplash.com/photo-1507238691740-187a5b1d37b8?auto=format&fit=crop&w=1200&q=80",
    ],
    featured: false,
    published: true,
    order: 2,
    year: "2026",
    role: "Product Designer & Frontend Architect",
    color: "from-slate-900 to-indigo-950",
    accentColor: "#818cf8",
  },
  {
    id: "aura-health",
    slug: "aura-health",
    title: "Aura Health",
    location: "Abuja, NG",
    category: "Mobile Health App",
    description:
      "A calm, intuitive mobile health companion that simplifies telehealth consultations, metric tracking, and biometric check-ins through fluid micro-interactions and warm visual hierarchy.",
    heroImage: "https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?auto=format&fit=crop&w=1600&q=80",
    galleryImages: [
      "https://images.unsplash.com/photo-1505751172876-fa1923c5c528?auto=format&fit=crop&w=1200&q=80",
    ],
    featured: false,
    published: true,
    order: 3,
    year: "2026",
    role: "Mobile UI/UX Specialist",
    color: "from-slate-900 to-emerald-950",
    accentColor: "#34d399",
  },
  {
    id: "kora-commerce",
    slug: "kora-commerce",
    title: "Kora Commerce",
    location: "London, UK",
    category: "E-commerce Experience",
    description:
      "An editorial luxury e-commerce platform blending high-fashion imagery with frictionless checkout flows, interactive lookbooks, and personalized collection curation.",
    heroImage: "https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=1600&q=80",
    galleryImages: [
      "https://images.unsplash.com/photo-1472851294608-062f824d29cc?auto=format&fit=crop&w=1200&q=80",
    ],
    featured: true,
    published: true,
    order: 4,
    year: "2025",
    role: "Digital Commerce Strategist",
    color: "from-slate-900 to-rose-950",
    accentColor: "#fb7185",
  },
  {
    id: "flow-workspace",
    slug: "flow-workspace",
    title: "Flow Workspace",
    location: "Berlin, DE",
    category: "Productivity App",
    description:
      "A minimalist focus application combining contextual task grouping, distraction-free writing modes, and seamless cross-platform syncing.",
    heroImage: "https://images.unsplash.com/photo-1499750310107-5fef28a66643?auto=format&fit=crop&w=1600&q=80",
    galleryImages: [
      "https://images.unsplash.com/photo-1486312338219-ce68d2c6f44d?auto=format&fit=crop&w=1200&q=80",
    ],
    featured: false,
    published: true,
    order: 5,
    year: "2025",
    role: "Interaction Designer",
    color: "from-slate-900 to-amber-950",
    accentColor: "#fbbf24",
  },
];

/**
 * Generate URL-friendly slug from title
 */
export function generateSlug(title: string): string {
  return title
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/[\s-]+/g, "-");
}

/**
 * Auto-convert Google Drive sharing links into direct image CDN URLs
 */
export function convertGoogleDriveUrl(url: string): string {
  if (!url || typeof url !== "string") return "";
  const trimmed = url.trim();

  // Match /d/FILE_ID (supports lh3.googleusercontent.com/d/ID and drive.google.com/file/d/ID)
  const matchD = trimmed.match(/\/d\/([a-zA-Z0-9_-]+)/);
  if (matchD && matchD[1]) {
    return `https://drive.google.com/uc?export=view&id=${matchD[1]}`;
  }

  // Match id=FILE_ID
  const matchId = trimmed.match(/[?&]id=([a-zA-Z0-9_-]+)/);
  if (matchId && matchId[1]) {
    return `https://drive.google.com/uc?export=view&id=${matchId[1]}`;
  }

  return trimmed;
}

/**
 * Fetch all published projects for public display sorted by order.
 * Uses /api/projects endpoint first for universal cross-browser reliability.
 */
export async function getPublishedProjects(): Promise<Project[]> {
  try {
    const res = await fetch("/api/projects", { cache: "no-store" });
    if (res.ok) {
      const data = await res.json();
      if (Array.isArray(data) && data.length > 0) {
        return data;
      }
    }
  } catch (apiErr) {
    console.warn("API route fetch failed, falling back to direct Firestore client:", apiErr);
  }

  if (!db) {
    return DEFAULT_PROJECTS.filter((p) => p.published);
  }

  try {
    const projectsRef = collection(db, "projects");
    const q = query(projectsRef, where("published", "==", true));
    const querySnapshot = await getDocs(q);

    if (querySnapshot.empty) {
      return DEFAULT_PROJECTS.filter((p) => p.published);
    }

    const projects: Project[] = [];
    querySnapshot.forEach((doc) => {
      projects.push({ id: doc.id, ...doc.data() } as Project);
    });

    projects.sort((a, b) => (a.order || 0) - (b.order || 0));
    return projects.length > 0 ? projects : DEFAULT_PROJECTS.filter((p) => p.published);
  } catch (error) {
    console.warn("Firestore offline or empty, displaying portfolio defaults:", error);
    return DEFAULT_PROJECTS.filter((p) => p.published);
  }
}

/**
 * Seed DEFAULT_PROJECTS to Firestore
 */
export async function seedDefaultProjects(): Promise<void> {
  if (!db) return;
  try {
    for (let i = 0; i < DEFAULT_PROJECTS.length; i++) {
      const proj = DEFAULT_PROJECTS[i];
      const docRef = doc(db, "projects", proj.id);
      await setDoc(docRef, { ...proj, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() });
    }
  } catch (err) {
    console.error("Error seeding default projects:", err);
  }
}

/**
 * Fetch all projects for admin dashboard (published & unpublished)
 */
export async function getAllProjects(): Promise<Project[]> {
  const headers = await getFirebaseAuthHeaders();
  try {
    const res = await fetch("/api/projects?all=true", { cache: "no-store", headers });
    if (res.ok) {
      const data = await res.json();
      if (Array.isArray(data) && data.length > 0) {
        return data;
      }
    }
  } catch (apiErr) {
    console.warn("API route fetch failed for admin, attempting client SDK:", apiErr);
  }

  if (!db) {
    return DEFAULT_PROJECTS;
  }

  try {
    const projectsRef = collection(db, "projects");
    const querySnapshot = await getDocs(projectsRef);

    if (querySnapshot.empty) {
      seedDefaultProjects().catch(() => {});
      return DEFAULT_PROJECTS;
    }

    const projects: Project[] = [];
    querySnapshot.forEach((doc) => {
      projects.push({ id: doc.id, ...doc.data() } as Project);
    });

    projects.sort((a, b) => (a.order || 0) - (b.order || 0));
    return projects.length > 0 ? projects : DEFAULT_PROJECTS;
  } catch (error) {
    console.warn("Error fetching all projects from Firestore:", error);
    return DEFAULT_PROJECTS;
  }
}

/**
 * Fetch single project by slug or ID
 */
export async function getProjectBySlug(slug: string): Promise<Project | null> {
  const allProjs = await getAllProjects();
  const foundInAll = allProjs.find((p) => p.slug === slug || p.id === slug);
  if (foundInAll) return foundInAll;

  if (!db) {
    return DEFAULT_PROJECTS.find((p) => p.slug === slug || p.id === slug) || null;
  }

  try {
    const projectsRef = collection(db, "projects");
    const q = query(projectsRef, where("slug", "==", slug));
    const querySnapshot = await getDocs(q);

    if (!querySnapshot.empty) {
      const docSnap = querySnapshot.docs[0];
      return { id: docSnap.id, ...docSnap.data() } as Project;
    }

    const docRef = doc(db, "projects", slug);
    const docSnap = await getDoc(docRef);
    if (docSnap.exists()) {
      return { id: docSnap.id, ...docSnap.data() } as Project;
    }

    const found = DEFAULT_PROJECTS.find((p) => p.slug === slug || p.id === slug);
    return found || null;
  } catch (error) {
    console.error("Error fetching project by slug:", error);
    const found = DEFAULT_PROJECTS.find((p) => p.slug === slug || p.id === slug);
    return found || null;
  }
}

/**
 * Create new project doc in Firestore and API endpoint
 */
export async function createProject(projectData: Partial<Project>): Promise<string> {
  const title = projectData.title?.trim();
  if (!title) throw new Error("Project title is required.");
  const authHeaders = await getFirebaseAuthHeaders();
  const slug = projectData.slug || generateSlug(title);

  const heroImg = convertGoogleDriveUrl(projectData.heroImage || "");
  const galleryImgs = (projectData.galleryImages || []).map((img) => convertGoogleDriveUrl(img));

  const newDoc = {
    title,
    slug,
    location: projectData.location || "",
    category: projectData.category || "",
    description: projectData.description || "",
    heroImage: heroImg,
    galleryImages: galleryImgs,
    featured: projectData.featured ?? false,
    published: projectData.published ?? false,
    order: projectData.order ?? 100,
    status: projectData.status ?? null,
    progress: projectData.progress ?? null,
    technologies: projectData.technologies ?? [],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    // Legacy fields for UI compatibility
    desc: projectData.description || projectData.desc || "",
    longDesc: projectData.description || projectData.longDesc || "",
    role: projectData.role || "",
    year: projectData.year || "",
    color: projectData.color || "from-slate-900 to-indigo-950",
    accentColor: projectData.accentColor || "#818cf8",
    mockupImg: heroImg || convertGoogleDriveUrl(projectData.mockupImg || ""),
  };

  // 1. Post to API route for instant server sync
  try {
    const res = await fetch("/api/projects", {
      method: "POST",
      headers: { "Content-Type": "application/json", ...authHeaders },
      body: JSON.stringify(newDoc),
    });
    if (res.ok) {
      const data = await res.json();
      if (data && data.id) return data.id;
    }
  } catch (apiErr) {
    console.warn("API route create failed, attempting client SDK:", apiErr);
  }

  // 2. Fallback to client SDK
  if (!db) {
    throw new Error("Firebase is not configured. Add NEXT_PUBLIC_FIREBASE_* variables to .env.local.");
  }
  const docRef = await addDoc(collection(db, "projects"), newDoc);
  return docRef.id;
}

/**
 * Save / Update project doc in Firestore and API endpoint
 */
export async function updateProject(id: string, projectData: Partial<Project>): Promise<void> {
  const authHeaders = await getFirebaseAuthHeaders();
  const title = projectData.title?.trim();
  const heroImg = projectData.heroImage !== undefined
    ? convertGoogleDriveUrl(projectData.heroImage)
    : undefined;
  const galleryImgs = projectData.galleryImages
    ? projectData.galleryImages.map((img) => convertGoogleDriveUrl(img))
    : undefined;

  const updatedDoc: DocumentData = {
    ...projectData,
    id,
    updatedAt: new Date().toISOString(),
  };

  if (projectData.slug || title) {
    updatedDoc.slug = projectData.slug || generateSlug(title || "");
  }
  if (heroImg !== undefined) {
    updatedDoc.heroImage = heroImg;
    updatedDoc.mockupImg = heroImg;
  }
  if (galleryImgs !== undefined) {
    updatedDoc.galleryImages = galleryImgs;
  }
  if (projectData.description !== undefined) {
    updatedDoc.desc = projectData.description;
    updatedDoc.longDesc = projectData.description;
  }

  // 1. Sync to API route
  try {
    await fetch("/api/projects", {
      method: "POST",
      headers: { "Content-Type": "application/json", ...authHeaders },
      body: JSON.stringify(updatedDoc),
    });
  } catch (apiErr) {
    console.warn("API route update failed, attempting client SDK:", apiErr);
  }

  // 2. Sync to client SDK
  if (!db) return;
  try {
    const docRef = doc(db, "projects", id);
    await setDoc(docRef, updatedDoc, { merge: true });
  } catch (err) {
    console.warn("Client SDK update warning:", err);
  }
}

/**
 * Delete project from Firestore & API endpoint
 */
export async function deleteProject(id: string): Promise<void> {
  if (!id) return;
  const authHeaders = await getFirebaseAuthHeaders();
  try {
    await fetch(`/api/projects?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
      headers: authHeaders,
    });
  } catch (apiErr) {
    console.warn("API delete route failed, attempting client SDK delete:", apiErr);
  }

  if (!db) return;
  try {
    const docRef = doc(db, "projects", id);
    await deleteDoc(docRef);
  } catch (err) {
    console.warn("Firestore client SDK delete error:", err);
  }
}

/**
 * Upload image file via Next.js API route (server-side → Firebase Storage, no CORS)
 */
export async function uploadImageToStorage(
  file: File,
  folder: string = "projects",
  onProgress?: (progress: number) => void
): Promise<string> {
  if (!file.type.startsWith("image/")) {
    throw new Error("Invalid file type. Please upload an image.");
  }
  if (file.size > 8 * 1024 * 1024) {
    throw new Error("File size exceeds 8MB limit.");
  }

  if (!storage) {
    throw new Error("Firebase Storage is not configured. Add NEXT_PUBLIC_FIREBASE_* variables to .env.local.");
  }
  if (!getAuth().currentUser) {
    throw new Error("Sign in to the admin dashboard before uploading images.");
  }

  const safeFolder = folder
    .split("/")
    .filter(Boolean)
    .map((segment) => segment.replace(/[^a-zA-Z0-9_-]/g, "_"))
    .join("/");
  if (!safeFolder) throw new Error("A valid upload folder is required.");

  const fileName = `${Date.now()}_${file.name.replace(/[^a-zA-Z0-9.-]/g, "_")}`;
  const uploadTask = uploadBytesResumable(ref(storage, `${safeFolder}/${fileName}`), file, {
    contentType: file.type,
  });

  return new Promise((resolve, reject) => {
    uploadTask.on(
      "state_changed",
      (snapshot) => {
        onProgress?.(Math.round((snapshot.bytesTransferred / snapshot.totalBytes) * 100));
      },
      reject,
      async () => {
        try {
          resolve(await getDownloadURL(uploadTask.snapshot.ref));
        } catch (error) {
          reject(error);
        }
      }
    );
  });
}

// Retain legacy method signature for backward compatibility
export async function getProjects(): Promise<Project[]> {
  return getPublishedProjects();
}

export async function saveProjects(projects: Project[]): Promise<void> {
  // 1. Identify and delete projects removed by user in Admin
  try {
    const existing = await getAllProjects();
    const activeIds = new Set(projects.map((p) => p.id).filter(Boolean));

    for (const oldProj of existing) {
      if (oldProj.id && !activeIds.has(oldProj.id)) {
        await deleteProject(oldProj.id);
      }
    }
  } catch (e) {
    console.warn("Could not sync deletions:", e);
  }

  // 2. Save remaining/new projects
  for (let i = 0; i < projects.length; i++) {
    const proj = projects[i];
    proj.order = i + 1;
    if (proj.id && !proj.id.startsWith("proj-")) {
      await updateProject(proj.id, proj);
    } else {
      await createProject(proj);
    }
  }
}
