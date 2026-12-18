import Link from "next/link";

export default function CampusLogo({ size = "md" }) {
  const textSizes = {
    sm: "text-xl",
    md: "text-2xl",
    lg: "text-4xl sm:text-5xl",
  };

  const badgeSizes = {
    sm: "text-sm px-1.5 py-0.5 ml-1",
    md: "text-base px-2 py-0.5 ml-1.5",
    lg: "text-2xl sm:text-3xl px-2.5 py-1 ml-2",
  };

  return (
    <Link href="/" className="inline-flex items-center font-extrabold tracking-tight group">
      <span className={`${textSizes[size]} text-white`}>Campus</span>
      <span
        className={`${badgeSizes[size]} rounded-lg bg-gradient-to-r from-indigo-500 via-purple-500 to-cyan-400 text-white font-black shadow-lg shadow-indigo-500/30 group-hover:scale-105 transition-transform`}
      >
        ++
      </span>
    </Link>
  );
}