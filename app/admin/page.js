"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import CampusLogo from "@/components/CampusLogo";
import { supabase } from "@/lib/supabase";

export default function AdminDashboard() {
  const router = useRouter();
  const [user, setUser] = useState(null);

  // Resource Upload (PDFs / Notes / Syllabus)
  const [resTitle, setResTitle] = useState("");
  const [resType, setResType] = useState("Syllabus");
  const [resFile, setResFile] = useState(null);
  const [uploadingRes, setUploadingRes] = useState(false);
  const [resStatus, setResStatus] = useState("");
  const [resources, setResources] = useState([]);

  // Notices
  const [noticeTitle, setNoticeTitle] = useState("");
  const [noticeMessage, setNoticeMessage] = useState("");
  const [announcements, setAnnouncements] = useState([]);

  // Projects
  const [projects, setProjects] = useState([]);

  // Audit Logs
  const [auditLogs, setAuditLogs] = useState([]);

  async function loadAdminData() {
    const [resRes, noticeRes, projRes, logRes] = await Promise.all([
      supabase.from("syllabus_resources").select("*").order("created_at", { ascending: false }),
      supabase.from("announcements").select("*").order("created_at", { ascending: false }),
      supabase.from("student_projects").select("*").order("created_at", { ascending: false }),
      supabase.from("audit_logs").select("*").order("created_at", { ascending: false }).limit(10),
    ]);

    if (resRes.data) setResources(resRes.data);
    if (noticeRes.data) setAnnouncements(noticeRes.data);
    if (projRes.data) setProjects(projRes.data);
    if (logRes.data) setAuditLogs(logRes.data);
  }

  useEffect(() => {
    async function initAdmin() {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        router.replace("/login?role=admin");
        return;
      }

      const { data: allowRow } = await supabase
        .from("admin_allowlist")
        .select("email, role")
        .eq("email", user.email.toLowerCase())
        .maybeSingle();

      if (!allowRow) {
        router.replace("/login?role=admin&error=unauthorized_admin");
        return;
      }

      setUser(user);
      await loadAdminData();
    }

    initAdmin();
  }, [router]);

  async function handleUploadResource(e) {
    e.preventDefault();
    if (!resFile || !resTitle.trim()) return;

    setUploadingRes(true);
    setResStatus("");

    try {
      const safeName = resFile.name.replace(/[^a-zA-Z0-9._-]/g, "_");
      const filePath = `${resType.toLowerCase()}/${Date.now()}-${safeName}`;

      const { error: uploadError } = await supabase.storage
        .from("campus-resources")
        .upload(filePath, resFile);

      if (uploadError) {
        setResStatus(`Upload failed: ${uploadError.message}`);
        return;
      }

      const { data: urlData } = supabase.storage
        .from("campus-resources")
        .getPublicUrl(filePath);

      const { error: dbError } = await supabase.from("syllabus_resources").insert({
        title: resTitle.trim(),
        resource_type: resType,
        file_url: urlData.publicUrl,
      });

      if (dbError) {
        setResStatus(`Saved file, but DB insert failed: ${dbError.message}`);
        return;
      }

      setResTitle("");
      setResFile(null);
      setResStatus("✓ PDF uploaded! Students can now view it in the Syllabus & PDFs tab.");
      await loadAdminData();
    } catch (err) {
      setResStatus(`Error: ${err.message}`);
    } finally {
      setUploadingRes(false);
    }
  }

  async function handlePostNotice(e) {
    e.preventDefault();
    if (!noticeTitle.trim() || !noticeMessage.trim()) return;

    const { error } = await supabase.from("announcements").insert({
      title: noticeTitle.trim(),
      message: noticeMessage.trim(),
    });

    if (error) {
      alert("Failed to post notice: " + error.message);
      return;
    }

    setNoticeTitle("");
    setNoticeMessage("");
    await loadAdminData();
  }

  async function handleProjectStatus(id, status) {
    await supabase.from("student_projects").update({ status }).eq("id", id);
    await loadAdminData();
  }

  async function handleSignOut() {
    await supabase.auth.signOut();
    router.push("/");
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-[#FDFBF5] text-amber-800 flex items-center justify-center font-semibold">
        Verifying Admin Access...
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FDFBF5] text-slate-900 pb-20">
      {/* Header */}
      <header className="border-b border-amber-200/80 bg-[#FFFDF8]/95 backdrop-blur-md sticky top-0 z-20">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <CampusLogo size="sm" />
            <span className="text-xs font-bold bg-amber-100 text-amber-900 border border-amber-300 px-2.5 py-1 rounded-full">
              Admin Command Center
            </span>
          </div>
          <div className="flex items-center gap-4">
            <span className="hidden sm:inline text-xs text-slate-600">{user.email}</span>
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
        {/* Upload Syllabus / Notes / PYQ PDFs */}
        <section className="bg-[#FFFDF8] border border-amber-200 rounded-2xl p-6 space-y-5 shadow-sm">
          <div>
            <h2 className="text-lg font-bold text-slate-900">📄 Upload Syllabus, Notes & PYQ PDFs</h2>
            <p className="text-xs text-slate-600 mt-1">
              Files uploaded here go directly into your public Supabase bucket (<span className="font-mono text-amber-800">campus-resources</span>) and show up live for students.
            </p>
          </div>

          {resStatus && (
            <div className={`text-xs px-3.5 py-2.5 rounded-xl border font-medium ${resStatus.startsWith("✓") ? "bg-emerald-50 border-emerald-200 text-emerald-800" : "bg-rose-50 border-rose-200 text-rose-700"}`}>
              {resStatus}
            </div>
          )}

          <form onSubmit={handleUploadResource} className="grid sm:grid-cols-12 gap-3">
            <input
              type="text"
              required
              value={resTitle}
              onChange={(e) => setResTitle(e.target.value)}
              placeholder="e.g., OS Unit 1 Notes PDF"
              className="sm:col-span-5 bg-white border border-amber-200 rounded-xl px-3.5 py-2.5 text-sm text-slate-900"
            />
            <select
              value={resType}
              onChange={(e) => setResType(e.target.value)}
              className="sm:col-span-2 bg-white border border-amber-200 rounded-xl px-3 py-2.5 text-sm text-slate-900"
            >
              <option value="Syllabus">Syllabus</option>
              <option value="Notes">Notes</option>
              <option value="PYQ">PYQ</option>
            </select>
            <input
              type="file"
              required
              accept=".pdf,.doc,.docx,.ppt,.pptx"
              onChange={(e) => setResFile(e.target.files?.[0] || null)}
              className="sm:col-span-3 bg-white border border-amber-200 rounded-xl px-2.5 py-2 text-xs text-slate-700"
            />
            <button
              type="submit"
              disabled={uploadingRes}
              className="sm:col-span-2 bg-amber-500 hover:bg-amber-600 disabled:opacity-60 text-slate-950 text-xs font-bold py-2.5 rounded-xl transition"
            >
              {uploadingRes ? "Uploading..." : "Upload PDF"}
            </button>
          </form>

          {resources.length > 0 && (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3 pt-2">
              {resources.map((res) => (
                <div
                  key={res.id}
                  className="bg-white border border-amber-200 rounded-xl p-3.5 flex items-center justify-between gap-2"
                >
                  <div className="truncate">
                    <p className="text-xs font-bold text-slate-900 truncate">{res.title}</p>
                    <p className="text-[10px] text-amber-800 font-semibold">{res.resource_type}</p>
                  </div>
                  <a
                    href={res.file_url}
                    target="_blank"
                    rel="noreferrer"
                    className="shrink-0 text-[11px] font-bold text-slate-900 bg-amber-100 hover:bg-amber-200 px-2.5 py-1 rounded-lg"
                  >
                    View
                  </a>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Publish Official Notice */}
        <section className="bg-[#FFFDF8] border border-amber-200 rounded-2xl p-6 space-y-4 shadow-sm">
          <h2 className="text-lg font-bold text-slate-900">📢 Publish Official Notice</h2>
          <form onSubmit={handlePostNotice} className="space-y-3">
            <input
              type="text"
              required
              value={noticeTitle}
              onChange={(e) => setNoticeTitle(e.target.value)}
              placeholder="Notice title"
              className="w-full bg-white border border-amber-200 rounded-xl px-3.5 py-2.5 text-sm text-slate-900"
            />
            <textarea
              rows={3}
              required
              value={noticeMessage}
              onChange={(e) => setNoticeMessage(e.target.value)}
              placeholder="Write the official announcement..."
              className="w-full bg-white border border-amber-200 rounded-xl px-3.5 py-2.5 text-sm text-slate-900"
            />
            <button
              type="submit"
              className="bg-slate-900 hover:bg-slate-800 text-[#FDFBF5] text-xs font-bold px-5 py-2.5 rounded-xl transition"
            >
              Post Notice
            </button>
          </form>

          {announcements.length > 0 && (
            <div className="space-y-2 pt-2">
              {announcements.map((a) => (
                <div key={a.id} className="bg-white border border-amber-200 rounded-xl p-3.5">
                  <p className="text-xs font-bold text-slate-900">{a.title}</p>
                  <p className="text-xs text-slate-600 mt-0.5">{a.message}</p>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Student Project Queue */}
        <section className="bg-[#FFFDF8] border border-amber-200 rounded-2xl p-6 space-y-4 shadow-sm">
          <h2 className="text-lg font-bold text-slate-900">🚀 Student Projects Queue</h2>
          {projects.length === 0 ? (
            <p className="text-sm text-slate-600">No student projects submitted yet.</p>
          ) : (
            <div className="space-y-3">
              {projects.map((p) => (
                <div
                  key={p.id}
                  className="bg-white border border-amber-200 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div>
                    <p className="text-sm font-bold text-slate-900">{p.title}</p>
                    <p className="text-xs text-slate-600">{p.author_email} • Status: {p.status}</p>
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => handleProjectStatus(p.id, "approved")}
                      className="bg-emerald-500 hover:bg-emerald-600 text-white text-xs font-bold px-3 py-1.5 rounded-lg"
                    >
                      Approve
                    </button>
                    <button
                      onClick={() => handleProjectStatus(p.id, "rejected")}
                      className="bg-rose-100 hover:bg-rose-200 text-rose-800 text-xs font-bold px-3 py-1.5 rounded-lg"
                    >
                      Reject
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Security Audit Logs */}
        <section className="bg-[#FFFDF8] border border-amber-200 rounded-2xl p-6 space-y-4 shadow-sm">
          <h2 className="text-lg font-bold text-slate-900">🛡️ Security Audit Logs</h2>
          {auditLogs.length === 0 ? (
            <p className="text-sm text-slate-600">No audit events recorded yet.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-amber-200 text-slate-600">
                    <th className="py-2 pr-4">Time</th>
                    <th className="py-2 pr-4">Actor</th>
                    <th className="py-2 pr-4">Action</th>
                    <th className="py-2 pr-4">Table</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-amber-100">
                  {auditLogs.map((log) => (
                    <tr key={log.id}>
                      <td className="py-2.5 pr-4 text-slate-600 whitespace-nowrap">
                        {new Date(log.created_at).toLocaleString()}
                      </td>
                      <td className="py-2.5 pr-4 text-slate-900 font-medium">{log.actor_email}</td>
                      <td className="py-2.5 pr-4 font-bold text-amber-800">{log.action}</td>
                      <td className="py-2.5 pr-4 font-mono text-slate-700">{log.table_name}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
