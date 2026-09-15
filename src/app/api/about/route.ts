import { NextRequest, NextResponse } from "next/server";
import { initializeApp, getApps } from "firebase/app";
import { getFirestore, doc, getDoc, setDoc } from "firebase/firestore";
import { DEFAULT_ABOUT, AboutInfo } from "@/lib/aboutService";

const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
};

const serverApp =
  getApps().find((a) => a.name === "server-api") ?? initializeApp(firebaseConfig, "server-api");
const serverDb = getFirestore(serverApp);

export async function GET() {
  try {
    const docRef = doc(serverDb, "portfolio", "about");
    const docSnap = await getDoc(docRef);

    if (docSnap.exists()) {
      const data = docSnap.data();
      return NextResponse.json({ ...DEFAULT_ABOUT, ...data }, {
        headers: {
          "Cache-Control": "public, s-maxage=10, stale-while-revalidate=59",
        },
      });
    }

    return NextResponse.json(DEFAULT_ABOUT);
  } catch (error: any) {
    console.warn("[About API GET] Error, using DEFAULT_ABOUT:", error?.message);
    return NextResponse.json(DEFAULT_ABOUT);
  }
}

export async function POST(request: NextRequest) {
  try {
    const body: Partial<AboutInfo> = await request.json();

    const docRef = doc(serverDb, "portfolio", "about");
    const payload = {
      ...DEFAULT_ABOUT,
      ...body,
      updatedAt: new Date().toISOString(),
    };

    await setDoc(docRef, payload, { merge: true });
    return NextResponse.json({ success: true, data: payload });
  } catch (error: any) {
    console.error("[About API POST] Error:", error?.message);
    return NextResponse.json({ error: error?.message || "Failed to update about details" }, { status: 500 });
  }
}
