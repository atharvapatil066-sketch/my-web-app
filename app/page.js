"use client";

import Link from "next/link";
import CampusLogo from "@/components/CampusLogo";

export default function HomePage() {
  return (
    <div className="min-h-screen bg-[#FDFBF5] text-slate-900 flex flex-col">
      {/* Clean Top Header */}
      <header className="border-b border-amber-200/70 bg-[#FFFDF8]/90 backdrop-blur-md">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <CampusLogo size="sm" />

          <div className="flex items-center gap-3">
            <Link
              href="/login?role=admin"
              className="text-xs sm:text-sm font-semibold text-slate-700 hover:text-amber-700 transition"
            >
              Faculty / Admin
            </Link>
            <Link
              href="/login?role=student"
              className="bg-slate-900 hover:bg-slate-800 text-[#FDFBF5] text-xs sm:text-sm font-bold px-4 py-2 rounded-xl transition shadow-sm"
            >
              Student Login
            </Link>
          </div>
        </div>
      </header>

      {/* Minimal Centered Hero */}
      <main className="grow flex items-center justify-center px-4 sm:px-6 py-16">
        <div className="max-w-xl w-full text-center space-y-6 bg-[#FFFDF8] border border-amber-200/80 rounded-3xl p-8 sm:p-12 shadow-lg shadow-amber-900/5">
          <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight text-slate-900">
            Campus++
          </h1>

          <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
            Sign in or register to access your academic portal, labs, notices, and admin tools.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
            <Link
              href="/student"
              className="w-full sm:w-auto bg-amber-500 hover:bg-amber-600 text-slate-950 text-sm font-bold px-6 py-3 rounded-xl shadow-sm transition"
            >
              Open Student Portal →
            </Link>
            <Link
              href="/admin"
              className="w-full sm:w-auto bg-white hover:bg-amber-50 border border-amber-300 text-slate-800 text-sm font-bold px-6 py-3 rounded-xl transition"
            >
              Admin Command Center
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
