import { Check, Clock, Circle } from "lucide-react";
import { useApiData } from "@/hooks/useApiData";
import { PlaybookCalloutGroup, type PlaybookPattern } from "@/components/PlaybookCallout";
import type { ClientApiResponse, DeploymentPhase, DeploymentRisk } from "@/types/client";

/** Maps API phase status strings to normalized keys */
function normalizeStatus(status: string): string {
  const s = status.toUpperCase();
  if (s.includes("COMPLETE")) return "complete";
  if (s.includes("PROGRESS")) return "in-progress";
  return "planned";
}

const statusIcon: Record<string, React.ReactNode> = {
  complete: <Check className="h-4 w-4 text-success" />,
  "in-progress": <Clock className="h-4 w-4 text-warning" />,
  planned: <Circle className="h-4 w-4 text-muted-foreground" />,
};

/** Timeline dot border colors per status */
const timelineDot: Record<string, string> = {
  complete: "border-success bg-success/10",
  "in-progress": "border-warning bg-warning/10",
  planned: "border-border bg-card",
};

/** Vertical connecting bar colors per status */
const timelineBar: Record<string, string> = {
  complete: "bg-success/40",
  "in-progress": "bg-warning/40",
  planned: "bg-border",
};

const riskColor: Record<string, string> = {
  Critical: "badge-blocking", High: "badge-blocking", Medium: "badge-degrading", Low: "badge-minor",
};

const riskStatusColor: Record<string, string> = {
  Active: "badge-at-risk", Mitigated: "badge-phase2", Resolved: "badge-phase2",
  Monitoring: "badge-phase1", Planned: "badge-minor",
};

/** Extracts the first matching status word from a compound status string */
function extractRiskStatus(s: string): string {
  for (const key of Object.keys(riskStatusColor)) {
    if (s.includes(key)) return key;
  }
  return s;
}

/** Match deployment patterns to a client by name in source or sector keywords in appliesWhen */
function matchDeploymentPatterns(
  clientName: string,
  clientSector: string,
  patterns: PlaybookPattern[],
): PlaybookPattern[] {
  const nameLower = clientName.toLowerCase();
  const sectorLower = clientSector.toLowerCase();
  // Extract keywords from sector (e.g. "MEP Engineering" → ["mep", "engineering"])
  const sectorWords = sectorLower.split(/[\s,—–-]+/).filter((w) => w.length > 2);

  return patterns.filter((p) => {
    const srcMatch = p.source?.toLowerCase().includes(nameLower);
    const appliesWhenLower = (p.appliesWhen || "").toLowerCase();
    // Match if any sector keyword appears in appliesWhen, or if appliesWhen is generic ("any")
    const typeMatch = appliesWhenLower.includes("any")
      || sectorWords.some((w) => appliesWhenLower.includes(w));
    return srcMatch || typeMatch;
  });
}

const EMPTY_PLAYBOOK = { deploymentPatterns: [], resolutionPatterns: [] };

function Placeholder({ section }: { section: string }) {
  return (
    <div className="rounded-lg border border-border bg-card p-8 text-center">
      <p className="text-sm text-muted-foreground italic">Not yet completed. Run the corresponding slash command to populate {section}.</p>
    </div>
  );
}

export function ClientDeploymentPlanTab({ client }: { client: ClientApiResponse }) {
  const { data: playbook } = useApiData<{ deploymentPatterns: PlaybookPattern[]; resolutionPatterns: PlaybookPattern[] }>("/api/playbook", EMPTY_PLAYBOOK);
  const matchedPatterns = matchDeploymentPatterns(
    client.name,
    client.profile?.sector || "",
    [...(playbook.deploymentPatterns || []), ...(playbook.resolutionPatterns || [])],
  );

  const dp = client.deploymentPlan;
  if (!dp) return <Placeholder section="Deployment Plan" />;

  // API returns method as object { name, rationale } or the old string format
  const methodName = typeof dp.method === "object" ? dp.method.name : dp.method;
  const methodRationale = typeof dp.method === "object" ? dp.method.rationale : "";
  const phases = dp.phases || [];
  const risks = dp.riskRegister || [];

  return (
    <div className="space-y-6">
      {/* Playbook Insights — matched patterns for this client's deployment */}
      <PlaybookCalloutGroup patterns={matchedPatterns} label="Playbook Insights" />

      {/* Method */}
      <div className="rounded-lg border border-border bg-card p-5">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2">Deployment Method</h3>
        <p className="text-lg font-semibold text-foreground">{methodName}</p>
        {methodRationale && <p className="text-sm text-muted-foreground mt-2">{methodRationale}</p>}
      </div>

      {/* Phase Timeline */}
      {phases.length > 0 && (
        <div className="rounded-lg border border-border bg-card p-5">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-4">Phase Details</h3>
          <div className="relative">
            {phases.map((phase: DeploymentPhase, i: number) => {
              const ns = normalizeStatus(phase.status);
              const items = phase.features || [];
              const isLast = i === phases.length - 1;

              return (
                <div key={i} className="flex gap-4">
                  {/* Timeline rail — icon + connecting line */}
                  <div className="flex flex-col items-center shrink-0">
                    <div className={`flex items-center justify-center h-8 w-8 rounded-full border-2 ${timelineDot[ns]}`}>
                      {statusIcon[ns]}
                    </div>
                    {!isLast && (
                      <div className={`w-0.5 flex-1 min-h-[24px] ${timelineBar[ns]}`} />
                    )}
                  </div>

                  {/* Phase content */}
                  <div className={`pb-6 flex-1 ${isLast ? "pb-0" : ""}`}>
                    <div className="flex items-center gap-3 mb-1">
                      <span className="text-sm font-semibold text-foreground">{phase.phase}</span>
                      {(phase.timeline || phase.duration) && (
                        <span className="text-[11px] font-mono text-muted-foreground">{phase.timeline || phase.duration}</span>
                      )}
                    </div>
                    {items.length > 0 && (
                      <ul className="space-y-1 mt-1.5">
                        {items.map((f: string, j: number) => (
                          <li key={j} className="text-xs text-muted-foreground flex items-start gap-1.5">
                            <span className="mt-0.5">•</span>{f}
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Risk Register */}
      {risks.length > 0 && (
        <div className="rounded-lg border border-border bg-card">
          <div className="px-5 py-4 border-b border-border"><h3 className="text-sm font-semibold text-foreground">Risk Register</h3></div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead><tr className="border-b border-border text-muted-foreground text-xs uppercase tracking-wider">
                <th className="text-left px-5 py-3 font-medium">Date Logged</th>
                <th className="text-left px-3 py-3 font-medium">Risk</th>
                <th className="text-left px-3 py-3 font-medium">Likelihood</th>
                <th className="text-left px-3 py-3 font-medium">Impact</th>
                <th className="text-left px-3 py-3 font-medium">Mitigation</th>
                <th className="text-left px-3 py-3 font-medium">Status</th>
              </tr></thead>
              <tbody>{risks.map((r: DeploymentRisk, i: number) => {
                const st = extractRiskStatus(r.status);
                return (
                  <tr key={i} className="border-b border-border last:border-0">
                    <td className="px-5 py-3 font-mono text-xs text-muted-foreground whitespace-nowrap">{r.dateLogged || "—"}</td>
                    <td className="px-3 py-3 text-foreground">{r.risk}</td>
                    <td className="px-3 py-3"><span className={`text-[11px] font-mono px-2 py-1 rounded ${riskColor[r.likelihood] || "badge-minor"}`}>{r.likelihood}</span></td>
                    <td className="px-3 py-3"><span className={`text-[11px] font-mono px-2 py-1 rounded ${riskColor[r.impact] || "badge-minor"}`}>{r.impact}</span></td>
                    <td className="px-3 py-3 text-muted-foreground">{r.mitigation}</td>
                    <td className="px-3 py-3"><span className={`text-[11px] font-mono px-2 py-1 rounded ${riskStatusColor[st] || "badge-minor"}`}>{r.status}</span></td>
                  </tr>
                );
              })}</tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
