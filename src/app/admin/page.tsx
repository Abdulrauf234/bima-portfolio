"use client";

import { useState, useEffect } from "react";
import {
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  User,
} from "firebase/auth";
import { auth } from "@/lib/firebase";
import AdminDashboard from "@/components/admin/AdminDashboard";
import { ArrowLeft, Lock, ShieldCheck, KeyRound, Loader2, Sparkles } from "lucide-react";
import Link from "next/link";

export default function AdminPage() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [authError, setAuthError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  const [isRegistering, setIsRegistering] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setIsSubmitting(true);

    try {
      if (isRegistering) {
        const { createUserWithEmailAndPassword } = await import("firebase/auth");
        await createUserWithEmailAndPassword(auth, email, password);
      } else {
        await signInWithEmailAndPassword(auth, email, password);
      }
    } catch (err: any) {
      console.error("Authentication failed", err);
      if (err.code === "auth/configuration-not-found") {
        setAuthError(
          "Email/Password Sign-In is disabled in Firebase Console. Please go to Firebase Console → Authentication → Sign-in method and enable Email/Password."
        );
      } else if (err.code === "auth/email-already-in-use") {
        setAuthError("An account with this email already exists. Please switch to Sign In.");
      } else if (err.code === "auth/invalid-credential" || err.code === "auth/wrong-password") {
        setAuthError("Incorrect password or email. If you haven't created your account yet, click 'Register Admin Account'.");
      } else if (err.code === "auth/user-not-found") {
        setAuthError("No account found with this email. Click 'Register Admin Account' below to create it.");
      } else if (err.code === "auth/weak-password") {
        setAuthError("Password should be at least 6 characters long.");
      } else {
        setAuthError(err.message || "Authentication error.");
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleLogout = async () => {
    try {
      await signOut(auth);
    } catch (err) {
      console.error("Logout error", err);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center text-slate-400 gap-3">
        <Loader2 size={24} className="animate-spin text-violet-400" />
        <span className="text-xs font-semibold tracking-wider uppercase">
          Verifying security authorization...
        </span>
      </div>
    );
  }

  // Authenticated Admin State
  if (user) {
    return <AdminDashboard user={user} onLogout={handleLogout} />;
  }

  // Login Form Screen
  return (
    <div className="min-h-screen bg-slate-950 text-white flex flex-col items-center justify-center p-4 relative">
      {/* Background Subtle Glow Accent */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-violet-600/10 blur-[120px] pointer-events-none rounded-full" />

      {/* Return to Home link */}
      <Link
        href="/"
        className="absolute top-8 left-8 flex items-center gap-2 text-xs font-semibold text-slate-400 hover:text-white transition-colors"
      >
        <ArrowLeft size={14} /> Back to Website
      </Link>

      <div className="w-full max-w-md bg-slate-900/90 border border-slate-800 rounded-3xl p-8 shadow-2xl backdrop-blur-xl space-y-6 relative z-10">
        
        {/* Header */}
        <div className="text-center space-y-2">
          <div className="mx-auto w-12 h-12 rounded-2xl bg-violet-600/10 border border-violet-500/20 flex items-center justify-center text-violet-400 mb-4">
            <Lock size={20} />
          </div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-800/80 border border-slate-700/60 text-[10px] font-bold text-violet-400 uppercase tracking-wider">
            <ShieldCheck size={12} /> Restricted Access
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-white">Owner Portal</h1>
          <p className="text-xs text-slate-400">
            Sign in to manage projects, upload portfolio media, and control publication settings.
          </p>
        </div>

        {/* Error notification */}
        {authError && (
          <div className="p-3.5 rounded-xl bg-red-950/80 border border-red-800/60 text-red-300 text-xs font-medium">
            {authError}
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleLogin} className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
              Admin Email
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@bimaportfolio.com"
              className="w-full rounded-xl bg-slate-950 border border-slate-800 px-4 py-3 text-xs font-semibold text-white placeholder-slate-600 focus:outline-none focus:border-violet-500 transition-colors"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
              Password
            </label>
            <div className="relative">
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••••••"
                className="w-full rounded-xl bg-slate-950 border border-slate-800 px-4 py-3 text-xs font-semibold text-white placeholder-slate-600 focus:outline-none focus:border-violet-500 transition-colors"
              />
              <KeyRound size={14} className="absolute right-3.5 top-3.5 text-slate-500 pointer-events-none" />
            </div>
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full mt-2 py-3 px-4 rounded-xl bg-violet-600 hover:bg-violet-500 disabled:opacity-60 text-xs font-bold text-white transition-all shadow-lg shadow-violet-600/20 flex items-center justify-center gap-2 cursor-pointer"
          >
            {isSubmitting ? (
              <>
                <Loader2 size={15} className="animate-spin" /> {isRegistering ? "Creating Admin Account..." : "Authenticating..."}
              </>
            ) : isRegistering ? (
              "Register Admin Account"
            ) : (
              "Sign In to Dashboard"
            )}
          </button>
        </form>

        <div className="text-center pt-2">
          <button
            type="button"
            onClick={() => {
              setIsRegistering(!isRegistering);
              setAuthError(null);
            }}
            className="text-xs font-semibold text-violet-400 hover:text-violet-300 underline cursor-pointer"
          >
            {isRegistering
              ? "Already have an account? Sign In"
              : "First time logging in? Click here to Register your Admin Account"}
          </button>
        </div>

        <div className="pt-4 border-t border-slate-800/60 text-center">
          <p className="text-[11px] text-slate-500 flex items-center justify-center gap-1">
            <Sparkles size={11} className="text-violet-400" /> Firebase Security Protocol Enforced
          </p>
        </div>

      </div>
    </div>
  );
}
