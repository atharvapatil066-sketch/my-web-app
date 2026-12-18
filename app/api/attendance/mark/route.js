import { NextResponse } from "next/server";
import { authenticateRequest } from "@/lib/apiAuth";

export async function POST(request) {
  try {
    const auth = await authenticateRequest(request);
    if (auth.error) {
      return NextResponse.json({ error: auth.error }, { status: auth.status });
    }

    // 1. Role Check (403 Forbidden for students)
    if (!auth.isFacultyOrAdmin) {
      return NextResponse.json(
        { error: "Forbidden: Only Faculty or Super Admins can mark attendance." },
        { status: 403 }
      );
    }

    const body = await request.json();
    const studentEmail = body.student_email?.toLowerCase().trim();
    const subjectId = body.subject_id;
    const attended = Number(body.attended);
    const total = Number(body.total);

    // 2. Input Validation (400 Bad Request)
    if (!studentEmail || !subjectId) {
      return NextResponse.json(
        { error: "student_email and subject_id are required." },
        { status: 400 }
      );
    }

    if (
      Number.isNaN(attended) ||
      Number.isNaN(total) ||
      attended < 0 ||
      total < 0 ||
      attended > total
    ) {
      return NextResponse.json(
        { error: "Invalid numbers: attended must be between 0 and total." },
        { status: 400 }
      );
    }

    // 3. Upsert into PostgreSQL (RLS from Stage B2 also enforces faculty assignment)
    const { data, error } = await auth.supabase
      .from("student_attendance")
      .upsert(
        {
          student_email: studentEmail,
          subject_id: subjectId,
          attended,
          total,
          updated_by: auth.user.email.toLowerCase(),
          updated_at: new Date().toISOString(),
        },
        { onConflict: "student_email,subject_id" }
      )
      .select()
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 403 });
    }

    return NextResponse.json({
      success: true,
      message: "Attendance updated successfully.",
      record: data,
    });
  } catch (err) {
    console.error("Attendance API error:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
