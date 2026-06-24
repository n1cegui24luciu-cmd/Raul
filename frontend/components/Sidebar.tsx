"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard, DollarSign, TrendingUp, RefreshCw,
  PieChart, MessageSquare, BarChart2
} from "lucide-react";

const NAV = [
  { href: "/",                label: "Dashboard",       icon: LayoutDashboard },
  { href: "/cash-position",   label: "Cash Position",   icon: DollarSign },
  { href: "/forecast",        label: "Forecast",        icon: TrendingUp },
  { href: "/reconciliation",  label: "Reconciliation",  icon: RefreshCw },
  { href: "/investments",     label: "Investments",     icon: PieChart },
  { href: "/agent",           label: "Treasury AI",     icon: MessageSquare },
  { href: "/powerbi",         label: "Power BI",        icon: BarChart2 },
];

export default function Sidebar() {
  const path = usePathname();
  return (
    <aside className="w-60 bg-[#111827] border-r border-[#1E3A5F] flex flex-col shrink-0">
      <div className="p-5 border-b border-[#1E3A5F]">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center text-white font-bold text-sm">T</div>
          <div>
            <div className="text-white font-semibold text-sm leading-tight">Treasury AI</div>
            <div className="text-[#8B9DC3] text-xs">Powered by Claude</div>
          </div>
        </div>
      </div>
      <nav className="flex-1 p-3">
        {NAV.map(({ href, label, icon: Icon }) => {
          const active = path === href;
          return (
            <Link
              key={href}
              href={href}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-lg mb-0.5 text-sm transition-colors ${
                active
                  ? "bg-blue-600/20 text-blue-400 font-medium"
                  : "text-[#8B9DC3] hover:text-white hover:bg-[#1A2540]"
              }`}
            >
              <Icon size={16} />
              {label}
            </Link>
          );
        })}
      </nav>
      <div className="p-4 border-t border-[#1E3A5F]">
        <div className="text-xs text-[#8B9DC3]">Data Sources</div>
        <div className="flex gap-2 mt-2">
          <span className="px-2 py-0.5 rounded text-xs bg-emerald-900/40 text-emerald-400 border border-emerald-800">Kyriba</span>
          <span className="px-2 py-0.5 rounded text-xs bg-orange-900/40 text-orange-400 border border-orange-800">Oracle</span>
        </div>
      </div>
    </aside>
  );
}
