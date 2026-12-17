import { NextRequest, NextResponse } from "next/server";

interface FirebaseAccountLookup {
  users?: Array<{
    localId?: string;
    email?: string;
  }>;
}

export async function requireFirebaseAuth(
  request: NextRequest
): Promise<NextResponse | null> {
  const token = request.headers.get("authorization")?.match(/^Bearer\s+(.+)$/i)?.[1];
  if (!token) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }

  const apiKey = process.env.NEXT_PUBLIC_FIREBASE_API_KEY?.trim();
  if (!apiKey) {
    return NextResponse.json({ error: "Firebase authentication is not configured." }, { status: 503 });
  }

  let response: Response;
  try {
    response = await fetch(
      `https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${encodeURIComponent(apiKey)}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ idToken: token }),
        cache: "no-store",
      }
    );
  } catch (error) {
    console.error("[Firebase Auth] Token verification request failed:", error);
    return NextResponse.json({ error: "Authentication service is unavailable." }, { status: 503 });
  }

  if (!response.ok) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }

  const account = await response.json() as FirebaseAccountLookup;
  if (!account.users?.[0]?.localId || !account.users[0].email) {
    return NextResponse.json({ error: "An authenticated email account is required." }, { status: 401 });
  }

  return null;
}
