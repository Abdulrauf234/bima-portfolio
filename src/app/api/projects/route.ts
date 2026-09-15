import { NextRequest, NextResponse } from "next/server";
import { initializeApp, getApps } from "firebase/app";
import { getFirestore, collection, getDocs, doc, setDoc, deleteDoc, query, where } from "firebase/firestore";
import { DEFAULT_PROJECTS, Project } from "@/lib/projectsService";

const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
};

// Initialize server-side app instance
const serverApp =
  getApps().find((a) => a.name === "server-api") ?? initializeApp(firebaseConfig, "server-api");
const serverDb = getFirestore(serverApp);

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const all = searchParams.get("all") === "true";

    const projectsRef = collection(serverDb, "projects");
    const q = all ? projectsRef : query(projectsRef, where("published", "==", true));
    const querySnapshot = await getDocs(q);

    if (querySnapshot.empty) {
      const fallback = all ? DEFAULT_PROJECTS : DEFAULT_PROJECTS.filter((p) => p.published);
      return NextResponse.json(fallback, {
        headers: {
          "Cache-Control": "no-store, no-cache, must-revalidate, proxy-revalidate",
          "Pragma": "no-cache",
          "Expires": "0",
        },
      });
    }

    const projects: Project[] = [];
    querySnapshot.forEach((d) => {
      projects.push({ id: d.id, ...d.data() } as Project);
    });

    projects.sort((a, b) => (a.order || 0) - (b.order || 0));

    return NextResponse.json(projects.length > 0 ? projects : DEFAULT_PROJECTS, {
      headers: {
        "Cache-Control": "no-store, no-cache, must-revalidate, proxy-revalidate",
        "Pragma": "no-cache",
        "Expires": "0",
      },
    });
  } catch (error: any) {
    console.warn("[Projects API GET] Error, using defaults:", error?.message);
    return NextResponse.json(DEFAULT_PROJECTS.filter((p) => p.published));
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    if (Array.isArray(body)) {
      // Bulk update/save projects
      for (let i = 0; i < body.length; i++) {
        const proj = body[i];
        proj.order = i + 1;
        const docId = proj.id && !proj.id.startsWith("proj-") ? proj.id : `proj_${Date.now()}_${i}`;
        const docRef = doc(serverDb, "projects", docId);
        await setDoc(docRef, { ...proj, id: docId, updatedAt: new Date().toISOString() }, { merge: true });
      }
      return NextResponse.json({ success: true, count: body.length });
    } else if (body && typeof body === "object") {
      const docId = body.id || `proj_${Date.now()}`;
      const docRef = doc(serverDb, "projects", docId);
      await setDoc(docRef, { ...body, id: docId, updatedAt: new Date().toISOString() }, { merge: true });
      return NextResponse.json({ success: true, id: docId });
    }

    return NextResponse.json({ error: "Invalid request payload" }, { status: 400 });
  } catch (error: any) {
    console.error("[Projects API POST] Error:", error?.message);
    return NextResponse.json({ error: error?.message || "Failed to save project" }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");

    if (!id) {
      return NextResponse.json({ error: "Missing project id parameter" }, { status: 400 });
    }

    const docRef = doc(serverDb, "projects", id);
    await deleteDoc(docRef);
    return NextResponse.json({ success: true, deletedId: id });
  } catch (error: any) {
    console.error("[Projects API DELETE] Error:", error?.message);
    return NextResponse.json({ error: error?.message || "Failed to delete project" }, { status: 500 });
  }
}
