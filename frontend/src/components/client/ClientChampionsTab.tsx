import { Star } from "lucide-react";
import type { ClientApiResponse, ClientChampion } from "@/types/client";

const engagementClass: Record<string, string> = {
  High: "badge-phase2",
  Medium: "badge-phase1",
  Low: "badge-at-risk",
  Active: "badge-phase2",
  Passive: "badge-minor",
};

function Placeholder() {
  return (
    <div className="rounded-lg border border-border bg-card p-8 text-center">
      <p className="text-sm text-muted-foreground italic">No champions identified yet.</p>
    </div>
  );
}

export function ClientChampionsTab({ client }: { client: ClientApiResponse }) {
  const champions = client.champions || [];

  if (champions.length === 0) return <Placeholder />;

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {champions.map((c: ClientChampion, i: number) => {
          const engKey = c.engagement?.split(" ")[0]?.trim() || "Medium";
          return (
            <div key={i} className="rounded-lg border border-border bg-card p-5">
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-2">
                  <Star className="h-4 w-4 text-warning" />
                  <div>
                    <h4 className="text-sm font-semibold text-foreground">{c.name}</h4>
                    <p className="text-xs text-muted-foreground mt-0.5">{c.role}</p>
                  </div>
                </div>
                {c.engagement && (
                  <span className={`text-[10px] font-mono px-2 py-1 rounded shrink-0 ml-2 ${engagementClass[engKey] || "badge-minor"}`}>
                    {engKey}
                  </span>
                )}
              </div>

              <div className="space-y-2 text-sm">
                {c.adoptionSignal && (
                  <div>
                    <span className="text-xs text-muted-foreground">Adoption Signal:</span>
                    <p className="text-xs text-foreground mt-0.5">{c.adoptionSignal}</p>
                  </div>
                )}
                {c.influence && (
                  <div>
                    <span className="text-xs text-muted-foreground">Influence:</span>
                    <p className="text-xs text-foreground mt-0.5">{c.influence}</p>
                  </div>
                )}
                {c.notes && (
                  <div>
                    <span className="text-xs text-muted-foreground">Notes:</span>
                    <p className="text-xs text-foreground mt-0.5">{c.notes}</p>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Playbook Contributions from Champions */}
      {client.playbookContributions && client.playbookContributions.length > 0 && (
        <div className="rounded-lg border border-primary/30 bg-primary/5 p-5">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-primary mb-3">Playbook Contributions</h3>
          <div className="space-y-2">
            {client.playbookContributions.map((c, i) => (
              <div key={i} className="flex gap-3">
                <span className="text-xs font-mono text-muted-foreground shrink-0 mt-0.5">{c.date}</span>
                <p className="text-xs text-foreground">{c.description}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
