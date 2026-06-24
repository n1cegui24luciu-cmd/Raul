"use client";
import { Bell, RefreshCw } from "lucide-react";

export default function Header() {
  const now = new Date().toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short", year: "numeric" });
  return (
    <header className="bg-[#111827] border-b border-[#1E3A5F] px-6 py-3 flex items-center justify-between shrink-0">
      <div className="text-sm text-[#8B9DC3]">{now} · UTC</div>
      <div className="flex items-center gap-4">
        <button className="text-[#8B9DC3] hover:text-white transition-colors">
          <RefreshCw size={16} />
        </button>
        <button className="relative text-[#8B9DC3] hover:text-white transition-colors">
          <Bell size={16} />
          <span className="absolute -top-1 -right-1 w-2 h-2 rounded-full bg-red-500" />
        </button>
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-full bg-blue-600 flex items-center justify-center text-white text-xs font-semibold">TM</div>
          <span className="text-sm text-[#E8EDF5]">Treasury Manager</span>
        </div>
      </div>
    </header>
  );
}
