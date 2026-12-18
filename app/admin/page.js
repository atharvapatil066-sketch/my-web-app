"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import CampusLogo from "@/components/CampusLogo";
import { supabase } from "@/lib/supabase";

export default function AdminDashboard() {
  const router = useRouter();
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [currentUser, setCurrentUser] = useState(null);
  const [authorizedAdmins, setAuthorizedAdmins] = useState([]);
  const [newAdminEmail, setNewAdminEmail] = useState("");
  const [pendingProjects, setPendingProjects] = useState([]);
  const [approvedProjects, setApprovedProjects] = useState([]);
  const [announcements, setAnnouncements] = useState([]);
  const [noticeTitle, setNoticeTitle] = useState("");
  const [noticeMessage, setNoticeMessage] = useState("");

  useEffect(() => {
    let isMounted = true;

    async function checkSessionAndAdmin(session) {
      if (!session?.user) {
        setTimeout(async () => {
          const { data } = await supabase.auth.getSession();
          if (!data.session?.user && isMounted) {
            router.replace("/login?role=admin");
          }
        }, 1200);
        return;
      }

      const userEmail = session.user.email?.toLowerCase().trim();

      const { data: adminRecord, error } = await supabase
        .from("admin_allowlist")
        .select("*")
        .ilike("email", userEmail)
        .maybeSingle();

      if (error || !adminRecord) {
        await supabase.auth.signOut();
        if (isMounted) {
          router.replace("/login?role=admin&error=unauthorized_admin");
        }
        return;
      }

      if (isMounted) {
        setCurrentUser(session.user);
        await loadAdminData();
        setCheckingAuth(false);
      }
    }

    supabase.auth.getSession().then(({ data: { session } }) => {
      checkSessionAndAdmin(session);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session) checkSessionAndAdmin(session);
    });

    return () => {
      isMounted = false;
      subscription.unsubscribe();
    };
  }, [router]);

  async function loadAdminData() {
    const { data: admins } = await supabase
      .from("admin_allowlist")
      .select("*")
      .order("added_at", { ascending: true });
    if (admins) setAuthorizedAdmins(admins);

    const { data: pending } = await supabase
      .from("student_projects")
      .select("*")
      .eq("status", "pending")
      .order("created_at", { ascending: false });
    if (pending) setPendingProjects(pending);

    const { data: approved } = await supabase
      .from("student_projects")
      .select("*")
      .eq("status", "approved")
      .order("created_at", { ascending: false });
    if (approved) setApprovedProjects(approved);

    const { data: notices } = await supabase
      .from("announcements")
      .select("*")
      .order("created_at", { ascending: false });
    if (notices) setAnnouncements(notices);
  }

  async function handleAddAdmin(e) {
    e.preventDefault();
    if (!newAdminEmail.trim()) return;
    const { error } = await supabase.from("admin_allowlist").insert({
      email: newAdminEmail.trim().toLowerCase(),
      role: "Authorized Admin",
    });
    if (error) {
      alert("Could not add admin: " + error.message);
    } else {
      setNewAdminEmail("");
      loadAdminData();
    }
  }

  async function handleRemoveAdmin(emailToRemove) {
    await supabase.from("admin_allowlist").delete().eq("email", emailToRemove);
    loadAdminData();
  }

  async function handleApproveProject(id) {
    await supabase
      .from("student_projects")
      .update({ status: "approved" })
      .eq("id", id);
    loadAdminData();
  }

  async function handleDeleteProject(id) {
    await supabase.from("student_projects").delete().eq("id", id);
    loadAdminData();
  }

  async function handlePostAnnouncement(e) {
    e.preventDefault();
    if (!noticeTitle.trim() || !noticeMessage.trim()) return;

    const {
      data: { session },
    } = await supabase.auth.getSession();

    const res = await fetch("/api/notices/create", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${session?.access_token}`,
      },
      body: JSON.stringify({
        title: noticeTitle.trim(),
        message: noticeMessage.trim(),
        department: "All",
      }),
    });

    const result = await res.json();

    if (!res.ok) {
      alert(`Error (${res.status}): ${result.error}`);
    } else {
      setNoticeTitle("");
      setNoticeMessage("");
      loadAdminData();
    }
  }

  async function handleSignOut() {
    await supabase.auth.signOut();
    router.push("/");
  }

  if (checkingAuth) {
    return (
      <div className="min-h-screen bg-slate-950 text-cyan-300 flex items-center justify-center font-semibold">
        Verifying Owner-Authorized Admin credentials...
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 pb-16">
      <header className="border-b border-cyan-900/50 bg-slate-900/90 backdrop-blur sticky top-0 z-20">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <CampusLogo size="sm" />
            <span className="text-xs font-bold bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 px-3 py-1 rounded-full">
              Admin Command Center
            </span>
          </div>

          <div className="flex items-center gap-4">
            <span className="hidden md:inline text-xs text-slate-400">
              {currentUser?.email}
            </span>
            <Link
              href="/student"
              className="text-xs font-bold text-indigo-400 hover:text-indigo-300"
            >
              Student View →
            </Link>
            <button
              onClick={handleSignOut}
              className="text-xs font-semibold text-slate-400 hover:text-white"
            >
              Sign Out
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-8">
        {/* Live Metrics */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-slate-900 border border-slate-800 p-5 rounded-2xl">
            <p className="text-xs text-slate-400">Authorized Admins</p>
            <p className="text-3xl font-extrabold text-cyan-400 mt-1">
              {authorizedAdmins.length}
            </p>
          </div>
          <div className="bg-slate-900 border border-slate-800 p-5 rounded-2xl">
            <p className="text-xs text-slate-400">Pending Projects</p>
            <p className="text-3xl font-extrabold text-amber-400 mt-1">
              {pendingProjects.length}
            </p>
          </div>
          <div className="bg-slate-900 border border-slate-800 p-5 rounded-2xl">
            <p className="text-xs text-slate-400">Live Projects</p>
            <p className="text-3xl font-extrabold text-emerald-400 mt-1">
              {approvedProjects.length}
            </p>
          </div>
          <div className="bg-slate-900 border border-slate-800 p-5 rounded-2xl">
            <p className="text-xs text-slate-400">Published Notices</p>
            <p className="text-3xl font-extrabold text-indigo-400 mt-1">
              {announcements.length}
            </p>
          </div>
        </div>

        <div className="grid lg:grid-cols-2 gap-8">
          {/* Publish Official Announcements */}
          <section className="bg-slate-900 border border-indigo-500/30 rounded-2xl p-6 space-y-5">
            <div>
              <h2 className="text-lg font-bold text-white">📢 Publish Official Notice</h2>
              <p className="text-xs text-slate-400 mt-1">
                Notices posted here appear live inside the Student Portal.
              </p>
            </div>

            <form onSubmit={handlePostAnnouncement} className="space-y-3">
              <input
                type="text"
                required
                value={noticeTitle}
                onChange={(e) => setNoticeTitle(e.target.value)}
                placeholder="Notice title (e.g., End-Sem Practical Schedule)"
                className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
              />
              <textarea
                rows={3}
                required
                value={noticeMessage}
                onChange={(e) => setNoticeMessage(e.target.value)}
                placeholder="Write the announcement details for students..."
                className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
              />
              <button
                type="submit"
                className="bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold px-5 py-2.5 rounded-xl transition"
              >
                Publish Notice
              </button>
            </form>

            {announcements.length > 0 && (
              <div className="space-y-2 pt-2 border-t border-slate-800">
                <p className="text-xs font-bold text-slate-400">Recent Notices</p>
                {announcements.slice(0, 3).map((n) => (
                  <div key={n.id} className="bg-slate-950 border border-slate-800 p-3 rounded-xl">
                    <p className="text-xs font-bold text-white">{n.title}</p>
                    <p className="text-[11px] text-slate-400 mt-0.5 line-clamp-2">{n.message}</p>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Owner-Authorized Admins */}
          <section className="bg-slate-900 border border-cyan-500/30 rounded-2xl p-6 space-y-5">
            <div>
              <h2 className="text-lg font-bold text-white">🔐 Owner-Authorized Admin Logins</h2>
              <p className="text-xs text-slate-400 mt-1">
                Only Google accounts saved in this database table can access /admin.
              </p>
            </div>

            <form onSubmit={handleAddAdmin} className="flex gap-2">
              <input
                type="email"
                required
                value={newAdminEmail}
                onChange={(e) => setNewAdminEmail(e.target.value)}
                placeholder="Enter faculty or admin Gmail..."
                className="grow bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500"
              />
              <button
                type="submit"
                className="bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-bold px-4 py-2.5 rounded-xl transition"
              >
                Authorize
              </button>
            </form>

            <div className="space-y-2">
              {authorizedAdmins.map((admin) => (
                <div
                  key={admin.email}
                  className="flex items-center justify-between bg-slate-950 border border-slate-800 px-4 py-3 rounded-xl"
                >
                  <div>
                    <p className="text-sm font-semibold text-white">{admin.email}</p>
                    <p className="text-xs text-cyan-400">{admin.role}</p>
                  </div>
                  {!admin.role.includes("Owner") && (
                    <button
                      onClick={() => handleRemoveAdmin(admin.email)}
                      className="text-xs font-bold text-rose-400 hover:text-rose-300"
                    >
                      Revoke
                    </button>
                  )}
                </div>
              ))}
            </div>
          </section>
        </div>

        {/* Project Approval & Moderation */}
        <section className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-5">
          <div>
            <h2 className="text-lg font-bold text-white">🚀 Student Project Moderation</h2>
            <p className="text-xs text-slate-400 mt-1">
              Approve pending submissions or remove published projects from the hub.
            </p>
          </div>

          {pendingProjects.length === 0 && approvedProjects.length === 0 ? (
            <div className="bg-slate-950 border border-slate-800 rounded-xl p-6 text-center text-sm text-slate-400">
              No student submissions yet.
            </div>
          ) : (
            <div className="grid md:grid-cols-2 gap-4">
              {pendingProjects.map((item) => (
                <div
                  key={item.id}
                  className="bg-slate-950 border border-amber-500/30 p-4 rounded-xl space-y-3"
                >
                  <div>
                    <span className="text-[10px] font-bold bg-amber-500/20 text-amber-300 px-2 py-0.5 rounded-full">
                      Pending Approval
                    </span>
                    <h3 className="font-bold text-white text-sm mt-1">{item.title}</h3>
                    <p className="text-xs text-slate-400 mt-1">{item.description}</p>
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => handleApproveProject(item.id)}
                      className="bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold px-3.5 py-1.5 rounded-lg"
                    >
                      Approve & Publish
                    </button>
                    <button
                      onClick={() => handleDeleteProject(item.id)}
                      className="bg-slate-800 hover:bg-rose-600/80 text-slate-300 hover:text-white text-xs font-bold px-3.5 py-1.5 rounded-lg transition"
                    >
                      Reject
                    </button>
                  </div>
                </div>
              ))}

              {approvedProjects.map((item) => (
                <div
                  key={item.id}
                  className="bg-slate-950 border border-emerald-500/25 p-4 rounded-xl space-y-3"
                >
                  <div>
                    <span className="text-[10px] font-bold bg-emerald-500/20 text-emerald-300 px-2 py-0.5 rounded-full">
                      Live in Hub
                    </span>
                    <h3 className="font-bold text-white text-sm mt-1">{item.title}</h3>
                    <p className="text-xs text-slate-400 mt-1">{item.description}</p>
                  </div>
                  <button
                    onClick={() => handleDeleteProject(item.id)}
                    className="text-xs font-bold text-rose-400 hover:text-rose-300"
                  >
                    Remove from Hub
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
