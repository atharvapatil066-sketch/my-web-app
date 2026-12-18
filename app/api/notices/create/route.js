import { NextResponse } from "next/server";
import { authenticateRequest } from "@/lib/apiAuth";

export async function POST(request) {
  try {
    const auth = await authenticateRequest(request);
    if (auth.error) {
      return NextResponse.json({ error: auth.error }, { status: auth.status });
    }

    if (!auth.isFacultyOrAdmin) {
      return NextResponse.json(
        { error: "Forbidden: Only Faculty or Super Admins can publish notices." },
        { status: 403 }
      );
    }

    const body = await request.json();
    const title = body.title?.trim();
    const message = body.message?.trim();
    const department = body.department?.trim() || "All";

    if (!title || title.length < 3) {
      return NextResponse.json(
        { error: "Notice title must be at least 3 characters." },
        { status: 400 }
      );
    }

    if (!message || message.length < 5) {
      return NextResponse.json(
        { error: "Notice message must be at least 5 characters." },
        { status: 400 }
      );
    }

    const { data, error } = await auth.supabase
      .from("announcements")
      .insert({
        title,
        message,
        department,
        author_email: auth.user.email.toLowerCase(),
      })
      .select()
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }

    return NextResponse.json(
      { success: true, notice: data },
      { status: 201 }
    );
  } catch (err) {
    console.error("Notices API error:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
