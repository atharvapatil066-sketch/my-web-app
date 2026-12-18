"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import CampusLogo from "@/components/CampusLogo";
import AiAssistant from "@/components/AiAssistant";
import { supabase } from "@/lib/supabase";

export default function StudentDashboard() {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [activeTab, setActiveTab] = useState("tools");
  const [attendedClasses, setAttendedClasses] = useState(34);
  const [totalClasses, setTotalClasses] = useState(40);
  const [projects, setProjects] = useState([]);
  const [showSubmitModal, setShowSubmitModal] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newUrl, setNewUrl] = useState("");
  const [newDesc, setNewDesc] = useState("");
  const [submittedNotice, setSubmittedNotice] = useState(false);

  const attendancePct =
    totalClasses > 0 ? ((attendedClasses / totalClasses) * 100).toFixed(1) : 0;

  useEffect(() => {
    async function initStudent() {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        router.replace("/login?role=student");
        return;
      }
      setUser(user);

      const { data } = await supabase
        .from("student_projects")
        .select("*")
        .eq("status", "approved")
        .order("created_at", { ascending: false });
      if (data) setProjects(data);
    }

    initStudent();
  }, [router]);

  async function handleProjectSubmit(e) {
    e.preventDefault();
    if (!user) return;

    const { error } = await supabase.from("student_projects").insert({
      title: newTitle.trim(),
      author_email: user.email,
      description: newDesc.trim(),
      project_url: newUrl.trim() || "#",
      status: "pending",
    });

    if (error) {
      alert("Submission failed: " + error.message);
      return;
    }

    setShowSubmitModal(false);
    setNewTitle("");
    setNewUrl("");
    setNewDesc("");
    setSubmittedNotice(true);
    setTimeout(() => setSubmittedNotice(false), 5000);
  }

  async function handleSignOut() {
    await supabase.auth.signOut();
    router.push("/");
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-slate-950 text-indigo-300 flex items-center justify-center font-semibold">
        Loading your Student Workspace...
      </div>
    );
  }

  const displayName = user.user_metadata?.full_name || user.email.split("@")[0];

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <header className="border-b border-slate-800 bg-slate-900/80 backdrop-blur sticky top-0 z-20">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <CampusLogo size="sm" />
            <span className="hidden sm:inline-block text-xs font-bold bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 px-2.5 py-1 rounded-full">
              Student Portal
            </span>
          </div>

          <div className="flex items-center gap-4">
            <button
              onClick={() => setShowSubmitModal(true)}
              className="bg-indigo-600 hover:bg-indigo-500 text-white text-xs sm:text-sm font-bold px-4 py-2 rounded-xl transition"
            >
              {"+ Submit Project"}
            </button>
            <button
              onClick={handleSignOut}
              className="text-xs font-semibold text-slate-400 hover:text-white"
            >
              Sign Out
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-6 py-8 space-y-8">
        {submittedNotice && (
          <div className="bg-emerald-500/15 border border-emerald-500/40 text-emerald-300 px-4 py-3 rounded-xl text-sm font-medium">
            ✓ Project sent to Admin queue! Once approved, it will appear live in the Student Project Hub.
          </div>
        )}

        <div className="bg-linear-to-r from-indigo-600/20 via-purple-600/10 to-cyan-600/20 border border-indigo-500/30 rounded-3xl p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white">
              Welcome back, {displayName} 👋
            </h1>
            <p className="text-sm text-slate-300 mt-1">
              Signed in as {user.email} • All campus utilities and peer projects in one place.
            </p>
          </div>
          <div className="flex gap-2 bg-slate-950/70 p-1.5 rounded-xl border border-slate-800 self-start">
            <button
              onClick={() => setActiveTab("tools")}
              className={`px-4 py-2 rounded-lg text-xs font-bold transition ${
                activeTab === "tools"
                  ? "bg-indigo-600 text-white"
                  : "text-slate-400 hover:text-white"
              }`}
            >
              Campus Tools
            </button>
            <button
              onClick={() => setActiveTab("projects")}
              className={`px-4 py-2 rounded-lg text-xs font-bold transition ${
                activeTab === "projects"
                  ? "bg-indigo-600 text-white"
                  : "text-slate-400 hover:text-white"
              }`}
            >
              Student Projects ({projects.length})
            </button>
            <button
              onClick={() => setActiveTab("notices")}
              className={`px-4 py-2 rounded-lg text-xs font-bold transition ${
                activeTab === "notices"
                  ? "bg-indigo-600 text-white"
                  : "text-slate-400 hover:text-white"
              }`}
            >
              Notices
            </button>
          </div>
        </div>

        {activeTab === "tools" && (
          <div className="grid md:grid-cols-2 gap-6">
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-bold text-white">
                  📊 Live Attendance Calculator
                </h2>
                <span
                  className={`text-xs font-bold px-2.5 py-1 rounded-full ${
                    attendancePct >= 75
                      ? "bg-emerald-500/20 text-emerald-300"
                      : "bg-rose-500/20 text-rose-300"
                  }`}
                >
                  {attendancePct}% {attendancePct >= 75 ? "Safe" : "Low"}
                </span>
              </div>
              <p className="text-xs text-slate-400">
                Track your lecture attendance directly inside Campus++.
              </p>
              <div className="grid grid-cols-2 gap-4 pt-2">
                <div>
                  <label className="block text-xs text-slate-400 mb-1">
                    Lectures Attended
                  </label>
                  <input
                    type="number"
                    value={attendedClasses}
                    onChange={(e) => setAttendedClasses(Number(e.target.value))}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-400 mb-1">
                    Total Lectures Held
                  </label>
                  <input
                    type="number"
                    value={totalClasses}
                    onChange={(e) => setTotalClasses(Number(e.target.value))}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white"
                  />
                </div>
              </div>
            </div>

            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4">
              <h2 className="text-lg font-bold text-white">🧰 Unified Campus Utilities</h2>
              <div className="grid grid-cols-2 gap-3 text-sm">
                <div className="bg-slate-950 border border-slate-800 p-4 rounded-xl">
                  <p className="font-bold text-indigo-400">SGPA Estimator</p>
                  <p className="text-xs text-slate-400 mt-1">Calculate semester credits & grades</p>
                </div>
                <div className="bg-slate-950 border border-slate-800 p-4 rounded-xl">
                  <p className="font-bold text-cyan-400">Exam Timetable</p>
                  <p className="text-xs text-slate-400 mt-1">CA1, CA2 & End-Sem dates</p>
                </div>
                <div className="bg-slate-950 border border-slate-800 p-4 rounded-xl">
                  <p className="font-bold text-purple-400">Syllabus & PYQs</p>
                  <p className="text-xs text-slate-400 mt-1">Unit-wise notes & past papers</p>
                </div>
                <div className="bg-slate-950 border border-slate-800 p-4 rounded-xl">
                  <p className="font-bold text-emerald-400">Lab Submissions</p>
                  <p className="text-xs text-slate-400 mt-1">Track practical deadlines</p>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === "projects" && (
          <div className="space-y-4">
            <h2 className="text-xl font-bold text-white">
              Verified Student Mini-Projects
            </h2>
            {projects.length === 0 ? (
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-8 text-center text-sm text-slate-400">
                No approved student projects published yet. Click {"+ Submit Project"} above to submit the first one!
              </div>
            ) : (
              <div className="grid md:grid-cols-3 gap-6">
                {projects.map((proj) => (
                  <div
                    key={proj.id}
                    className="bg-slate-900 border border-slate-800 rounded-2xl p-6 flex flex-col justify-between space-y-4"
                  >
                    <div className="space-y-2">
                      <span className="inline-block text-xs font-semibold bg-cyan-500/15 text-cyan-300 px-2.5 py-0.5 rounded-full">
                        {proj.category}
                      </span>
                      <h3 className="text-lg font-bold text-white">{proj.title}</h3>
                      <p className="text-xs text-slate-400">{proj.description}</p>
                    </div>
                    <div className="pt-3 border-t border-slate-800 flex items-center justify-between">
                      <span className="text-xs text-slate-500">{proj.author_email}</span>
                      <a
                        href={proj.project_url}
                        target="_blank"
                        rel="noreferrer"
                        className="text-xs font-bold text-indigo-400 hover:text-indigo-300"
                      >
                        Launch →
                      </a>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === "notices" && (
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4">
            <h2 className="text-xl font-bold text-white">Official Campus Notices</h2>
            <p className="text-sm text-slate-400">
              All official announcements posted by authorized Admins appear here.
            </p>
          </div>
        )}
      </main>

      {showSubmitModal && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <form
            onSubmit={handleProjectSubmit}
            className="bg-slate-900 border border-slate-700 rounded-2xl p-6 max-w-md w-full space-y-4"
          >
            <h2 className="text-xl font-bold text-white">Submit a Student Project</h2>
            <p className="text-xs text-slate-400">
              Your project will be sent to the Campus++ Admin queue for approval.
            </p>
            <div>
              <label className="block text-xs text-slate-300 mb-1">Project Name</label>
              <input
                type="text"
                required
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                placeholder="e.g., Binary & Hex Converter"
                className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white"
              />
            </div>
            <div>
              <label className="block text-xs text-slate-300 mb-1">Live App / GitHub URL</label>
              <input
                type="url"
                value={newUrl}
                onChange={(e) => setNewUrl(e.target.value)}
                placeholder="https://..."
                className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white"
              />
            </div>
            <div>
              <label className="block text-xs text-slate-300 mb-1">Description</label>
              <textarea
                rows={3}
                required
                value={newDesc}
                onChange={(e) => setNewDesc(e.target.value)}
                placeholder="Briefly describe how students use this tool..."
                className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white"
              />
            </div>
            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setShowSubmitModal(false)}
                className="px-4 py-2 text-xs font-bold text-slate-400 hover:text-white"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold px-5 py-2.5 rounded-xl"
              >
                Send for Admin Approval
              </button>
            </div>
          </form>
        </div>
      )}

      <AiAssistant />
    </div>
  );
}
