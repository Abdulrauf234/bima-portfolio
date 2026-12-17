import { NextRequest, NextResponse } from "next/server";
import { doc, getDoc, setDoc } from "firebase/firestore";
import { getFirestoreInstance } from "@/lib/firebase";
import { DEFAULT_ABOUT, AboutInfo, validateInsightEntries } from "@/lib/aboutService";
import { requireFirebaseAuth } from "@/lib/serverAuth";

export async function GET() {
  const serverDb = getFirestoreInstance("server-api");
  if (!serverDb) {
    return NextResponse.json(DEFAULT_ABOUT);
  }

  try {
    const docRef = doc(serverDb, "portfolio", "about");
    const docSnap = await getDoc(docRef);

    if (docSnap.exists()) {
      const data = docSnap.data();
      return NextResponse.json(
        { ...DEFAULT_ABOUT, ...data },
        {
          headers: {
            "Cache-Control": "public, s-maxage=10, stale-while-revalidate=59",
          },
        }
      );
    }

    return NextResponse.json(DEFAULT_ABOUT);
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : String(error);
    console.warn("[About API GET] Error, using DEFAULT_ABOUT:", message);
    return NextResponse.json(DEFAULT_ABOUT);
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
    const body: Partial<AboutInfo> = await request.json();
    try {
      validateInsightEntries(body.insights || []);
    } catch (error) {
      const message = error instanceof Error ? error.message : "Invalid inspiration item.";
      return NextResponse.json({ error: message }, { status: 400 });
    }

    const docRef = doc(serverDb, "portfolio", "about");
    const payload = {
      ...DEFAULT_ABOUT,
      ...body,
      updatedAt: new Date().toISOString(),
    };

    await setDoc(docRef, payload, { merge: true });
    return NextResponse.json({ success: true, data: payload });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Failed to update about details";
    console.error("[About API POST] Error:", message);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
