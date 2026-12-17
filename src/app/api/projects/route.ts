import { NextRequest, NextResponse } from "next/server";
import { collection, getDocs, doc, setDoc, deleteDoc, query, where } from "firebase/firestore";
import { getFirestoreInstance } from "@/lib/firebase";
import { DEFAULT_PROJECTS, Project } from "@/lib/projectsService";
import { requireFirebaseAuth } from "@/lib/serverAuth";

const NO_CACHE_HEADERS = {
  "Cache-Control": "no-store, no-cache, must-revalidate, proxy-revalidate",
  Pragma: "no-cache",
  Expires: "0",
};

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const all = searchParams.get("all") === "true";
  if (all) {
    const authError = await requireFirebaseAuth(request);
    if (authError) return authError;
  }

  const serverDb = getFirestoreInstance("server-api");
  if (!serverDb) {
    const fallback = all ? DEFAULT_PROJECTS : DEFAULT_PROJECTS.filter((p) => p.published);
    return NextResponse.json(fallback, { headers: NO_CACHE_HEADERS });
  }

  try {
    const projectsRef = collection(serverDb, "projects");
    const q = all ? projectsRef : query(projectsRef, where("published", "==", true));
    const querySnapshot = await getDocs(q);

    if (querySnapshot.empty) {
      const fallback = all ? DEFAULT_PROJECTS : DEFAULT_PROJECTS.filter((p) => p.published);
      return NextResponse.json(fallback, { headers: NO_CACHE_HEADERS });
    }

    const projects: Project[] = [];
    querySnapshot.forEach((d) => {
      projects.push({ id: d.id, ...d.data() } as Project);
    });

    projects.sort((a, b) => (a.order || 0) - (b.order || 0));

    return NextResponse.json(projects.length > 0 ? projects : DEFAULT_PROJECTS, {
      headers: NO_CACHE_HEADERS,
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : String(error);
    console.warn("[Projects API GET] Error, using defaults:", message);
    return NextResponse.json(DEFAULT_PROJECTS.filter((p) => p.published));
  }
}

export async function POST(request: NextRequest) {
  const authError = await requireFirebaseAuth(request);
  if (authError) return authError;

  const serverDb = getFirestoreInstance("server-api");
  if (!serverDb) {
    return NextResponse.json(
      { error: "Firebase is not configured. Set NEXT_PUBLIC_FIREBASE_* in .env.local." },
      { status: 503 }
    );
  }

  try {
    const body = await request.json();

    if (Array.isArray(body)) {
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
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Failed to save project";
    console.error("[Projects API POST] Error:", message);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  const authError = await requireFirebaseAuth(request);
  if (authError) return authError;

  const serverDb = getFirestoreInstance("server-api");
  if (!serverDb) {
    return NextResponse.json(
      { error: "Firebase is not configured. Set NEXT_PUBLIC_FIREBASE_* in .env.local." },
      { status: 503 }
    );
  }

  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");

    if (!id) {
      return NextResponse.json({ error: "Missing project id parameter" }, { status: 400 });
    }

    const docRef = doc(serverDb, "projects", id);
    await deleteDoc(docRef);
    return NextResponse.json({ success: true, deletedId: id });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Failed to delete project";
    console.error("[Projects API DELETE] Error:", message);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
