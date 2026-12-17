import { doc, getDoc, setDoc } from "firebase/firestore";
import { db, getFirebaseAuthHeaders } from "./firebase";

export interface AboutProjectItem {
  name: string;
  description: string;
}

export interface AboutExperience {
  company: string;
  role: string;
  period?: string;
  description?: string;
  projects?: AboutProjectItem[];
}

export interface AboutEducation {
  degree: string;
  institution: string;
  year?: string;
}

export interface InsightEntry {
  id: string;
  title: string;
  description: string;
  category: string;
  imageUrl: string;
  sourceUrl: string;
  published: boolean;
  order: number;
  updatedAt?: string;
}

export interface AboutInfo {
  id?: string;
  name: string;
  title: string;
  uxTitle: string;
  heroImage: string;
  badgeText: string;
  biography: string[];
  contributions: string[];
  skills: string[];
  approach: string;
  experience: AboutExperience[];
  education: AboutEducation[];
  tools: string[];
  insights: InsightEntry[];
  email: string;
  location: string;
  updatedAt?: string;
}

export const DEFAULT_ABOUT: AboutInfo = {
  name: "Bima Rauf",
  title: "Lead UI/UX Designer & Product Architect",
  uxTitle: "Human-Centered UX Specialist & Digital Product Strategist",
  heroImage: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=1000&q=80",
  badgeText: "Available for Select Projects",
  biography: [
    "I craft thoughtful product experiences grounded in user research, design strategy, and clear measurable outcomes. My work balances user needs with business goals — simplifying complex flows while preserving delightful, crisp details.",
    "My journey started from curiosity about digital technology and human behavior. Today, I combine creativity, user empathy, strategy, and high attention to detail to design experiences that are both functional and engaging.",
    "I believe exceptional design goes beyond aesthetics — it should communicate clearly, solve real problems, and create meaningful, frictionless experiences for people."
  ],
  contributions: [
    "User-centered product thinking & UX strategy",
    "High-fidelity wireframes & interactive prototypes",
    "Scalable design systems & component libraries",
    "Mobile app & responsive web interfaces",
    "Usability testing & accessibility (WCAG) standards",
    "Developer-ready design handoff documentation"
  ],
  skills: [
    "User Research",
    "UX Strategy",
    "Wireframing",
    "Information Architecture",
    "Interaction Design",
    "Visual Design",
    "Design Systems",
    "Prototyping",
    "Usability Testing",
    "Responsive Design",
    "Accessibility",
    "Problem Solving",
    "Product Thinking",
    "Design-to-Developer Handoff"
  ],
  approach: "I don't design simply to make something look good. I focus on understanding the core problem, user psychology, and product goals. From there, I structure the experience and refine each micro-interaction until the product feels clear, natural, and purposeful.",
  experience: [
    {
      company: "Hedesigns Technovation",
      role: "Lead Product Designer (Freelance / Remote)",
      period: "2024 — Present",
      projects: [
        {
          name: "Finova Card",
          description: "Designed a mobile banking experience focused on making financial management clearer and easier to navigate."
        },
        {
          name: "E-Commerce Mobile Application",
          description: "Designed a modern shopping experience for discovering, browsing, and purchasing products."
        },
        {
          name: "FlowPay",
          description: "Designed a digital payment experience for managing and moving money easily."
        }
      ]
    }
  ],
  education: [
    {
      degree: "National Diploma in Computer Science",
      institution: "Alhikma Polytechnic Nasarawa",
      year: "2024"
    }
  ],
  tools: [
    "Figma (Primary)",
    "Framer",
    "Prototyping",
    "Design Systems",
    "Tailwind / React"
  ],
  insights: [],
  email: "contact@bimaportfolio.com",
  location: "Lagos / Abuja, NG"
};

export function validateInsightEntries(insights: InsightEntry[]): void {
  for (const insight of insights) {
    if (!insight.title.trim() || insight.title.length > 120) {
      throw new Error("Inspiration item titles must be between 1 and 120 characters.");
    }
    if (!insight.category.trim() || insight.category.length > 60) {
      throw new Error("Inspiration item categories must be between 1 and 60 characters.");
    }
    if (insight.description.length > 1000) {
      throw new Error("Inspiration item descriptions cannot exceed 1000 characters.");
    }
    for (const [label, value] of [["Source link", insight.sourceUrl], ["Image URL", insight.imageUrl]]) {
      if (!value.trim()) continue;
      try {
        const parsed = new URL(value);
        if (parsed.protocol !== "https:" && parsed.protocol !== "http:") throw new Error();
      } catch {
        throw new Error(`${label} must be a valid http or https URL.`);
      }
    }
  }
}

/**
 * Fetch owner about info. Uses /api/about endpoint first for universal cross-browser support.
 */
export async function getAboutInfo(): Promise<AboutInfo> {
  try {
    const res = await fetch("/api/about", { cache: "no-store" });
    if (res.ok) {
      const data = await res.json();
      if (data && data.name) {
        return { ...DEFAULT_ABOUT, ...data };
      }
    }
  } catch (apiErr) {
    console.warn("API route fetch for About failed, trying Firestore client SDK:", apiErr);
  }

  if (!db) {
    return DEFAULT_ABOUT;
  }

  try {
    const docRef = doc(db, "portfolio", "about");
    const docSnap = await getDoc(docRef);

    if (docSnap.exists()) {
      return { ...DEFAULT_ABOUT, ...docSnap.data() } as AboutInfo;
    }
    return DEFAULT_ABOUT;
  } catch (err) {
    console.warn("Error fetching about info from Firestore:", err);
    return DEFAULT_ABOUT;
  }
}

/**
 * Save owner about info to Firestore & API route
 */
export async function saveAboutInfo(aboutData: Partial<AboutInfo>): Promise<void> {
  const authHeaders = await getFirebaseAuthHeaders();
  const payload = {
    ...DEFAULT_ABOUT,
    ...aboutData,
    updatedAt: new Date().toISOString(),
  };
  validateInsightEntries(payload.insights || []);

  try {
    const res = await fetch("/api/about", {
      method: "POST",
      headers: { "Content-Type": "application/json", ...authHeaders },
      body: JSON.stringify(payload),
    });
    if (!res.ok) {
      throw new Error("Failed to save via API route");
    }
  } catch (apiErr) {
    if (!db) {
      throw new Error("Firebase is not configured. Add NEXT_PUBLIC_FIREBASE_* variables to .env.local.");
    }
    console.warn("API route save failed, attempting direct Firestore save:", apiErr);
    const docRef = doc(db, "portfolio", "about");
    await setDoc(docRef, payload, { merge: true });
  }
}
