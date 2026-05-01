import {
  ArrowRight,
  CalendarClock,
  CheckCircle2,
  CircleDashed,
  Map,
} from "lucide-react";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Bar,
  BarChart,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
} from "recharts";

import api from "../lib/api";
import { STATUS_STYLES } from "../utils/constants";
import { formatDateTime } from "../utils/formatters";
import LoadingSkeleton from "../components/LoadingSkeleton";
import StatsCard from "../components/StatsCard";

const piePalette = ["#6c5ce7", "#38bdf8", "#fbbf24", "#fb923c", "#10b981", "#fb7185"];

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadStats() {
      try {
        const { data } = await api.get("/stats");
        setStats(data);
      } finally {
        setLoading(false);
      }
    }

    loadStats();
  }, []);

  if (loading) {
    return (
      <div className="space-y-6">
        <LoadingSkeleton className="h-40" />
        <div className="grid gap-6 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, index) => (
            <LoadingSkeleton key={index} className="h-32" />
          ))}
        </div>
      </div>
    );
  }

  const statusData = stats?.grouped?.byStatus || [];
  const areaData = stats?.grouped?.byArea || [];

  return (
    <div className="space-y-6">
      <section className="panel overflow-hidden">
        <div className="grid gap-6 bg-gradient-to-br from-brand-500/20 via-ink-900 to-ink-950 p-8 lg:grid-cols-[1.25fr_0.75fr]">
          <div>
            <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs uppercase tracking-[0.25em] text-slate-300">
              Operator Dashboard
            </span>
            <h1 className="mt-5 font-display text-5xl leading-tight text-white">
              Keep every Lahore clinic moving toward a conversation.
            </h1>
            <p className="mt-4 max-w-2xl text-slate-300">
              Track raw imports, follow-up pressure, and conversion momentum from one place.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link className="button-primary" to="/find-leads">
                Open Maps workflow
                <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
              <Link className="button-secondary" to="/messages">
                Generate message
              </Link>
            </div>
          </div>
          <div className="grid gap-4">
            <div className="rounded-3xl border border-white/10 bg-white/5 p-5">
              <p className="text-sm uppercase tracking-[0.25em] text-slate-400">Follow-ups</p>
              <p className="mt-4 font-display text-4xl text-white">
                {(stats?.totals?.dueToday || 0) + (stats?.totals?.overdue || 0)}
              </p>
              <p className="mt-2 text-sm text-slate-300">Due today plus overdue conversations</p>
            </div>
            <div className="rounded-3xl border border-white/10 bg-white/5 p-5">
              <p className="text-sm uppercase tracking-[0.25em] text-slate-400">Lead velocity</p>
              <p className="mt-4 text-lg text-white">
                This week: {stats?.leadVelocity?.thisWeek || 0}
              </p>
              <p className="mt-2 text-sm text-slate-300">
                Last week: {stats?.leadVelocity?.lastWeek || 0}
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="grid gap-6 lg:grid-cols-4">
        <StatsCard
          title="Total Leads"
          value={stats?.totals?.leads || 0}
          hint="All imported and manual clinics"
          icon={CircleDashed}
          accent="brand"
        />
        <StatsCard
          title="Converted"
          value={stats?.totals?.converted || 0}
          hint={`${stats?.totals?.conversionRate || 0}% conversion rate`}
          icon={CheckCircle2}
          accent="mint"
        />
        <StatsCard
          title="Due Today"
          value={stats?.totals?.dueToday || 0}
          hint="Follow-ups due before the day ends"
          icon={CalendarClock}
          accent="ember"
        />
        <StatsCard
          title="Overdue"
          value={stats?.totals?.overdue || 0}
          hint="These clinics need attention first"
          icon={Map}
          accent="slate"
        />
      </section>

      <section className="grid gap-6 xl:grid-cols-[1fr_1fr_0.9fr]">
        <article className="panel p-6">
          <div className="mb-6">
            <h2 className="font-display text-2xl text-white">Leads by status</h2>
            <p className="text-sm text-slate-400">Where your pipeline is stacking up right now.</p>
          </div>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={statusData} dataKey="count" nameKey="status" outerRadius={110}>
                  {statusData.map((entry, index) => (
                    <Cell key={entry.status} fill={piePalette[index % piePalette.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </article>

        <article className="panel p-6">
          <div className="mb-6">
            <h2 className="font-display text-2xl text-white">Top areas</h2>
            <p className="text-sm text-slate-400">Which neighborhoods are surfacing the most clinics.</p>
          </div>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={areaData}>
                <Tooltip />
                <Bar dataKey="count" radius={[12, 12, 0, 0]} fill="#6c5ce7" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </article>

        <article className="panel p-6">
          <div className="mb-6">
            <h2 className="font-display text-2xl text-white">Recent activity</h2>
            <p className="text-sm text-slate-400">Latest lead changes and message actions.</p>
          </div>
          <div className="space-y-3">
            {(stats?.recentActivity || []).map((item) => (
              <div key={item.id} className="rounded-3xl border border-white/10 bg-white/5 p-4">
                <div className="flex items-center justify-between gap-4">
                  <span className={`rounded-full px-3 py-1 text-xs capitalize ${STATUS_STYLES.new}`}>
                    {item.action.replaceAll("_", " ")}
                  </span>
                  <span className="text-xs text-slate-400">{formatDateTime(item.createdAt)}</span>
                </div>
                <p className="mt-3 text-sm text-slate-200">{item.description}</p>
              </div>
            ))}
          </div>
        </article>
      </section>
    </div>
  );
}

