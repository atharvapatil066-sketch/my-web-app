"use client";

import { useState, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import CampusLogo from "@/components/CampusLogo";
import { supabase } from "@/lib/supabase";

function LoginForm() {
  const searchParams = useSearchParams();
  const initialRole = searchParams.get("role") === "admin" ? "admin" : "student";
  const errorMsg = searchParams.get("error");
  const [role, setRole] = useState(initialRole);
  const [loading, setLoading] = useState(false);

  async function handleGoogleLogin() {
    setLoading(true);
    const redirectTo =
      role === "admin"
        ? `${window.location.origin}/admin`
        : `${window.location.origin}/student`;

    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo },
    });

    if (error) {
      alert("Login error: " + error.message);
      setLoading(false);
    }
  }

  return (
    <div className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-3xl p-8 shadow-2xl space-y-6">
      <div className="text-center space-y-2">
        <CampusLogo size="md" />
        <p className="text-sm text-slate-400">
          Choose your portal to sign in with Google
        </p>
      </div>

      {errorMsg === "unauthorized_admin" && (
        <div className="bg-rose-500/15 border border-rose-500/40 rounded-xl p-4 text-xs text-rose-200 space-y-1">
          <p className="font-bold text-rose-300">⛔ Access Denied</p>
          <p>
            Your Google account is not on the Owner-Authorized Admin list. Please sign in through the Student Portal instead.
          </p>
        </div>
      )}

      {/* Role Switcher Tabs */}
      <div className="grid grid-cols-2 bg-slate-950 p-1.5 rounded-xl border border-slate-800">
        <button
          type="button"
          onClick={() => setRole("student")}
          className={`py-2.5 text-sm font-bold rounded-lg transition ${
            role === "student"
              ? "bg-indigo-600 text-white shadow"
              : "text-slate-400 hover:text-white"
          }`}
        >
          Student Login
        </button>
        <button
          type="button"
          onClick={() => setRole("admin")}
          className={`py-2.5 text-sm font-bold rounded-lg transition ${
            role === "admin"
              ? "bg-cyan-600 text-white shadow"
              : "text-slate-400 hover:text-white"
          }`}
        >
          Admin Login
        </button>
      </div>

      {role === "student" ? (
        <div className="bg-indigo-500/10 border border-indigo-500/30 rounded-xl p-4 text-xs text-indigo-200 space-y-1">
          <p className="font-bold text-indigo-300">Student Portal Access</p>
          <p>
            Sign in with your Google account to access campus calculators, notices,
            student-built apps, and Campus++ AI.
          </p>
        </div>
      ) : (
        <div className="bg-cyan-500/10 border border-cyan-500/30 rounded-xl p-4 text-xs text-cyan-200 space-y-1">
          <p className="font-bold text-cyan-300">🔒 Owner-Authorized Admin Access</p>
          <p>
            Only Google accounts explicitly approved by the Campus++ Owner can enter
            the Admin Command Center. Unauthorized accounts are automatically blocked.
          </p>
        </div>
      )}

      <button
        type="button"
        disabled={loading}
        onClick={handleGoogleLogin}
        className="w-full flex items-center justify-center gap-3 bg-white hover:bg-slate-100 disabled:opacity-60 text-slate-900 font-bold py-3.5 px-4 rounded-xl shadow-lg transition"
      >
        <svg className="w-5 h-5" viewBox="0 0 24 24">
          <path
            fill="#4285F4"
            d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
          />
          <path
            fill="#34A853"
            d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
          />
          <path
            fill="#FBBC05"
            d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
          />
          <path
            fill="#EA4335"
            d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
          />
        </svg>
        <span>
          {loading
            ? "Connecting to Google..."
            : `Continue with Google as ${role === "admin" ? "Admin" : "Student"}`}
        </span>
      </button>
    </div>
  );
}

export default function LoginPage() {
  return (
    <div className="min-h-screen flex items-center justify-center px-6 bg-slate-950">
      <Suspense fallback={<div className="text-slate-400">Loading login...</div>}>
        <LoginForm />
      </Suspense>
    </div>
  );
}
