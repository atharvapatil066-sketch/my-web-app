import "./globals.css";

export const metadata = {
  title: "Campus++ | All-in-One Student & Faculty Hub",
  description:
    "Unified campus platform for student tools, integrated peer projects, faculty notices, and AI assistance.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-slate-950 text-slate-100 antialiased selection:bg-indigo-500 selection:text-white">
        {children}
      </body>
    </html>
  );
}