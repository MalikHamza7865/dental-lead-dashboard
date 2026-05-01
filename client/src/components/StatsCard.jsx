export default function StatsCard({ title, value, hint, icon: Icon, accent = "brand" }) {
  const accentClasses = {
    brand: "from-brand-500/25 to-brand-400/10",
    mint: "from-mint-500/25 to-mint-500/10",
    ember: "from-amber-500/25 to-orange-500/10",
    slate: "from-slate-500/20 to-slate-400/10",
  };

  return (
    <article className="panel overflow-hidden">
      <div className={`bg-gradient-to-br p-5 ${accentClasses[accent] || accentClasses.brand}`}>
        <div className="mb-4 flex items-center justify-between">
          <span className="text-sm uppercase tracking-[0.2em] text-slate-300">{title}</span>
          {Icon ? <Icon className="h-5 w-5 text-slate-100" /> : null}
        </div>
        <div className="font-display text-4xl text-white">{value}</div>
        <div className="mt-2 text-sm text-slate-300">{hint}</div>
      </div>
    </article>
  );
}

