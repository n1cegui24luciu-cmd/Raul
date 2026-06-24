interface Props {
  label: string;
  value: string;
  sub?: string;
  trend?: number;
  badge?: string;
  badgeColor?: string;
}

export default function KpiCard({ label, value, sub, trend, badge, badgeColor = "blue" }: Props) {
  const colors: Record<string, string> = {
    blue: "bg-blue-900/40 text-blue-400 border-blue-800",
    green: "bg-emerald-900/40 text-emerald-400 border-emerald-800",
    red: "bg-red-900/40 text-red-400 border-red-800",
    yellow: "bg-yellow-900/40 text-yellow-400 border-yellow-800",
  };
  return (
    <div className="bg-[#1A2540] border border-[#2A3F66] rounded-xl p-5">
      <div className="flex items-start justify-between mb-2">
        <span className="text-xs text-[#8B9DC3] uppercase tracking-wide">{label}</span>
        {badge && (
          <span className={`text-xs px-2 py-0.5 rounded border ${colors[badgeColor]}`}>{badge}</span>
        )}
      </div>
      <div className="text-2xl font-bold text-white">{value}</div>
      {(sub || trend !== undefined) && (
        <div className="mt-1 flex items-center gap-2">
          {sub && <span className="text-xs text-[#8B9DC3]">{sub}</span>}
          {trend !== undefined && (
            <span className={`text-xs font-medium ${trend >= 0 ? "text-emerald-400" : "text-red-400"}`}>
              {trend >= 0 ? "▲" : "▼"} {Math.abs(trend).toFixed(1)}%
            </span>
          )}
        </div>
      )}
    </div>
  );
}
