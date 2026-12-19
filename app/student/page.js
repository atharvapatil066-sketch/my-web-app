"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import CampusLogo from "@/components/CampusLogo";
import AiAssistant from "@/components/AiAssistant";
import { supabase } from "@/lib/supabase";

const INITIAL_SUBJECTS = [
  { id: 1, name: "Operating Systems", credits: 4, grade: 9 },
  { id: 2, name: "Computer Organization & Architecture", credits: 3, grade: 8 },
  { id: 3, name: "Building Construction (MDM)", credits: 2, grade: 9 },
  { id: 4, name: "Database Management Systems", credits: 3, grade: 8 },
];

const EXAM_SCHEDULE = [
  { code: "IT-301", subject: "Operating Systems", type: "End-Sem", date: "Dec 22, 2026", time: "10:00 AM - 01:00 PM", room: "Hall A-201" },
  { code: "IT-302", subject: "Computer Org. & Architecture", type: "End-Sem", date: "Dec 24, 2026", time: "10:00 AM - 01:00 PM", room: "Hall A-204" },
  { code: "MDM-201", subject: "Building Construction", type: "End-Sem", date: "Dec 27, 2026", time: "02:00 PM - 04:00 PM", room: "Hall C-102" },
  { code: "IT-303", subject: "DBMS Practical", type: "Practical", date: "Dec 29, 2026", time: "09:30 AM - 12:30 PM", room: "IT Lab 3" },
];

const INITIAL_LABS = [
  { id: 1, title: "OS Lab 5: CPU Scheduling Algorithms", due: "Dec 20", done: true },
  { id: 2, title: "COA Lab 4: 8086 Assembly Programs", due: "Dec 21", done: false },
  { id: 3, title: "DBMS Mini-Project Report", due: "Dec 23", done: false },
  { id: 4, title: "MDM Site Survey Sketch", due: "Dec 26", done: true },
];

export default function StudentDashboard() {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [activeTab, setActiveTab] = useState("tools");

  // Attendance state
  const [attendedClasses, setAttendedClasses] = useState(34);
  const [totalClasses, setTotalClasses] = useState(40);

  // SGPA state
  const [subjects, setSubjects] = useState(INITIAL_SUBJECTS);
  const [newSubName, setNewSubName] = useState("");
  const [newSubCredits, setNewSubCredits] = useState(3);
  const [newSubGrade, setNewSubGrade] = useState(9);

  // Labs & File Upload state
  const [labs, setLabs] = useState(INITIAL_LABS);
  const [uploadingLabId, setUploadingLabId] = useState(null);
  const [uploadStatus, setUploadStatus] = useState("");

  // Live DB Resources (Uploaded by Admins)
  const [resources, setResources] = useState([]);

  // Projects state
  const [projects, setProjects] = useState([]);
  const [projectFilter, setProjectFilter] = useState("All");
  const [showSubmitModal, setShowSubmitModal] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newCategory, setNewCategory] = useState("Tools");
  const [newUrl, setNewUrl] = useState("");
  const [newDesc, setNewDesc] = useState("");
  const [submittedNotice, setSubmittedNotice] = useState(false);

  // Announcements state
  const [announcements, setAnnouncements] = useState([]);

  // Calculations
  const attendancePct =
    totalClasses > 0 ? Number(((attendedClasses / totalClasses) * 100).toFixed(1)) : 0;

  const attendanceAdvice = (() => {
    if (totalClasses <= 0) return "Enter your lecture counts above.";
    if (attendancePct >= 75) {
      const canMiss = Math.floor((attendedClasses - 0.75 * totalClasses) / 0.75);
      return canMiss > 0
        ? `You can safely miss ${canMiss} upcoming lecture${canMiss > 1 ? "s" : ""} and stay above 75%.`
        : "Right on the edge—attend the next lecture to stay safe.";
    }
    const mustAttend = Math.ceil((0.75 * totalClasses - attendedClasses) / 0.25);
    return `Attend the next ${mustAttend} lecture${mustAttend > 1 ? "s" : ""} continuously to reach 75%.`;
  })();

  const totalCredits = subjects.reduce((sum, s) => sum + Number(s.credits), 0);
  const weightedPoints = subjects.reduce(
    (sum, s) => sum + Number(s.credits) * Number(s.grade),
    0
  );
  const sgpa = totalCredits > 0 ? (weightedPoints / totalCredits).toFixed(2) : "0.00";

  const completedLabs = labs.filter((l) => l.done).length;
  const pendingLabsCount = labs.length - completedLabs;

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

      const [projRes, noticeRes, resData] = await Promise.all([
        supabase
          .from("student_projects")
          .select("*")
          .eq("status", "approved")
          .order("created_at", { ascending: false }),
        supabase
          .from("announcements")
          .select("*")
          .order("created_at", { ascending: false }),
        supabase
          .from("syllabus_resources")
          .select("*")
          .order("created_at", { ascending: false }),
      ]);

      if (projRes.data) setProjects(projRes.data);
      if (noticeRes.data) setAnnouncements(noticeRes.data);
      if (resData.data) setResources(resData.data);
    }

    initStudent();
  }, [router]);

  function handleAddSubject(e) {
    e.preventDefault();
    if (!newSubName.trim()) return;
    setSubjects((prev) => [
      ...prev,
      {
        id: Date.now(),
        name: newSubName.trim(),
        credits: Number(newSubCredits),
        grade: Number(newSubGrade),
      },
    ]);
    setNewSubName("");
  }

  function handleRemoveSubject(id) {
    setSubjects((prev) => prev.filter((s) => s.id !== id));
  }

  function toggleLab(id) {
    setLabs((prev) =>
      prev.map((l) => (l.id === id ? { ...l, done: !l.done } : l))
    );
  }

  async function handleLabFileUpload(e, lab) {
    const file = e.target.files?.[0];
    if (!file || !user) return;

    setUploadingLabId(lab.id);
    setUploadStatus("");

    try {
      const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_");
      const filePath = `${user.email.toLowerCase()}/${Date.now()}-${safeName}`;

      const { error: uploadError } = await supabase.storage
        .from("lab-submissions")
        .upload(filePath, file);

      if (uploadError) {
        setUploadStatus(`Upload failed: ${uploadError.message}`);
        return;
      }

      setLabs((prev) =>
        prev.map((l) => (l.id === lab.id ? { ...l, done: true, fileName: file.name } : l))
      );
      setUploadStatus(`✓ Uploaded "${file.name}" for ${lab.title}`);
      setTimeout(() => setUploadStatus(""), 5000);
    } catch (err) {
      setUploadStatus(`Error: ${err.message}`);
    } finally {
      setUploadingLabId(null);
      e.target.value = "";
    }
  }

  async function handleProjectSubmit(e) {
    e.preventDefault();
    if (!user) return;

    const { error } = await supabase.from("student_projects").insert({
      title: newTitle.trim(),
      category: newCategory,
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
      <div className="min-h-screen bg-[#FDFBF5] text-amber-800 flex items-center justify-center font-semibold">
        Loading your Student Workspace...
      </div>
    );
  }

  const displayName = user.user_metadata?.full_name || user.email.split("@")[0];
  const avatarUrl = user.user_metadata?.avatar_url;
  const filteredProjects =
    projectFilter === "All"
      ? projects
      : projects.filter((p) => (p.category || "Tools") === projectFilter);

  return (
    <div className="min-h-screen bg-[#FDFBF5] text-slate-900 pb-24">
      {/* Top Navbar */}
      <header className="border-b border-amber-200/80 bg-[#FFFDF8]/95 backdrop-blur-md sticky top-0 z-20">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <CampusLogo size="sm" />
            <span className="hidden sm:inline-block text-xs font-bold bg-amber-100 text-amber-900 border border-amber-300/70 px-2.5 py-1 rounded-full">
              Student Portal
            </span>
          </div>

          <div className="flex items-center gap-3 sm:gap-4">
            <button
              onClick={() => setShowSubmitModal(true)}
              className="bg-amber-500 hover:bg-amber-600 text-slate-950 text-xs sm:text-sm font-bold px-3.5 sm:px-4 py-2 rounded-xl shadow-sm transition"
            >
              + Submit Project
            </button>
            <button
              onClick={handleSignOut}
              className="text-xs font-semibold text-slate-600 hover:text-slate-900 transition"
            >
              Sign Out
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-8">
        {submittedNotice && (
          <div className="bg-emerald-50 border border-emerald-300 text-emerald-800 px-4 py-3 rounded-xl text-sm font-medium">
            ✓ Project sent to the Admin queue! Once approved, it will appear live in the Student Project Hub.
          </div>
        )}

        {/* Hero Welcome Banner */}
        <section className="bg-[#FFFDF8] border border-amber-200/90 rounded-3xl p-6 sm:p-8 shadow-sm">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="flex items-center gap-4">
              {avatarUrl ? (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img
                  src={avatarUrl}
                  alt={displayName}
                  className="w-14 h-14 rounded-2xl border-2 border-amber-300 object-cover shadow-sm"
                />
              ) : (
                <div className="w-14 h-14 rounded-2xl bg-amber-500 flex items-center justify-center text-xl font-extrabold text-slate-950 shadow-sm">
                  {displayName.charAt(0).toUpperCase()}
                </div>
              )}
              <div>
                <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
                  Welcome back, {displayName}
                </h1>
                <p className="text-xs sm:text-sm text-slate-600 mt-0.5">
                  {user.email} • All-in-One Student Workspace
                </p>
              </div>
            </div>

            {/* Quick Stat Pills */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="bg-amber-50/70 border border-amber-200 rounded-2xl px-4 py-3 text-center">
                <p className="text-[11px] text-slate-600">Attendance</p>
                <p className={`text-lg font-extrabold ${attendancePct >= 75 ? "text-emerald-700" : "text-rose-600"}`}>
                  {attendancePct}%
                </p>
              </div>
              <div className="bg-amber-50/70 border border-amber-200 rounded-2xl px-4 py-3 text-center">
                <p className="text-[11px] text-slate-600">Est. SGPA</p>
                <p className="text-lg font-extrabold text-amber-700">{sgpa}</p>
              </div>
              <div className="bg-amber-50/70 border border-amber-200 rounded-2xl px-4 py-3 text-center">
                <p className="text-[11px] text-slate-600">PDFs & Notes</p>
                <p className="text-lg font-extrabold text-slate-900">{resources.length}</p>
              </div>
              <div className="bg-amber-50/70 border border-amber-200 rounded-2xl px-4 py-3 text-center">
                <p className="text-[11px] text-slate-600">Notices</p>
                <p className="text-lg font-extrabold text-slate-900">{announcements.length}</p>
              </div>
            </div>
          </div>

          {/* Navigation Tabs */}
          <div className="flex flex-wrap gap-2 mt-6 pt-5 border-t border-amber-200/70">
            {[
              { id: "tools", label: "🧰 Campus Tools" },
              { id: "exams", label: `📚 Syllabus & PDFs (${resources.length})` },
              { id: "projects", label: `🚀 Student Projects (${projects.length})` },
              { id: "notices", label: `📢 Notices (${announcements.length})` },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition ${
                  activeTab === tab.id
                    ? "bg-slate-900 text-[#FDFBF5] shadow-sm"
                    : "bg-amber-50 text-slate-700 hover:bg-amber-100 border border-amber-200"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </section>

        {/* TAB 1: CAMPUS TOOLS */}
        {activeTab === "tools" && (
          <div className="grid lg:grid-cols-2 gap-6">
            {/* Smart Attendance Calculator */}
            <div className="bg-[#FFFDF8] border border-amber-200 rounded-2xl p-6 space-y-5 shadow-sm">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-lg font-bold text-slate-900">📊 Smart Attendance Tracker</h2>
                  <p className="text-xs text-slate-600">Calculates your exact 75% buffer</p>
                </div>
                <span
                  className={`text-xs font-extrabold px-3 py-1 rounded-full ${
                    attendancePct >= 75
                      ? "bg-emerald-100 text-emerald-800 border border-emerald-200"
                      : "bg-rose-100 text-rose-700 border border-rose-200"
                  }`}
                >
                  {attendancePct}% {attendancePct >= 75 ? "Safe" : "Low"}
                </span>
              </div>

              <div className="w-full bg-amber-100 rounded-full h-3 overflow-hidden border border-amber-200">
                <div
                  className={`h-full transition-all duration-300 ${
                    attendancePct >= 75 ? "bg-emerald-500" : "bg-rose-500"
                  }`}
                  style={{ width: `${Math.min(100, attendancePct)}%` }}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Lectures Attended</label>
                  <input
                    type="number"
                    min="0"
                    value={attendedClasses}
                    onChange={(e) => setAttendedClasses(Number(e.target.value))}
                    className="w-full bg-white border border-amber-200 rounded-xl px-3.5 py-2.5 text-sm font-semibold text-slate-900 focus:outline-none focus:border-amber-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Total Lectures Held</label>
                  <input
                    type="number"
                    min="0"
                    value={totalClasses}
                    onChange={(e) => setTotalClasses(Number(e.target.value))}
                    className="w-full bg-white border border-amber-200 rounded-xl px-3.5 py-2.5 text-sm font-semibold text-slate-900 focus:outline-none focus:border-amber-500"
                  />
                </div>
              </div>

              <div className="bg-amber-50 border border-amber-200 rounded-xl p-3.5 text-xs text-slate-800">
                <span className="font-bold text-amber-800">Insight: </span>
                {attendanceAdvice}
              </div>
            </div>

            {/* Interactive Lab Submissions Checklist + Real File Upload */}
            <div className="bg-[#FFFDF8] border border-amber-200 rounded-2xl p-6 space-y-5 shadow-sm">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-lg font-bold text-slate-900">✅ Lab Submissions Tracker</h2>
                  <p className="text-xs text-slate-600">Toggle completion or upload your PDF report</p>
                </div>
                <span className="text-xs font-bold bg-amber-100 text-amber-900 px-3 py-1 rounded-full">
                  {completedLabs}/{labs.length} Done
                </span>
              </div>

              <div className="w-full bg-amber-100 rounded-full h-2.5 overflow-hidden border border-amber-200">
                <div
                  className="h-full bg-amber-500 transition-all duration-300"
                  style={{ width: `${labs.length > 0 ? (completedLabs / labs.length) * 100 : 0}%` }}
                />
              </div>

              {uploadStatus && (
                <div className={`text-xs px-3 py-2 rounded-xl border ${uploadStatus.startsWith("✓") ? "bg-emerald-50 border-emerald-200 text-emerald-800" : "bg-rose-50 border-rose-200 text-rose-700"}`}>
                  {uploadStatus}
                </div>
              )}

              <div className="space-y-2.5">
                {labs.map((lab) => (
                  <div
                    key={lab.id}
                    className={`w-full flex items-center justify-between gap-2 p-3.5 rounded-xl border text-left transition ${
                      lab.done
                        ? "bg-emerald-50 border-emerald-200 text-slate-700"
                        : "bg-white border-amber-200 text-slate-900"
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => toggleLab(lab.id)}
                      className="flex items-center gap-3 text-left grow"
                    >
                      <span
                        className={`w-5 h-5 shrink-0 rounded-md flex items-center justify-center text-xs font-bold ${
                          lab.done ? "bg-emerald-500 text-white" : "border border-amber-400"
                        }`}
                      >
                        {lab.done ? "✓" : ""}
                      </span>
                      <div>
                        <span className={`block text-xs sm:text-sm font-semibold ${lab.done ? "line-through text-slate-500" : ""}`}>
                          {lab.title}
                        </span>
                        {lab.fileName && (
                          <span className="text-[10px] text-emerald-700 font-medium">📎 {lab.fileName}</span>
                        )}
                      </div>
                    </button>

                    <div className="flex items-center gap-2 shrink-0">
                      <span className="hidden sm:inline text-[11px] font-bold text-slate-500">Due {lab.due}</span>
                      <label className="cursor-pointer bg-slate-900 hover:bg-slate-800 text-[#FDFBF5] text-[10px] font-bold px-2.5 py-1.5 rounded-lg transition">
                        {uploadingLabId === lab.id ? "Uploading..." : "Upload PDF"}
                        <input
                          type="file"
                          accept=".pdf,.doc,.docx,.png,.jpg"
                          className="hidden"
                          disabled={uploadingLabId === lab.id}
                          onChange={(e) => handleLabFileUpload(e, lab)}
                        />
                      </label>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Interactive SGPA Estimator */}
            <div className="lg:col-span-2 bg-[#FFFDF8] border border-amber-200 rounded-2xl p-6 space-y-5 shadow-sm">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h2 className="text-lg font-bold text-slate-900">🎓 Interactive SGPA Estimator</h2>
                  <p className="text-xs text-slate-600">Add or remove subjects to estimate your semester GPA</p>
                </div>
                <div className="bg-amber-100 border border-amber-300 rounded-2xl px-5 py-2.5 text-center">
                  <span className="text-xs text-amber-900 font-semibold">Estimated SGPA: </span>
                  <span className="text-2xl font-extrabold text-slate-900">{sgpa}</span>
                </div>
              </div>

              <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
                {subjects.map((sub) => (
                  <div
                    key={sub.id}
                    className="bg-white border border-amber-200 rounded-xl p-3.5 flex flex-col justify-between gap-2"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-xs font-bold text-slate-900 leading-snug">{sub.name}</p>
                      <button
                        onClick={() => handleRemoveSubject(sub.id)}
                        className="text-xs text-slate-400 hover:text-rose-600"
                        title="Remove"
                      >
                        ✕
                      </button>
                    </div>
                    <div className="flex items-center justify-between text-[11px] text-slate-600 pt-1 border-t border-amber-100">
                      <span>{sub.credits} Credits</span>
                      <span className="font-bold text-amber-800">Grade Pt: {sub.grade}</span>
                    </div>
                  </div>
                ))}
              </div>

              <form onSubmit={handleAddSubject} className="grid sm:grid-cols-12 gap-3 pt-2">
                <input
                  type="text"
                  value={newSubName}
                  onChange={(e) => setNewSubName(e.target.value)}
                  placeholder="Subject name (e.g., Computer Networks)"
                  className="sm:col-span-6 bg-white border border-amber-200 rounded-xl px-3.5 py-2.5 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-amber-500"
                />
                <input
                  type="number"
                  min="1"
                  max="6"
                  value={newSubCredits}
                  onChange={(e) => setNewSubCredits(e.target.value)}
                  placeholder="Credits"
                  className="sm:col-span-2 bg-white border border-amber-200 rounded-xl px-3.5 py-2.5 text-xs text-slate-900"
                />
                <select
                  value={newSubGrade}
                  onChange={(e) => setNewSubGrade(e.target.value)}
                  className="sm:col-span-2 bg-white border border-amber-200 rounded-xl px-3 py-2.5 text-xs text-slate-900"
                >
                  <option value={10}>O (10)</option>
                  <option value={9}>A+ (9)</option>
                  <option value={8}>A (8)</option>
                  <option value={7}>B+ (7)</option>
                  <option value={6}>B (6)</option>
                  <option value={5}>C (5)</option>
                </select>
                <button
                  type="submit"
                  className="sm:col-span-2 bg-slate-900 hover:bg-slate-800 text-[#FDFBF5] text-xs font-bold py-2.5 rounded-xl transition"
                >
                  + Add
                </button>
              </form>
            </div>
          </div>
        )}

        {/* TAB 2: EXAMS, SYLLABUS & REAL UPLOADED PDFs */}
        {activeTab === "exams" && (
          <div className="space-y-6">
            <div className="bg-[#FFFDF8] border border-amber-200 rounded-2xl p-6 space-y-4 shadow-sm">
              <div>
                <h2 className="text-lg font-bold text-slate-900">📚 Uploaded Syllabus, Notes & PYQ PDFs</h2>
                <p className="text-xs text-slate-600 mt-0.5">
                  Files uploaded by Faculty/Admins appear here automatically for viewing & download.
                </p>
              </div>

              {resources.length === 0 ? (
                <div className="bg-amber-50/70 border border-amber-200 rounded-xl p-8 text-center text-sm text-slate-600">
                  No PDFs uploaded yet. Admins can upload PDFs from the Admin Command Center.
                </div>
              ) : (
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {resources.map((res) => (
                    <div
                      key={res.id}
                      className="bg-white border border-amber-200 rounded-2xl p-5 flex flex-col justify-between gap-4 shadow-sm"
                    >
                      <div className="space-y-1.5">
                        <span className="inline-block text-[10px] font-bold bg-amber-100 text-amber-900 px-2.5 py-0.5 rounded-full">
                          {res.resource_type || "PDF"}
                        </span>
                        <h3 className="text-sm font-bold text-slate-900">{res.title}</h3>
                        <p className="text-xs text-slate-500">
                          {new Date(res.created_at).toLocaleDateString()}
                        </p>
                      </div>
                      <a
                        href={res.file_url}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center justify-center bg-amber-500 hover:bg-amber-600 text-slate-950 text-xs font-bold px-4 py-2 rounded-xl transition"
                      >
                        View / Download PDF →
                      </a>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="bg-[#FFFDF8] border border-amber-200 rounded-2xl p-6 space-y-4 shadow-sm">
              <h2 className="text-lg font-bold text-slate-900">📅 Exam Timetable (CA & End-Sem)</h2>
              <div className="grid md:grid-cols-2 gap-4">
                {EXAM_SCHEDULE.map((exam) => (
                  <div
                    key={exam.code}
                    className="bg-white border border-amber-200 rounded-2xl p-4 flex items-center justify-between gap-4"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] font-bold bg-amber-100 text-amber-900 px-2 py-0.5 rounded-full">
                          {exam.type}
                        </span>
                        <span className="text-[11px] text-slate-500">{exam.code}</span>
                      </div>
                      <h3 className="text-sm font-bold text-slate-900">{exam.subject}</h3>
                      <p className="text-xs text-slate-600">{exam.time} • {exam.room}</p>
                    </div>
                    <div className="text-right shrink-0">
                      <p className="text-xs font-extrabold text-amber-800">{exam.date}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: STUDENT PROJECTS */}
        {activeTab === "projects" && (
          <div className="space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <h2 className="text-xl font-bold text-slate-900">🚀 Verified Student Mini-Projects</h2>
              <div className="flex flex-wrap gap-2">
                {["All", "Tools", "Notes", "Code"].map((cat) => (
                  <button
                    key={cat}
                    onClick={() => setProjectFilter(cat)}
                    className={`text-xs font-bold px-3.5 py-1.5 rounded-full transition ${
                      projectFilter === cat
                        ? "bg-slate-900 text-[#FDFBF5]"
                        : "bg-white border border-amber-200 text-slate-700 hover:bg-amber-50"
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            {filteredProjects.length === 0 ? (
              <div className="bg-[#FFFDF8] border border-amber-200 rounded-2xl p-10 text-center space-y-3">
                <p className="text-sm text-slate-600">
                  No approved projects in this category yet.
                </p>
                <button
                  onClick={() => setShowSubmitModal(true)}
                  className="bg-amber-500 hover:bg-amber-600 text-slate-950 text-xs font-bold px-4 py-2 rounded-xl"
                >
                  + Submit the First One
                </button>
              </div>
            ) : (
              <div className="grid md:grid-cols-3 gap-6">
                {filteredProjects.map((proj) => (
                  <div
                    key={proj.id}
                    className="bg-[#FFFDF8] border border-amber-200 rounded-2xl p-6 flex flex-col justify-between space-y-4 shadow-sm"
                  >
                    <div className="space-y-2">
                      <span className="inline-block text-xs font-semibold bg-amber-100 text-amber-900 px-2.5 py-0.5 rounded-full">
                        {proj.category || "Tools"}
                      </span>
                      <h3 className="text-lg font-bold text-slate-900">{proj.title}</h3>
                      <p className="text-xs text-slate-600 leading-relaxed">{proj.description}</p>
                    </div>
                    <div className="pt-3 border-t border-amber-100 flex items-center justify-between">
                      <span className="text-xs text-slate-500 truncate max-w-40">{proj.author_email}</span>
                      <a
                        href={proj.project_url}
                        target="_blank"
                        rel="noreferrer"
                        className="text-xs font-bold text-amber-700 hover:text-amber-900"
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

        {/* TAB 4: OFFICIAL NOTICES */}
        {activeTab === "notices" && (
          <div className="bg-[#FFFDF8] border border-amber-200 rounded-2xl p-6 space-y-5 shadow-sm">
            <div>
              <h2 className="text-xl font-bold text-slate-900">📢 Official Campus Notices</h2>
              <p className="text-xs text-slate-600 mt-1">
                Live announcements published by authorized Campus++ Admins.
              </p>
            </div>

            {announcements.length === 0 ? (
              <div className="bg-amber-50/70 border border-amber-200 rounded-xl p-8 text-center text-sm text-slate-600">
                No official notices posted yet. Admins can publish announcements from the Admin Command Center.
              </div>
            ) : (
              <div className="space-y-3">
                {announcements.map((item) => (
                  <div
                    key={item.id}
                    className="bg-white border border-amber-200 rounded-2xl p-5 space-y-1.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="text-sm font-bold text-slate-900">{item.title}</h3>
                      <span className="text-[11px] text-amber-800 font-semibold">
                        {new Date(item.created_at).toLocaleDateString()}
                      </span>
                    </div>
                    <p className="text-xs text-slate-700 leading-relaxed whitespace-pre-wrap">
                      {item.message}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </main>

      {/* Project Submission Modal */}
      {showSubmitModal && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <form
            onSubmit={handleProjectSubmit}
            className="bg-[#FFFDF8] border border-amber-200 rounded-2xl p-6 max-w-md w-full space-y-4 shadow-xl"
          >
            <h2 className="text-xl font-bold text-slate-900">Submit a Student Project</h2>
            <p className="text-xs text-slate-600">
              Your project will be reviewed by an Admin before appearing live.
            </p>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Project Name</label>
              <input
                type="text"
                required
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                placeholder="e.g., Binary & Hex Converter"
                className="w-full bg-white border border-amber-200 rounded-xl px-3.5 py-2.5 text-sm text-slate-900"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Category</label>
              <select
                value={newCategory}
                onChange={(e) => setNewCategory(e.target.value)}
                className="w-full bg-white border border-amber-200 rounded-xl px-3.5 py-2.5 text-sm text-slate-900"
              >
                <option value="Tools">Tools</option>
                <option value="Notes">Notes</option>
                <option value="Code">Code</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Live App / GitHub URL</label>
              <input
                type="url"
                value={newUrl}
                onChange={(e) => setNewUrl(e.target.value)}
                placeholder="https://..."
                className="w-full bg-white border border-amber-200 rounded-xl px-3.5 py-2.5 text-sm text-slate-900"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Description</label>
              <textarea
                rows={3}
                required
                value={newDesc}
                onChange={(e) => setNewDesc(e.target.value)}
                placeholder="Briefly describe how students use this tool..."
                className="w-full bg-white border border-amber-200 rounded-xl px-3.5 py-2.5 text-sm text-slate-900"
              />
            </div>
            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setShowSubmitModal(false)}
                className="px-4 py-2 text-xs font-bold text-slate-600 hover:text-slate-900"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="bg-amber-500 hover:bg-amber-600 text-slate-950 text-xs font-bold px-5 py-2.5 rounded-xl"
              >
                Send for Approval
              </button>
            </div>
          </form>
        </div>
      )}

      <AiAssistant />
    </div>
  );
}
