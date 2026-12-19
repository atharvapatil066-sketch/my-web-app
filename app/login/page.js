"use client";

import { useState, useEffect, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import CampusLogo from "@/components/CampusLogo";
import { supabase } from "@/lib/supabase";

function LoginContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const roleParam = searchParams.get("role") === "admin" ? "admin" : "student";
  const errorParam = searchParams.get("error");

  const [mode, setMode] = useState("login"); // "login" or "register"
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ type: "", text: "" });

  useEffect(() => {
    if (errorParam === "unauthorized_admin") {
      setMessage({
        type: "error",
        text: "This Google account is not authorized to access the Admin Command Center.",
      });
    }
  }, [errorParam]);

  async function handleEmailAuth(e) {
    e.preventDefault();
    setLoading(true);
    setMessage({ type: "", text: "" });

    try {
      if (mode === "register") {
        const { error } = await supabase.auth.signUp({
          email: email.trim().toLowerCase(),
          password,
          options: {
            data: {
              full_name: fullName.trim(),
            },
          },
        });

        if (error) {
          setMessage({ type: "error", text: error.message });
        } else {
          setMessage({
            type: "success",
            text: "Account created! Check your email to verify, or sign in now if email confirmation is off.",
          });
          setMode("login");
        }
      } else {
        const { error } = await supabase.auth.signInWithPassword({
          email: email.trim().toLowerCase(),
          password,
        });

        if (error) {
          setMessage({ type: "error", text: error.message });
        } else {
          router.push(roleParam === "admin" ? "/admin" : "/student");
        }
      }
    } catch (err) {
      setMessage({ type: "error", text: err.message });
    } finally {
      setLoading(false);
    }
  }

  async function handleGoogleSignIn() {
    setLoading(true);
    setMessage({ type: "", text: "" });

    const redirectTo =
      roleParam === "admin"
        ? `${window.location.origin}/admin`
        : `${window.location.origin}/student`;

    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo,
      },
    });

    if (error) {
      setMessage({ type: "error", text: error.message });
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#FDFBF5] text-slate-900 flex flex-col">
      {/* Header */}
      <header className="border-b border-amber-200/70 bg-[#FFFDF8]/90 backdrop-blur-md">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <Link href="/">
            <CampusLogo size="sm" />
          </Link>
          <Link
            href="/"
            className="text-xs sm:text-sm font-semibold text-slate-600 hover:text-slate-900 transition"
          >
            ← Back to Home
          </Link>
        </div>
      </header>

      {/* Main Card */}
      <main className="grow flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-md bg-[#FFFDF8] border border-amber-200/80 rounded-3xl p-7 sm:p-8 shadow-lg shadow-amber-900/5 space-y-6">
          <div className="text-center space-y-1.5">
            <span className="inline-block text-[11px] font-bold bg-amber-100 text-amber-800 border border-amber-200 px-3 py-0.5 rounded-full">
              {roleParam === "admin" ? "Admin / Faculty Access" : "Student Portal Access"}
            </span>
            <h1 className="text-2xl font-extrabold text-slate-900">
              {mode === "register" ? "Create your account" : "Welcome back"}
            </h1>
            <p className="text-xs text-slate-500">
              {mode === "register"
                ? "Register with your name & email, or continue with Google."
                : "Sign in to continue to Campus++."}
            </p>
          </div>

          {/* Toggle Tabs */}
          <div className="grid grid-cols-2 bg-amber-50 p-1 rounded-xl border border-amber-200/70">
            <button
              type="button"
              onClick={() => {
                setMode("login");
                setMessage({ type: "", text: "" });
              }}
              className={`py-2 text-xs font-bold rounded-lg transition ${
                mode === "login"
                  ? "bg-white text-slate-900 shadow-sm"
                  : "text-slate-500 hover:text-slate-800"
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => {
                setMode("register");
                setMessage({ type: "", text: "" });
              }}
              className={`py-2 text-xs font-bold rounded-lg transition ${
                mode === "register"
                  ? "bg-white text-slate-900 shadow-sm"
                  : "text-slate-500 hover:text-slate-800"
              }`}
            >
              Register
            </button>
          </div>

          {/* Status / Error Message */}
          {message.text && (
            <div
              className={`text-xs px-3.5 py-2.5 rounded-xl border font-medium ${
                message.type === "error"
                  ? "bg-rose-50 border-rose-200 text-rose-700"
                  : "bg-emerald-50 border-emerald-200 text-emerald-700"
              }`}
            >
              {message.text}
            </div>
          )}

          {/* Email / Password Form */}
          <form onSubmit={handleEmailAuth} className="space-y-4">
            {mode === "register" && (
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Full Name
                </label>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Enter your full name"
                  className="w-full bg-white border border-amber-200 rounded-xl px-3.5 py-2.5 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:border-amber-500"
                />
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Email Address
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full bg-white border border-amber-200 rounded-xl px-3.5 py-2.5 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:border-amber-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Password
              </label>
              <input
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Minimum 6 characters"
                className="w-full bg-white border border-amber-200 rounded-xl px-3.5 py-2.5 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:border-amber-500"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-slate-900 hover:bg-slate-800 disabled:opacity-60 text-[#FDFBF5] text-sm font-bold py-2.5 rounded-xl transition shadow-sm"
            >
              {loading
                ? "Please wait..."
                : mode === "register"
                ? "Create Account"
                : "Sign In"}
            </button>
          </form>

          {/* Divider */}
          <div className="flex items-center gap-3">
            <div className="h-px bg-amber-200/80 grow" />
            <span className="text-[11px] font-semibold text-slate-400">OR</span>
            <div className="h-px bg-amber-200/80 grow" />
          </div>

          {/* Google Button */}
          <button
            type="button"
            onClick={handleGoogleSignIn}
            disabled={loading}
            className="w-full bg-white hover:bg-amber-50 disabled:opacity-60 border border-amber-300 text-slate-800 text-sm font-bold py-2.5 rounded-xl transition flex items-center justify-center gap-2.5 shadow-sm"
          >
            <svg className="w-4 h-4" viewBox="0 0 24 24">
              <path
                fill="#4285F4"
                d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
              />
              <path
                fill="#34A853"
                d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
              />
              <path
                fill="#FBBC05"
                d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
              />
              <path
                fill="#EA4335"
                d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
              />
            </svg>
            Continue with Google
          </button>
        </div>
      </main>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#FDFBF5] flex items-center justify-center text-slate-600 text-sm font-semibold">
          Loading login...
        </div>
      }
    >
      <LoginContent />
    </Suspense>
  );
}
