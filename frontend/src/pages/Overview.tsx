import { Layout } from "@/components/Layout";
import { useNavigate } from "react-router-dom";
import { TrendingUp, Clock, AlertTriangle, Users, ArrowUpRight, Star, BarChart3, Target, Calendar, Bell, Clock3 } from "lucide-react";
import { useApiData } from "@/hooks/useApiData";
import { FALLBACK_OVERVIEW } from "@/data/fallbacks";
import { useState } from "react";
import { ClientQuickView } from "@/components/ClientQuickView";

const healthDot: Record<string, string> = {
  green: "bg-success",
  red: "bg-destructive",
  amber: "bg-warning",
};

const stageClass: Record<string, string> = {
  "Phase 2": "badge-phase2",
  "Phase 1": "badge-phase1",
  "Phase 3": "badge-phase2",
  "Scaled": "badge-phase2",
  "Intake": "badge-intake",
  "At Risk": "badge-at-risk",
};

/** Pipeline phases in order for the deployment pipeline visualization */
const PIPELINE_PHASES = ["Intake", "Phase 1", "Phase 2", "Phase 3", "Scaled"] as const;

/** Map a deployment stage to its pipeline column index */
function pipelineIndex(stage: string): number {
  if (stage === "At Risk") return -1;
  const idx = PIPELINE_PHASES.indexOf(stage as typeof PIPELINE_PHASES[number]);
  return idx >= 0 ? idx : 0;
}

/** Rotating icons for "This Week" priority items */
const priorityIcons = [Target, AlertTriangle, Calendar, TrendingUp, Star];

const urgencyBadge: Record<string, { bg: string; text: string; label: string }> = {
  high:   { bg: "bg-destructive/15", text: "text-destructive", label: "High" },
  medium: { bg: "bg-warning/15", text: "text-warning", label: "Medium" },
  low:    { bg: "bg-success/15", text: "text-success", label: "Low" },
};

export default function Overview() {
  const navigate = useNavigate();
  const { data, loading } = useApiData<typeof FALLBACK_OVERVIEW>("/api/overview", FALLBACK_OVERVIEW);
  const [quickViewSlug, setQuickViewSlug] = useState<string | null>(null);

  // weekAtAGlance is frontend-only for now — API doesn't serve it yet, so fall back to static data
  const weekAtAGlance = data.weekAtAGlance ?? FALLBACK_OVERVIEW.weekAtAGlance;

  // Total contract value formatted as "$Xk"
  const totalContractValue = data.stats.totalContractValue || 0;
  const contractDisplay = totalContractValue >= 1000
    ? `$${Math.round(totalContractValue / 1000)}k`
    : `$${totalContractValue}`;

  const pendingAdoption = data.stats.pendingAdoption || { totalUsers: 0, clientCount: 0 };
  const totalOpenIssues = data.deployments.reduce((sum, d) => sum + (d.openIssues || 0), 0);
  const featureAdoptionRates = data.featureAdoptionRates || [];

  const statCards = [
    { title: "Active Deployments", value: String(data.stats.activeDeployments), label: "clients in pipeline", icon: TrendingUp },
    { title: "Avg Onboarding", value: data.stats.avgOnboarding, label: "intake to Phase 1", icon: Clock },
    { title: "Total Contract Value", value: contractDisplay, label: "annual contract value", icon: TrendingUp },
    { title: "Pending Adoption", value: String(pendingAdoption.totalUsers), label: `across ${pendingAdoption.clientCount} clients`, icon: Users },
    { title: "Open Issues", value: String(totalOpenIssues), label: `across all clients`, icon: AlertTriangle },
  ];

  if (loading) {
    return (
      <Layout>
        <div className="animate-pulse space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div className="h-28 bg-secondary rounded-lg" />
            <div className="h-28 bg-secondary rounded-lg" />
          </div>
          <div className="grid grid-cols-5 gap-3">
            {[...Array(5)].map((_, i) => <div key={i} className="h-20 bg-secondary rounded-lg" />)}
          </div>
          <div className="h-48 bg-secondary rounded-lg" />
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      {/* 1. Week at a Glance — two widget boxes side by side */}
      {weekAtAGlance && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-4">
          {/* This Week — priorities */}
          <div className="rounded-lg border border-[hsl(var(--sage-glance))]/30 bg-[hsl(var(--sage-glance))] p-4">
            <div className="flex items-center gap-2 mb-3">
              <Star className="h-4 w-4 text-warning" />
              <h2 className="text-sm font-bold uppercase tracking-wider text-foreground">This Week</h2>
            </div>
            <ul className="space-y-2">
              {weekAtAGlance.priorities.map((p: string, i: number) => {
                const Icon = priorityIcons[i % priorityIcons.length];
                return (
                  <li key={p} className="flex items-start gap-2 text-xs text-foreground leading-snug">
                    <Icon className="h-3.5 w-3.5 text-muted-foreground shrink-0 mt-0.5" />
                    {p}
                  </li>
                );
              })}
            </ul>
          </div>

          {/* Today — notifications + recent changes, code-box style */}
          <div className="rounded-lg border border-[hsl(var(--sage-glance))]/30 bg-[hsl(var(--sage-glance))] p-4">
            <h2 className="text-sm font-bold uppercase tracking-wider text-foreground mb-3">Today</h2>
            <div className="space-y-1.5 font-mono">
              {weekAtAGlance.notifications.map((n: { time: string; text: string }) => (
                <div key={`n-${n.time}-${n.text}`} className="flex items-start gap-2 text-[11px]">
                  <Bell className="h-3 w-3 text-muted-foreground shrink-0 mt-0.5" />
                  <span className="text-muted-foreground shrink-0 w-10">{n.time}</span>
                  <span className="text-foreground">{n.text}</span>
                </div>
              ))}
              {weekAtAGlance.recentChanges.slice(0, 2).map((c: { time: string; text: string }) => (
                <div key={`c-${c.time}-${c.text}`} className="flex items-start gap-2 text-[11px]">
                  <Clock3 className="h-3 w-3 text-muted-foreground shrink-0 mt-0.5" />
                  <span className="text-muted-foreground shrink-0 w-10">{c.time}</span>
                  <span className="text-muted-foreground/70">{c.text}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* 2. Stat Cards — compact */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 mb-4">
        {statCards.map((s) => (
          <div key={s.title} className="rounded-lg border border-border bg-card p-3">
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-xs font-medium uppercase tracking-wider text-muted-foreground">{s.title}</span>
              <s.icon className="h-3.5 w-3.5 text-muted-foreground" />
            </div>
            <div className="text-3xl font-semibold font-mono text-foreground">{s.value}</div>
            <div className="flex items-center gap-1 mt-1">
              <ArrowUpRight className="h-2.5 w-2.5 text-success" />
              <span className="text-[10px] text-muted-foreground">{s.label}</span>
            </div>
          </div>
        ))}
      </div>

      {/* 3. Deployment Pipeline + Active Deployments — merged widget */}
      <div className="rounded-lg border border-border bg-card mb-4">
        <div className="px-4 py-3 border-b border-border">
          <h2 className="text-base font-bold text-foreground">Deployments</h2>
        </div>

        {/* Pipeline dots */}
        <div className="px-4 pt-3 pb-2 overflow-x-auto">
          <div className="grid grid-cols-[120px_repeat(5,1fr)] gap-0 mb-1">
            <div />
            {PIPELINE_PHASES.map((phase) => (
              <div key={phase} className="text-center text-[10px] font-medium uppercase tracking-wider text-muted-foreground px-2 py-0.5">
                {phase}
              </div>
            ))}
          </div>
          <div className="grid grid-cols-[120px_repeat(5,1fr)] gap-0 mb-1">
            <div />
            <div className="col-span-5 relative h-[2px] mx-4">
              <div className="absolute inset-0 bg-border rounded-full" />
            </div>
          </div>
          {data.deployments.map((d) => {
            const colIdx = pipelineIndex(d.stage);
            const effectiveIdx = colIdx >= 0 ? colIdx : 0;
            const dotColor = healthDot[d.health] || "bg-muted-foreground";

            return (
              <div
                key={d.slug}
                role="button"
                tabIndex={0}
                className="grid grid-cols-[120px_repeat(5,1fr)] gap-0 items-center py-1 hover:bg-secondary/30 cursor-pointer transition-colors rounded"
                onClick={() => navigate(`/clients/${d.slug}`)}
                onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); navigate(`/clients/${d.slug}`); } }}
              >
                <div className="text-xs font-medium text-foreground truncate px-2">{d.client}</div>
                {PIPELINE_PHASES.map((_, phaseIdx) => (
                  <div key={phaseIdx} className="flex justify-center">
                    {phaseIdx === effectiveIdx ? (
                      <span className={`inline-block h-3 w-3 rounded-full ${dotColor} ring-2 ring-offset-1 ring-offset-card ${
                        d.health === "green" ? "ring-success/30" :
                        d.health === "amber" ? "ring-warning/30" :
                        d.health === "red" ? "ring-destructive/30" : "ring-border"
                      }`} />
                    ) : (
                      <span className="inline-block h-1.5 w-1.5 rounded-full bg-border" />
                    )}
                  </div>
                ))}
              </div>
            );
          })}
        </div>

        {/* Compact deployment table */}
        <div className="border-t border-border overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border text-muted-foreground text-[10px] uppercase tracking-wider">
                <th className="text-left px-4 py-2 font-medium">Client</th>
                <th className="text-left px-3 py-2 font-medium">Stage</th>
                <th className="text-center px-3 py-2 font-medium">Health</th>
                <th className="text-left px-3 py-2 font-medium">Adoption</th>
                <th className="text-center px-3 py-2 font-medium">Issues</th>
              </tr>
            </thead>
            <tbody>
              {data.deployments.map((d) => (
                <tr
                  key={d.slug}
                  tabIndex={0}
                  onClick={() => navigate(`/clients/${d.slug}`)}
                  onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); navigate(`/clients/${d.slug}`); } }}
                  className="border-b border-border last:border-0 hover:bg-secondary/50 cursor-pointer transition-colors"
                >
                  <td className="px-4 py-2.5">
                    <span className="text-xs font-medium text-foreground">{d.client}</span>
                  </td>
                  <td className="px-3 py-2.5">
                    <span className={`text-[10px] font-mono font-medium px-1.5 py-0.5 rounded ${stageClass[d.stage] || "badge-intake"}`}>{d.stage}</span>
                  </td>
                  <td className="px-3 py-2.5 text-center">
                    <span className={`inline-block h-2 w-2 rounded-full ${healthDot[d.health] || "bg-muted-foreground"}`} />
                  </td>
                  <td className="px-3 py-2.5">
                    {d.adoption !== null ? (
                      <div className="flex items-center gap-1.5">
                        <div className="w-12 h-1 rounded-full bg-secondary overflow-hidden">
                          <div className="h-full rounded-full bg-primary" style={{ width: `${d.adoption}%` }} />
                        </div>
                        <span className="text-[10px] font-mono text-muted-foreground">{d.adoption}%</span>
                      </div>
                    ) : (
                      <span className="text-[10px] text-muted-foreground">—</span>
                    )}
                  </td>
                  <td className="px-3 py-2.5 text-center">
                    <span className={`font-mono text-[10px] ${d.hasBlocking ? "text-destructive font-medium" : "text-muted-foreground"}`}>
                      {d.openIssues}{d.hasBlocking ? " ⚠" : ""}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 4. Two-column: Priority Queue (left) + Feature Adoption (right) */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-3 mb-4">
        {/* Priority Queue — truncated */}
        {data.priorityQueue && data.priorityQueue.length > 0 && (
          <div className="rounded-lg border border-border bg-card">
            <div className="px-4 py-3 border-b border-border">
              <h2 className="text-base font-bold text-foreground">Priority Queue</h2>
            </div>
            <div className="divide-y divide-border">
              {data.priorityQueue.map((item) => {
                const badge = urgencyBadge[item.urgency] || urgencyBadge.low;
                return (
                  <div
                    key={item.slug}
                    role="button"
                    tabIndex={0}
                    className="px-4 py-2.5 flex items-center gap-3 hover:bg-secondary/30 cursor-pointer transition-colors"
                    onClick={() => navigate(`/clients/${item.slug}`)}
                    onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); navigate(`/clients/${item.slug}`); } }}
                  >
                    <span className="text-xs font-medium text-foreground shrink-0">{item.name}</span>
                    <span className={`text-[10px] font-mono font-medium px-1.5 py-0.5 rounded shrink-0 ${badge.bg} ${badge.text}`}>
                      {badge.label}
                    </span>
                    <span className="text-[11px] text-muted-foreground truncate">{item.proposedAction}</span>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Feature Adoption — compact */}
        {featureAdoptionRates.length > 0 && (
          <div className="rounded-lg border border-border bg-card">
            <div className="px-4 py-3 border-b border-border flex items-center gap-2">
              <BarChart3 className="h-3.5 w-3.5 text-muted-foreground" />
              <h2 className="text-base font-bold text-foreground">Feature Adoption</h2>
            </div>
            <div className="p-4 space-y-3">
              {featureAdoptionRates.map((feat) => {
                const barColor =
                  feat.avgAdoption > 70 ? "bg-success" :
                  feat.avgAdoption > 40 ? "bg-warning" :
                  "bg-destructive";
                const textColor =
                  feat.avgAdoption > 70 ? "text-success" :
                  feat.avgAdoption > 40 ? "text-warning" :
                  "text-destructive";

                return (
                  <div key={feat.feature}>
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-[11px] font-medium text-foreground truncate mr-2">{feat.feature}</span>
                      <span className={`text-[10px] font-mono font-medium ${textColor}`}>{feat.avgAdoption}%</span>
                    </div>
                    <div className="w-full h-1.5 rounded-full bg-secondary overflow-hidden">
                      <div className={`h-full rounded-full ${barColor} transition-all`} style={{ width: `${feat.avgAdoption}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Quick-view panel */}
      {quickViewSlug && (
        <ClientQuickView
          slug={quickViewSlug}
          onClose={() => setQuickViewSlug(null)}
          onNavigate={(slug) => navigate(`/clients/${slug}`)}
        />
      )}
    </Layout>
  );
}
