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
  { code: "IT-301", subject: "Operating Systems", type: "End-Sem", date: "Dec 22, 2026", time: "10:00 AM - 01:00 PM", room: "Hall A-201", color: "indigo" },
  { code: "IT-302", subject: "Computer Org. & Architecture", type: "End-Sem", date: "Dec 24, 2026", time: "10:00 AM - 01:00 PM", room: "Hall A-204", color: "cyan" },
  { code: "MDM-201", subject: "Building Construction", type: "End-Sem", date: "Dec 27, 2026", time: "02:00 PM - 04:00 PM", room: "Hall C-102", color: "purple" },
  { code: "IT-303", subject: "DBMS Practical", type: "Practical", date: "Dec 29, 2026", time: "09:30 AM - 12:30 PM", room: "IT Lab 3", color: "emerald" },
];

const SYLLABUS_RESOURCES = [
  { subject: "Operating Systems", units: 5, pyqs: 6, tag: "Core IT", notes: "Process Scheduling, Deadlocks, Paging & File Systems" },
  { subject: "Computer Organization & Architecture", units: 5, pyqs: 5, tag: "Core IT", notes: "ALU Design, Pipelining, Cache Memory & I/O Organization" },
  { subject: "Building Construction (MDM)", units: 4, pyqs: 4, tag: "MDM Civil", notes: "Foundations, Masonry, Roofing & Finishing Materials" },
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

  // Labs & File Upload state (Stage B4)
  const [labs, setLabs] = useState(INITIAL_LABS);
  const [uploadingLabId, setUploadingLabId] = useState(null);
  const [uploadStatus, setUploadStatus] = useState("");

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

      const { data: projData } = await supabase
        .from("student_projects")
        .select("*")
        .eq("status", "approved")
        .order("created_at", { ascending: false });
      if (projData) setProjects(projData);

      const { data: noticeData } = await supabase
        .from("announcements")
        .select("*")
        .order("created_at", { ascending: false });
      if (noticeData) setAnnouncements(noticeData);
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
}
