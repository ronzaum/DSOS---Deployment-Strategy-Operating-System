import { Layout } from "@/components/Layout";
import { useNavigate } from "react-router-dom";
import { TrendingUp, Clock, AlertTriangle, Users, ArrowUpRight, Star, DollarSign, BarChart3, ShieldAlert } from "lucide-react";
import { useApiData } from "@/hooks/useApiData";
import { FALLBACK_OVERVIEW } from "@/data/fallbacks";
import { useState } from "react";
import { ClientQuickView } from "@/components/ClientQuickView";
import { PriorityQueue } from "@/components/PriorityQueue";
import { useIsMobile } from "@/hooks/use-mobile";

/** Map signal icon names from API to emoji for display */
const signalIcons: Record<string, string> = {
  activity: "📊",
  alert: "⚠️",
  email: "📧",
  check: "✅",
  issue: "🔴",
  renewal: "🔄",
  expansion: "📈",
  commercial: "💰",
};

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
  if (stage === "At Risk") return -1; // show at their last known phase or default
  const idx = PIPELINE_PHASES.indexOf(stage as typeof PIPELINE_PHASES[number]);
  return idx >= 0 ? idx : 0;
}

export default function Overview() {
  const navigate = useNavigate();
  const { data, loading } = useApiData<typeof FALLBACK_OVERVIEW>("/api/overview", FALLBACK_OVERVIEW);
  const [quickViewSlug, setQuickViewSlug] = useState<string | null>(null);
  const isMobile = useIsMobile();

  // weekAtAGlance is frontend-only for now — API doesn't serve it yet, so fall back to static data
  const weekAtAGlance = data.weekAtAGlance ?? FALLBACK_OVERVIEW.weekAtAGlance;

  // Total contract value formatted as "$Xk"
  const totalContractValue = (data as any).stats?.totalContractValue || 0;
  const contractDisplay = totalContractValue >= 1000
    ? `$${Math.round(totalContractValue / 1000)}k`
    : `$${totalContractValue}`;

  const pendingAdoption = data.stats.pendingAdoption || { totalUsers: 0, clientCount: 0 };

  // Open issues summed across all deployments
  const totalOpenIssues = data.deployments.reduce((sum, d) => sum + (d.openIssues || 0), 0);

  // Feature adoption rates from API
  const featureAdoptionRates: Array<{
    feature: string;
    avgAdoption: number;
    clientCount: number;
    clients: Array<{ name: string; slug: string; percent: number }>;
  }> = (data as any).featureAdoptionRates || [];

  const statCards = [
    { title: "Active Deployments", value: String(data.stats.activeDeployments), label: "clients in pipeline", icon: TrendingUp },
    { title: "Avg Onboarding", value: data.stats.avgOnboarding, label: "intake to Phase 1", icon: Clock },
    { title: "Total Contract Value", value: contractDisplay, label: "annual contract value", icon: DollarSign },
    { title: "Pending Adoption", value: String(pendingAdoption.totalUsers), label: `across ${pendingAdoption.clientCount} clients`, icon: Users },
    { title: "Open Issues", value: String(totalOpenIssues), label: `across all clients`, icon: AlertTriangle },
  ];

  if (loading) {
    return (
      <Layout>
        <div className="animate-pulse space-y-6">
          <div className="h-8 bg-secondary rounded w-48" />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="h-32 bg-secondary rounded-lg" />
            <div className="h-32 bg-secondary rounded-lg" />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            {[...Array(5)].map((_, i) => <div key={i} className="h-28 bg-secondary rounded-lg" />)}
          </div>
          <div className="h-64 bg-secondary rounded-lg" />
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      {/* 1. Header */}
      <div className="mb-8">
        <h1 className="text-2xl font-semibold text-foreground">Strategy Dashboard</h1>
        <p className="text-sm text-muted-foreground mt-1">Deployment operations at a glance</p>
      </div>

      {/* 2. Week at a Glance */}
      {weekAtAGlance && (
        <div className="rounded-lg border border-primary/20 bg-primary/5 p-5 mb-6">
          <div className="flex items-center gap-2 mb-4">
            <Star className="h-4 w-4 text-warning" />
            <h2 className="text-xs font-semibold uppercase tracking-wider text-foreground">This Week at a Glance</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Top priorities */}
            <div>
              <h3 className="text-[10px] font-medium uppercase tracking-wider text-muted-foreground mb-2">Top Priorities</h3>
              <ul className="space-y-2">
                {weekAtAGlance.priorities.map((p: string, i: number) => (
                  <li key={i} className="text-sm text-foreground leading-relaxed">
                    {p}
                  </li>
                ))}
              </ul>
            </div>

            {/* Today — notifications + recent changes */}
            <div>
              <h3 className="text-[10px] font-medium uppercase tracking-wider text-muted-foreground mb-2">Today</h3>
              <div className="space-y-1.5">
                {weekAtAGlance.notifications.map((n: { time: string; text: string }, i: number) => (
                  <div key={`n-${i}`} className="flex items-start gap-2 text-sm">
                    <span className="text-[10px] font-mono text-muted-foreground mt-0.5 shrink-0 w-12">{n.time}</span>
                    <span className="text-foreground">{n.text}</span>
                  </div>
                ))}
                {weekAtAGlance.recentChanges.slice(0, 2).map((c: { time: string; text: string }, i: number) => (
                  <div key={`c-${i}`} className="flex items-start gap-2 text-sm">
                    <span className="text-[10px] font-mono text-muted-foreground mt-0.5 shrink-0 w-12">{c.time}</span>
                    <span className="text-muted-foreground">{c.text}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 3. Stat Cards — 5 across */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 mb-8">
        {statCards.map((s, i) => (
          <div key={i} className="rounded-lg border border-border bg-card p-5">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-medium uppercase tracking-wider text-muted-foreground">{s.title}</span>
              <s.icon className="h-4 w-4 text-muted-foreground" />
            </div>
            <div className="text-3xl font-semibold font-mono text-foreground">{s.value}</div>
            <div className="flex items-center gap-1.5 mt-2">
              <ArrowUpRight className="h-3 w-3 text-success" />
              <span className="text-xs text-muted-foreground">{s.label}</span>
            </div>
          </div>
        ))}
      </div>

      {/* 4. Priority Queue */}
      {data.priorityQueue && (
        <div className="mb-6">
          <PriorityQueue queue={data.priorityQueue} />
        </div>
      )}

      {/* 5. Deployment Pipeline Visualization */}
      <div className="rounded-lg border border-border bg-card mb-6">
        <div className="px-5 py-4 border-b border-border">
          <h2 className="text-sm font-semibold text-foreground">Deployment Pipeline</h2>
        </div>
        <div className="p-5 overflow-x-auto">
          {/* Phase headers */}
          <div className="grid grid-cols-[140px_repeat(5,1fr)] gap-0 mb-1">
            <div />
            {PIPELINE_PHASES.map((phase) => (
              <div key={phase} className="text-center text-[10px] font-medium uppercase tracking-wider text-muted-foreground px-2 py-1">
                {phase}
              </div>
            ))}
          </div>

          {/* Connector line */}
          <div className="grid grid-cols-[140px_repeat(5,1fr)] gap-0 mb-2">
            <div />
            <div className="col-span-5 relative h-[2px] mx-4">
              <div className="absolute inset-0 bg-border rounded-full" />
            </div>
          </div>

          {/* Client rows */}
          {data.deployments.map((d) => {
            const colIdx = pipelineIndex(d.stage);
            const effectiveIdx = colIdx >= 0 ? colIdx : 0;
            const dotColor = healthDot[d.health] || "bg-muted-foreground";

            return (
              <div
                key={d.slug}
                className="grid grid-cols-[140px_repeat(5,1fr)] gap-0 items-center py-1.5 hover:bg-secondary/30 cursor-pointer transition-colors rounded"
                onClick={() => setQuickViewSlug(quickViewSlug === d.slug ? null : d.slug)}
                onDoubleClick={() => navigate(`/clients/${d.slug}`)}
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
      </div>

      {/* 6. Two-column layout */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 mb-6">
        {/* 6a. Active Deployments Table / mobile cards (left column) */}
        <div className="xl:col-span-2 rounded-lg border border-border bg-card">
          <div className="px-5 py-4 border-b border-border">
            <h2 className="text-sm font-semibold text-foreground">Active Deployments</h2>
          </div>
          {isMobile ? (
            <div className="divide-y divide-border">
              {data.deployments.map((d) => (
                <div
                  key={d.slug}
                  onClick={() => navigate(`/clients/${d.slug}`)}
                  className="p-4 cursor-pointer hover:bg-secondary/50 transition-colors space-y-2"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="font-medium text-foreground truncate">{d.client}</span>
                      <span className={`inline-block h-2.5 w-2.5 rounded-full shrink-0 ${healthDot[d.health] || "bg-muted-foreground"}`} />
                    </div>
                    <span className={`text-[11px] font-mono font-medium px-2 py-1 rounded shrink-0 ${stageClass[d.stage] || "badge-intake"}`}>{d.stage}</span>
                  </div>
                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <div><span className="text-muted-foreground">Contract:</span> <span className="font-mono text-foreground">{(d.contract || "").replace("£", "$")}</span></div>
                    <div><span className="text-muted-foreground">Users:</span> <span className="font-mono text-foreground">{d.users}</span></div>
                    <div><span className="text-muted-foreground">Adoption:</span> <span className="font-mono text-foreground">{d.adoption !== null ? `${d.adoption}%` : "—"}</span></div>
                    <div><span className="text-muted-foreground">Issues:</span> <span className={`font-mono ${d.hasBlocking ? "text-destructive font-medium" : "text-foreground"}`}>{d.openIssues}{d.hasBlocking ? " ⚠" : ""}</span></div>
                  </div>
                  <p className="text-xs text-muted-foreground">{d.nextAction}</p>
                </div>
              ))}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border text-muted-foreground text-xs uppercase tracking-wider">
                    <th className="text-left px-5 py-3 font-medium">Client</th>
                    <th className="text-left px-3 py-3 font-medium">Stage</th>
                    <th className="text-center px-3 py-3 font-medium">Health</th>
                    <th className="text-left px-3 py-3 font-medium">Contract</th>
                    <th className="text-left px-3 py-3 font-medium">Users</th>
                    <th className="text-left px-3 py-3 font-medium">Adoption</th>
                    <th className="text-center px-3 py-3 font-medium">Issues</th>
                    <th className="text-left px-3 py-3 font-medium">Next Action</th>
                  </tr>
                </thead>
                <tbody>
                  {data.deployments.map((d) => (
                    <tr
                      key={d.slug}
                      onClick={(e) => {
                        e.stopPropagation();
                        setQuickViewSlug(quickViewSlug === d.slug ? null : d.slug);
                      }}
                      onDoubleClick={() => navigate(`/clients/${d.slug}`)}
                      className="border-b border-border last:border-0 hover:bg-secondary/50 cursor-pointer transition-colors"
                    >
                      <td className="px-5 py-4">
                        <span className="font-medium text-foreground">{d.client}</span>
                        <span className="ml-2 text-[10px] font-mono text-muted-foreground px-1.5 py-0.5 rounded bg-secondary">{d.sector}</span>
                      </td>
                      <td className="px-3 py-4">
                        <span className={`text-[11px] font-mono font-medium px-2 py-1 rounded ${stageClass[d.stage] || "badge-intake"}`}>{d.stage}</span>
                      </td>
                      <td className="px-3 py-4 text-center">
                        <span className={`inline-block h-2.5 w-2.5 rounded-full ${healthDot[d.health] || "bg-muted-foreground"}`} />
                      </td>
                      <td className="px-3 py-4 font-mono text-foreground">{(d.contract || "").replace("£", "$")}</td>
                      <td className="px-3 py-4 font-mono text-muted-foreground">{d.users}</td>
                      <td className="px-3 py-4">
                        {d.adoption !== null ? (
                          <div className="flex items-center gap-2">
                            <div className="w-16 h-1.5 rounded-full bg-secondary overflow-hidden">
                              <div className="h-full rounded-full bg-primary" style={{ width: `${d.adoption}%` }} />
                            </div>
                            <span className="text-xs font-mono text-muted-foreground">{d.adoption}%</span>
                          </div>
                        ) : (
                          <span className="text-muted-foreground">—</span>
                        )}
                      </td>
                      <td className="px-3 py-4 text-center">
                        <span className={`font-mono text-xs ${d.hasBlocking ? "text-destructive font-medium" : "text-muted-foreground"}`}>
                          {d.openIssues}{d.hasBlocking ? " ⚠" : ""}
                        </span>
                      </td>
                      <td className="px-3 py-4 text-xs text-muted-foreground max-w-[200px] truncate">{d.nextAction}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Right column */}
        <div className="space-y-6">
          {/* 6b. Feature Adoption Heatmap */}
          {featureAdoptionRates.length > 0 && (
            <div className="rounded-lg border border-border bg-card">
              <div className="px-5 py-4 border-b border-border flex items-center gap-2">
                <BarChart3 className="h-4 w-4 text-muted-foreground" />
                <h2 className="text-sm font-semibold text-foreground">Feature Adoption</h2>
              </div>
              <div className="p-5 space-y-4">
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
                      <div className="flex items-center justify-between mb-1.5">
                        <span className="text-xs font-medium text-foreground truncate mr-2">{feat.feature}</span>
                        <span className={`text-xs font-mono font-medium ${textColor}`}>{feat.avgAdoption}%</span>
                      </div>
                      <div className="w-full h-2 rounded-full bg-secondary overflow-hidden">
                        <div className={`h-full rounded-full ${barColor} transition-all`} style={{ width: `${feat.avgAdoption}%` }} />
                      </div>
                      {/* Client breakdown dots */}
                      <div className="flex items-center gap-1.5 mt-1.5">
                        {feat.clients.map((c) => {
                          const dotBg =
                            c.percent > 70 ? "bg-success" :
                            c.percent > 40 ? "bg-warning" :
                            "bg-destructive";
                          return (
                            <div key={c.slug} className="group relative">
                              <span
                                className={`inline-block h-2 w-2 rounded-full ${dotBg} cursor-pointer`}
                                title={`${c.name}: ${c.percent}%`}
                              />
                            </div>
                          );
                        })}
                        <span className="text-[10px] text-muted-foreground ml-1">
                          {feat.clientCount} client{feat.clientCount !== 1 ? "s" : ""}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* 6c. Signal Feed */}
          <div className="rounded-lg border border-border bg-card">
            <div className="px-5 py-4 border-b border-border">
              <h2 className="text-sm font-semibold text-foreground">Signal Feed</h2>
            </div>
            <div className="divide-y divide-border max-h-[500px] overflow-y-auto">
              {(data.signalFeed || []).slice(0, 15).map((s, i) => (
                <div key={i} className="px-5 py-3 flex gap-3">
                  <span className="text-base shrink-0 mt-0.5">{signalIcons[s.icon] || "📋"}</span>
                  <div className="min-w-0">
                    <p className="text-xs text-foreground leading-relaxed">{s.text}</p>
                    <span className="text-[10px] font-mono text-muted-foreground mt-1 block">{s.time}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* 7a. Pricing Overview Panel */}
      <div className="rounded-lg border border-border bg-card mb-6">
        <div className="px-5 py-4 border-b border-border flex items-center gap-2">
          <DollarSign className="h-4 w-4 text-muted-foreground" />
          <h2 className="text-sm font-semibold text-foreground">Pricing Overview</h2>
        </div>
        {isMobile ? (
          <div className="divide-y divide-border">
            {data.deployments.map((d: any) => (
              <div key={d.slug} className="p-4 space-y-1">
                <div className="font-medium text-sm text-foreground">{d.client}</div>
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div><span className="text-muted-foreground">Contract:</span> <span className="font-mono text-foreground">{(d.contract || "—").replace("£", "$")}</span></div>
                  <div><span className="text-muted-foreground">Renewal:</span> <span className="font-mono text-foreground">{d.renewalDate || "—"}</span></div>
                  <div className="col-span-2"><span className="text-muted-foreground">Expansion:</span> <span className="text-foreground">{d.expansionPotential || "—"}</span></div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border text-muted-foreground text-xs uppercase tracking-wider">
                  <th className="text-left px-5 py-3 font-medium">Client</th>
                  <th className="text-left px-3 py-3 font-medium">Contract Value</th>
                  <th className="text-left px-3 py-3 font-medium">Renewal Date</th>
                  <th className="text-left px-3 py-3 font-medium">Expansion Potential</th>
                </tr>
              </thead>
              <tbody>
                {data.deployments.map((d: any) => (
                  <tr key={d.slug} className="border-b border-border last:border-0">
                    <td className="px-5 py-3 font-medium text-foreground">{d.client}</td>
                    <td className="px-3 py-3 font-mono text-foreground">{(d.contract || "—").replace("£", "$")}</td>
                    <td className="px-3 py-3 font-mono text-muted-foreground">{d.renewalDate || "—"}</td>
                    <td className="px-3 py-3 text-xs text-muted-foreground max-w-[300px] truncate">{d.expansionPotential || "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* 7b. Risks & Mitigations Panel */}
      {(() => {
        const risks = data.deployments.filter(
          (d) => d.hasBlocking || d.health === "red" || d.health === "amber"
        );
        if (risks.length === 0) return null;

        return (
          <div className="rounded-lg border border-border bg-card mb-6">
            <div className="px-5 py-4 border-b border-border flex items-center gap-2">
              <ShieldAlert className="h-4 w-4 text-destructive" />
              <h2 className="text-sm font-semibold text-foreground">Risks & Mitigations</h2>
            </div>
            <div className="divide-y divide-border">
              {risks.map((d) => {
                const riskDescriptions: string[] = [];
                if (d.hasBlocking) riskDescriptions.push("Has blocking issue(s)");
                if (d.health === "red") riskDescriptions.push("Health status critical");
                if (d.health === "amber") riskDescriptions.push("Health status degraded");
                if (d.openIssues > 0) riskDescriptions.push(`${d.openIssues} open issue${d.openIssues !== 1 ? "s" : ""}`);

                const severityBadge = d.hasBlocking
                  ? "badge-blocking"
                  : d.health === "red"
                  ? "badge-at-risk"
                  : "bg-warning/15 text-warning";

                const severityLabel = d.hasBlocking
                  ? "Blocking"
                  : d.health === "red"
                  ? "At Risk"
                  : "Degraded";

                return (
                  <div
                    key={d.slug}
                    className="px-5 py-4 flex items-start gap-4 hover:bg-secondary/30 cursor-pointer transition-colors"
                    onClick={() => setQuickViewSlug(quickViewSlug === d.slug ? null : d.slug)}
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2 mb-1 flex-wrap">
                        <span className="text-sm font-medium text-foreground">{d.client}</span>
                        <span className={`text-[10px] font-mono font-medium px-2 py-0.5 rounded ${severityBadge}`}>
                          {severityLabel}
                        </span>
                      </div>
                      <div className="space-y-0.5">
                        {riskDescriptions.map((desc, i) => (
                          <p key={i} className="text-xs text-muted-foreground">{desc}</p>
                        ))}
                      </div>
                      {d.nextAction && (
                        <p className="text-xs text-primary mt-1.5">Next: {d.nextAction}</p>
                      )}
                    </div>
                    <span className={`inline-block h-2.5 w-2.5 rounded-full shrink-0 mt-1 ${healthDot[d.health] || "bg-muted-foreground"}`} />
                  </div>
                );
              })}
            </div>
          </div>
        );
      })()}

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
