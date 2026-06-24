export default function SourceBadge({ source }: { source: string }) {
  const parts = source.split("/");
  return (
    <div className="flex gap-1.5">
      {parts.map((s) => (
        <span
          key={s}
          className={`text-xs px-1.5 py-0.5 rounded border ${
            s === "Kyriba"
              ? "bg-emerald-900/40 text-emerald-400 border-emerald-800"
              : s === "Oracle"
              ? "bg-orange-900/40 text-orange-400 border-orange-800"
              : "bg-blue-900/40 text-blue-400 border-blue-800"
          }`}
        >
          {s}
        </span>
      ))}
    </div>
  );
}
