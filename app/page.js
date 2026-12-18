import Link from "next/link";

export default function HomePage() {
  return (
    <div className="space-y-16">
      {/* Hero Section */}
      <section className="text-center py-12 space-y-6">
        <span className="inline-block bg-indigo-50 text-indigo-700 text-xs font-semibold px-3 py-1 rounded-full">
          Welcome to MyApp
        </span>
        <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight text-slate-900">
          Everything you need, in one clean platform.
        </h1>
        <p className="max-w-2xl mx-auto text-lg text-slate-600">
          Read our latest articles, book a session or send an inquiry, and manage
          your personal content from your private dashboard.
        </p>
        <div className="flex justify-center gap-4 pt-2">
          <Link
            href="/login"
            className="bg-indigo-600 text-white px-6 py-3 rounded-lg font-medium hover:bg-indigo-700 transition"
          >
            Get Started
          </Link>
          <Link
            href="/contact"
            className="bg-white border border-slate-300 text-slate-700 px-6 py-3 rounded-lg font-medium hover:bg-slate-100 transition"
          >
            Contact / Book
          </Link>
        </div>
      </section>

      {/* Feature Highlights */}
      <section className="grid md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm space-y-2">
          <h3 className="text-lg font-bold text-slate-900">Member Accounts</h3>
          <p className="text-sm text-slate-600">
            Secure sign-up and login flow giving members access to their own private workspace.
          </p>
        </div>
        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm space-y-2">
          <h3 className="text-lg font-bold text-slate-900">Built-in Blog</h3>
          <p className="text-sm text-slate-600">
            Write, edit, and publish clean articles directly from your dashboard editor.
          </p>
        </div>
        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm space-y-2">
          <h3 className="text-lg font-bold text-slate-900">Easy Bookings</h3>
          <p className="text-sm text-slate-600">
            Visitors can submit inquiries or schedule appointments in seconds.
          </p>
        </div>
      </section>
    </div>
  );
}