import { useEffect, useState } from "react";
import type { AnalyticsPerformanceReport } from "../../services/analyticsPerformance.js";

type GoalKey = "sessions" | "communitySignups" | "affiliateClicks" | "feedbackSubmissions";
type Goals = Record<GoalKey, number>;

const DEFAULT_GOALS: Goals = {
  sessions: 0,
  communitySignups: 0,
  affiliateClicks: 0,
  feedbackSubmissions: 0,
};

const GOAL_STORAGE_KEY = "pulseplay.analytics-growth-goals.v1";

function readGoals(): Goals {
  try {
    const stored = window.localStorage.getItem(GOAL_STORAGE_KEY);
    if (!stored) return DEFAULT_GOALS;
    const parsed = JSON.parse(stored) as Partial<Goals>;
    return {
      sessions: Math.max(0, Number(parsed.sessions) || 0),
      communitySignups: Math.max(0, Number(parsed.communitySignups) || 0),
      affiliateClicks: Math.max(0, Number(parsed.affiliateClicks) || 0),
      feedbackSubmissions: Math.max(0, Number(parsed.feedbackSubmissions) || 0),
    };
  } catch {
    return DEFAULT_GOALS;
  }
}

function GoalProgress({ label, value, target, onTargetChange }: {
  label: string;
  value: number;
  target: number;
  onTargetChange: (value: number) => void;
}) {
  const progress = target > 0 ? Math.min(100, Math.round((value / target) * 100)) : 0;
  return (
    <div className="rounded-xl border border-white/10 bg-black/20 p-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm font-bold text-slate-200">{label}</p>
          <p className="mt-1 text-xs text-slate-500">{value.toLocaleString()} this period</p>
        </div>
        <label className="text-right text-xs text-slate-500">
          30-day target
          <input
            aria-label={`${label} 30-day target`}
            type="number"
            min="0"
            step="1"
            value={target || ""}
            placeholder="Set target"
            onChange={(event) => onTargetChange(Math.max(0, Number(event.target.value) || 0))}
            className="mt-1 block w-28 rounded-lg border border-white/10 bg-slate-900 px-2 py-2 text-right text-sm text-white"
          />
        </label>
      </div>
      <div className="mt-3 h-2 overflow-hidden rounded-full bg-white/5">
        <div className="h-full rounded-full bg-gradient-to-r from-purple-500 to-cyan-400" style={{ width: `${progress}%` }} />
      </div>
      <p className="mt-2 text-xs text-slate-500">
        {target > 0 ? `${progress}% of target` : "Enter a target to track progress"}
      </p>
    </div>
  );
}

function ChangeValue({ value }: { value: number | null }) {
  if (value === null) return <span className="text-slate-500">No prior-period baseline</span>;
  const color = value > 0 ? "text-emerald-400" : value < 0 ? "text-amber-400" : "text-slate-400";
  return <span className={color}>{value > 0 ? "+" : ""}{value}%</span>;
}

export default function AnalyticsPerformance({ report, loading }: {
  report: AnalyticsPerformanceReport;
  loading: boolean;
}) {
  const [goals, setGoals] = useState<Goals>(readGoals);

  useEffect(() => {
    window.localStorage.setItem(GOAL_STORAGE_KEY, JSON.stringify(goals));
  }, [goals]);

  const updateGoal = (key: GoalKey, value: number) => {
    setGoals((current) => ({ ...current, [key]: value }));
  };

  const rows = [
    { label: "Sessions", current: report.comparisons.sessions7, current30: report.comparisons.sessions30 },
    { label: "Page views", current: report.comparisons.pageViews7, current30: report.comparisons.pageViews30 },
    { label: "Tracked conversions", current: report.comparisons.conversions7, current30: report.comparisons.conversions30 },
  ];

  return (
    <section className="pp-panel space-y-6 p-6">
      <div>
        <h2 className="text-2xl font-black text-cyan-400">🎯 GROWTH GOALS & PERFORMANCE</h2>
        <p className="mt-2 text-sm text-slate-500">Compare the latest 7 and 30 days with the immediately preceding periods. Set private targets saved in this browser.</p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {rows.map((row) => (
          <div key={row.label} className="rounded-xl border border-white/10 bg-black/20 p-4">
            <p className="text-sm font-bold text-slate-200">{row.label}</p>
            <p className="mt-3 text-xs text-slate-500">7-day change</p>
            <p className="mt-1 text-xl font-black"><ChangeValue value={row.current.changePercent} /></p>
            <p className="mt-3 text-xs text-slate-500">30-day change</p>
            <p className="mt-1 text-lg font-bold"><ChangeValue value={row.current30.changePercent} /></p>
            <p className="mt-2 text-xs text-slate-500">7d: {row.current.current.toLocaleString()} vs {row.current.previous.toLocaleString()} · 30d: {row.current30.current.toLocaleString()} vs {row.current30.previous.toLocaleString()}</p>
          </div>
        ))}
      </div>

      <div>
        <h3 className="mb-3 text-lg font-black text-purple-400">30-DAY GOAL TRACKER</h3>
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          <GoalProgress label="Sessions" value={report.current30.sessions} target={goals.sessions} onTargetChange={(value) => updateGoal("sessions", value)} />
          <GoalProgress label="Community signups" value={report.current30.communitySignups} target={goals.communitySignups} onTargetChange={(value) => updateGoal("communitySignups", value)} />
          <GoalProgress label="Affiliate clicks" value={report.current30.affiliateClicks} target={goals.affiliateClicks} onTargetChange={(value) => updateGoal("affiliateClicks", value)} />
          <GoalProgress label="Feedback submissions" value={report.current30.feedbackSubmissions} target={goals.feedbackSubmissions} onTargetChange={(value) => updateGoal("feedbackSubmissions", value)} />
        </div>
        <p className="mt-2 text-xs text-slate-600">Targets are stored locally in this browser and are not sent to PulsePlay's database.</p>
      </div>

      <div>
        <h3 className="mb-3 text-lg font-black text-yellow-400">PERFORMANCE SIGNALS</h3>
        {loading ? (
          <p className="text-sm text-slate-500">Loading performance signals…</p>
        ) : report.alerts.length ? (
          <div className="space-y-2">
            {report.alerts.map((alert) => (
              <div key={alert.label} className={`rounded-xl border p-3 text-sm ${alert.severity === "warning" ? "border-amber-500/20 bg-amber-500/5 text-amber-200" : "border-emerald-500/20 bg-emerald-500/5 text-emerald-200"}`}>
                {alert.message}
              </div>
            ))}
          </div>
        ) : (
          <p className="rounded-xl border border-white/10 bg-black/20 p-3 text-sm text-slate-400">
            {report.comparisons.sessions7.changePercent === null
              ? "A previous-period baseline is not available yet. Signals will appear as comparable traffic data accumulates."
              : "No significant 7-day traffic or conversion changes detected."}
          </p>
        )}
      </div>
    </section>
  );
}
