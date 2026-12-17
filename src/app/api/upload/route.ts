import { NextRequest, NextResponse } from "next/server";
import { ref, uploadBytes, getDownloadURL } from "firebase/storage";
import { getStorageInstance } from "@/lib/firebase";
import { requireFirebaseAuth } from "@/lib/serverAuth";

export async function POST(request: NextRequest) {
  const authError = await requireFirebaseAuth(request);
  if (authError) return authError;

  const serverStorage = getStorageInstance("server");
  if (!serverStorage) {
    return NextResponse.json(
      { error: "Firebase Storage is not configured. Set NEXT_PUBLIC_FIREBASE_* in .env.local." },
      { status: 503 }
    );
  }

  try {
    const formData = await request.formData();
    const file = formData.get("file") as File | null;
    const folder = (formData.get("folder") as string) || "projects";

    if (!file) {
      return NextResponse.json({ error: "No file provided" }, { status: 400 });
    }

    if (!file.type.startsWith("image/")) {
      return NextResponse.json({ error: "Invalid file type. Images only." }, { status: 400 });
    }

    if (file.size > 8 * 1024 * 1024) {
      return NextResponse.json({ error: "File too large. Max 8MB." }, { status: 400 });
    }

    const cleanFileName = `${Date.now()}_${file.name.replace(/[^a-zA-Z0-9.-]/g, "_")}`;
    const storageRef = ref(serverStorage, `${folder}/${cleanFileName}`);

    const buffer = Buffer.from(await file.arrayBuffer());
    const snapshot = await uploadBytes(storageRef, buffer, {
      contentType: file.type,
    });

    const downloadURL = await getDownloadURL(snapshot.ref);
    return NextResponse.json({ url: downloadURL });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Upload failed";
    console.error("[Upload API] Error:", message);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
