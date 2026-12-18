import Link from "next/link";
import CampusLogo from "@/components/CampusLogo";
import AiAssistant from "@/components/AiAssistant";

export default function HomePage() {
  return (
    <div className="min-h-screen flex flex-col bg-slate-950 text-slate-100">
      {/* Top Navbar */}
      <header className="border-b border-slate-800/80 bg-slate-950/80 backdrop-blur sticky top-0 z-20">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
          <CampusLogo size="md" />

          <div className="flex items-center gap-4">
            <Link
              href="/login?role=student"
              className="text-sm font-semibold text-slate-300 hover:text-white transition"
            >
              Student Login
            </Link>
            <Link
              href="/login?role=admin"
              className="text-sm font-semibold bg-slate-800 hover:bg-slate-700 border border-slate-700 text-cyan-300 px-4 py-2 rounded-xl transition"
            >
              Admin Portal
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <main className="flex-grow">
        <section className="max-w-6xl mx-auto px-6 pt-20 pb-16 text-center space-y-8">
          <div className="inline-flex items-center gap-2 bg-indigo-500/10 border border-indigo-500/30 text-indigo-300 text-xs font-semibold px-4 py-1.5 rounded-full">
            <span>One Unified Campus Ecosystem</span>
            <span className="text-cyan-400">•</span>
            <span>No More Scattered Apps</span>
          </div>

          <div className="space-y-4">
            <div className="flex justify-center">
              <CampusLogo size="lg" />
            </div>
            <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-white max-w-3xl mx-auto leading-tight">
              Every campus tool, student project, and AI study assistant in{" "}
              <span className="bg-gradient-to-r from-indigo-400 to-cyan-400 bg-clip-text text-transparent">
                one single platform.
              </span>
            </h1>
          </div>

          <p className="max-w-2xl mx-auto text-base sm:text-lg text-slate-400">
            Stop juggling ten different websites, forms, and forgotten links. Log in
            with Google to access daily academic utilities, launch peer-built mini-apps,
            and get instant help from Campus++ AI.
          </p>

          {/* Dual Login CTA Cards */}
          <div className="grid sm:grid-cols-2 gap-5 max-w-2xl mx-auto pt-4">
            <Link
              href="/login?role=student"
              className="group bg-gradient-to-br from-indigo-600 to-indigo-700 hover:from-indigo-500 hover:to-indigo-600 p-6 rounded-2xl text-left shadow-xl shadow-indigo-600/20 border border-indigo-400/30 transition"
            >
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-bold uppercase tracking-wider text-indigo-200">
                  For Students
                </span>
                <span className="text-white group-hover:translate-x-1 transition-transform">
                  →
                </span>
              </div>
              <h2 className="text-xl font-bold text-white">Student Workspace</h2>
              <p className="text-sm text-indigo-100/80 mt-1">
                Sign in with Google for calculators, notices, student apps, and AI help.
              </p>
            </Link>

            <Link
              href="/login?role=admin"
              className="group bg-slate-900 hover:bg-slate-800/90 p-6 rounded-2xl text-left border border-slate-700 hover:border-cyan-500/50 transition"
            >
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-bold uppercase tracking-wider text-cyan-400">
                  Authorized Only
                </span>
                <span className="text-cyan-400 group-hover:translate-x-1 transition-transform">
                  →
                </span>
              </div>
              <h2 className="text-xl font-bold text-white">Admin & Faculty</h2>
              <p className="text-sm text-slate-400 mt-1">
                Restricted control center to approve student projects, post notices & manage admins.
              </p>
            </Link>
          </div>
        </section>

        {/* Core Pillars */}
        <section className="max-w-6xl mx-auto px-6 py-12 grid md:grid-cols-3 gap-6">
          <div className="bg-slate-900/70 border border-slate-800 p-6 rounded-2xl space-y-3">
            <div className="w-10 h-10 rounded-xl bg-indigo-500/20 text-indigo-400 flex items-center justify-center font-bold text-lg">
              ⚡
            </div>
            <h3 className="text-lg font-bold text-white">All-in-One Campus Utilities</h3>
            <p className="text-sm text-slate-400">
              SGPA/CGPA calculators, attendance trackers, exam timetables, and official
              announcements—built right into one dashboard.
            </p>
          </div>

          <div className="bg-slate-900/70 border border-slate-800 p-6 rounded-2xl space-y-3">
            <div className="w-10 h-10 rounded-xl bg-cyan-500/20 text-cyan-400 flex items-center justify-center font-bold text-lg">
              🚀
            </div>
            <h3 className="text-lg font-bold text-white">Student Mini-Project Hub</h3>
            <p className="text-sm text-slate-400">
              Other students can submit their useful web tools and projects. Once verified
              by Admin, they live inside Campus++ so nobody forgets them.
            </p>
          </div>

          <div className="bg-slate-900/70 border border-slate-800 p-6 rounded-2xl space-y-3">
            <div className="w-10 h-10 rounded-xl bg-purple-500/20 text-purple-400 flex items-center justify-center font-bold text-lg">
              ✦
            </div>
            <h3 className="text-lg font-bold text-white">Built-in Campus++ AI Bot</h3>
            <p className="text-sm text-slate-400">
              Instant answers for syllabus topics, campus deadlines, tool guidance, and
              student queries 24/7.
            </p>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-800/80 py-6 text-center text-xs text-slate-500">
        © {new Date().getFullYear()} Campus++ — Unified Student & Faculty Platform
      </footer>

      <AiAssistant />
    </div>
  );
}