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

  useEffect(() => {
    async function verifyAdminAndLoad() {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        router.replace("/login?role=admin");
        return;
      }

      const { data: adminRecord } = await supabase
        .from("admin_allowlist")
        .select("*")
        .ilike("email", user.email)
        .maybeSingle();

      if (!adminRecord) {
        await supabase.auth.signOut();
        router.replace("/login?role=admin&error=unauthorized_admin");
        return;
      }

      setCurrentUser(user);
      await loadAdminData();
      setCheckingAuth(false);
    }

    verifyAdminAndLoad();
  }, [router]);

  async function loadAdminData() {
    const { data: admins } = await supabase
      .from("admin_allowlist")
      .select("*")
      .order("added_at", { ascending: true });
    if (admins) setAuthorizedAdmins(admins);

    const { data: projects } = await supabase
      .from("student_projects")
      .select("*")
      .eq("status", "pending")
      .order("created_at", { ascending: false });
    if (projects) setPendingProjects(projects);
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

  async function handleRejectProject(id) {
    await supabase.from("student_projects").delete().eq("id", id);
    loadAdminData();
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
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <header className="border-b border-cyan-900/50 bg-slate-900/90 backdrop-blur sticky top-0 z-20">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-4">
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
              className="text-xs font-semibold text-indigo-400 hover:text-indigo-300"
            >
              Student View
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

      <main className="max-w-6xl mx-auto px-6 py-8 space-y-8">
        <div className="grid sm:grid-cols-3 gap-5">
          <div className="bg-slate-900 border border-slate-800 p-5 rounded-2xl">
            <p className="text-xs text-slate-400">Authorized Admins</p>
            <p className="text-3xl font-extrabold text-cyan-400 mt-1">
              {authorizedAdmins.length}
            </p>
          </div>
          <div className="bg-slate-900 border border-slate-800 p-5 rounded-2xl">
            <p className="text-xs text-slate-400">Pending Project Approvals</p>
            <p className="text-3xl font-extrabold text-amber-400 mt-1">
              {pendingProjects.length}
            </p>
          </div>
          <div className="bg-slate-900 border border-slate-800 p-5 rounded-2xl">
            <p className="text-xs text-slate-400">Google Auth & RLS</p>
            <p className="text-3xl font-extrabold text-emerald-400 mt-1">Active</p>
          </div>
        </div>

        <div className="grid lg:grid-cols-2 gap-8">
          <section className="bg-slate-900 border border-cyan-500/30 rounded-2xl p-6 space-y-5">
            <div>
              <h2 className="text-lg font-bold text-white flex items-center gap-2">
                <span>🔐</span>
                <span>Owner-Authorized Admin Logins</span>
              </h2>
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

          <section className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-5">
            <div>
              <h2 className="text-lg font-bold text-white">
                🚀 Student Project Approval Queue
              </h2>
              <p className="text-xs text-slate-400 mt-1">
                Review student-built tools before publishing them to the Campus++ Hub.
              </p>
            </div>

            {pendingProjects.length === 0 ? (
              <div className="bg-slate-950 border border-slate-800 rounded-xl p-6 text-center text-sm text-slate-400">
                No pending student submissions right now.
              </div>
            ) : (
              <div className="space-y-3">
                {pendingProjects.map((item) => (
                  <div
                    key={item.id}
                    className="bg-slate-950 border border-slate-800 p-4 rounded-xl space-y-3"
                  >
                    <div>
                      <div className="flex items-center justify-between">
                        <h3 className="font-bold text-white text-sm">{item.title}</h3>
                        <span className="text-xs text-slate-500">{item.author_email}</span>
                      </div>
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
                        onClick={() => handleRejectProject(item.id)}
                        className="bg-slate-800 hover:bg-rose-600/80 text-slate-300 hover:text-white text-xs font-bold px-3.5 py-1.5 rounded-lg transition"
                      >
                        Reject
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      </main>
    </div>
  );
}
