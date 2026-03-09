import { Star } from "lucide-react";
import type { ClientApiResponse, ClientStakeholder, ClientChampion } from "@/types/client";

/** Map text trust levels to a numeric score 1–5 for the bar display */
function trustToNumber(level: string | number): number {
  if (typeof level === "number") return level;
  const s = String(level).toLowerCase();
  if (s.includes("very high") || s === "5") return 5;
  if (s.includes("high")) return 4;
  if (s.includes("medium-high")) return 4;
  if (s.includes("medium")) return 3;
  if (s.includes("low")) return 2;
  return 3;
}

const priorityBadgeClass: Record<string, string> = {
  Critical: "badge-blocking",
  High: "badge-phase1",
  Medium: "badge-minor",
  Low: "badge-minor",
  Primary: "badge-blocking",
  Secondary: "badge-phase1",
};

/** Single stakeholder person card */
function StakeholderCard({ s }: { s: ClientStakeholder }) {
  const trust = trustToNumber(s.trustLevel);
  const priorityKey = s.priority?.split(" ")[0]?.replace("—", "").trim() || "Medium";
  // Prefer communicationStyle, fall back to commStyle — never render both
  const comm = s.communicationStyle || s.commStyle;

  return (
    <div className="rounded-lg border border-border bg-card p-5">
      <div className="flex items-start justify-between mb-3">
        <div>
          <h4 className="text-sm font-semibold text-foreground">{s.name}</h4>
          <p className="text-xs text-muted-foreground mt-0.5">{s.role}</p>
        </div>
        <span className={`text-[10px] font-mono px-2 py-1 rounded shrink-0 ml-2 ${priorityBadgeClass[priorityKey] || "badge-minor"}`}>
          {priorityKey}
        </span>
      </div>

      {/* Trust level bar — 5 segments, colour by score */}
      <div className="mb-3">
        <span className="text-xs text-muted-foreground">Trust Level: {s.trustLevel}</span>
        <div className="flex gap-1 mt-1.5">
          {[1, 2, 3, 4, 5].map((level) => (
            <div
              key={level}
              className={`h-2 flex-1 rounded-sm ${
                level <= trust
                  ? trust <= 2 ? "bg-destructive" : trust <= 3 ? "bg-warning" : "bg-success"
                  : "bg-secondary"
              }`}
            />
          ))}
        </div>
      </div>

      <div className="space-y-2">
        {comm && (
          <div>
            <span className="text-xs text-muted-foreground">Communication:</span>{" "}
            <span className="text-xs text-foreground">{comm}</span>
          </div>
        )}
        {s.notes && (
          <div>
            <span className="text-xs text-muted-foreground">Notes:</span>{" "}
            <span className="text-xs text-foreground">{s.notes}</span>
          </div>
        )}
      </div>
    </div>
  );
}

/** Champion card — same structure as stakeholder but with star icon + green Champion badge */
function ChampionCard({ c }: { c: ClientChampion }) {
  // Champions may not have a trust level — default to 0 (empty bar) if absent
  const trust = c.trustLevel !== undefined ? trustToNumber(c.trustLevel as string | number) : 0;
  const comm = (c as unknown as ClientStakeholder).communicationStyle || (c as unknown as ClientStakeholder).commStyle;

  return (
    <div className="rounded-lg border border-border bg-card p-5">
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-2">
          <Star className="h-4 w-4 text-warning shrink-0" />
          <div>
            <h4 className="text-sm font-semibold text-foreground">{c.name}</h4>
            <p className="text-xs text-muted-foreground mt-0.5">{c.role}</p>
          </div>
        </div>
        {/* Green Champion badge replaces the priority badge */}
        <span className="text-[10px] font-mono px-2 py-1 rounded shrink-0 ml-2 badge-phase2">Champion</span>
      </div>

      {/* Only render trust bar if a trust level is actually present */}
      {c.trustLevel !== undefined && (
        <div className="mb-3">
          <span className="text-xs text-muted-foreground">Trust Level: {String(c.trustLevel)}</span>
          <div className="flex gap-1 mt-1.5">
            {[1, 2, 3, 4, 5].map((level) => (
              <div
                key={level}
                className={`h-2 flex-1 rounded-sm ${
                  level <= trust
                    ? trust <= 2 ? "bg-destructive" : trust <= 3 ? "bg-warning" : "bg-success"
                    : "bg-secondary"
                }`}
              />
            ))}
          </div>
        </div>
      )}

      <div className="space-y-2">
        {comm && (
          <div>
            <span className="text-xs text-muted-foreground">Communication:</span>{" "}
            <span className="text-xs text-foreground">{comm}</span>
          </div>
        )}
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
}

function Placeholder() {
  return (
    <div className="rounded-lg border border-border bg-card p-8 text-center">
      <p className="text-sm text-muted-foreground italic">No people recorded yet. Run the corresponding slash command to populate.</p>
    </div>
  );
}

export function ClientPeopleTab({ client }: { client: ClientApiResponse }) {
  const stakeholders = client.stakeholderMap || [];
  const champions = client.champions || [];
  const hasAny = stakeholders.length > 0 || champions.length > 0;

  if (!hasAny) return <Placeholder />;

  return (
    <div className="space-y-8">
      {/* Stakeholders section */}
      {stakeholders.length > 0 && (
        <section>
          <h3 className="text-xs font-mono uppercase tracking-wider text-muted-foreground mb-3">Stakeholders</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {stakeholders.map((s: ClientStakeholder, i: number) => (
              <StakeholderCard key={i} s={s} />
            ))}
          </div>
        </section>
      )}

      {/* Champions section */}
      {champions.length > 0 && (
        <section>
          <h3 className="text-xs font-mono uppercase tracking-wider text-muted-foreground mb-3">Champions</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {champions.map((c: ClientChampion, i: number) => (
              <ChampionCard key={i} c={c} />
            ))}
          </div>
        </section>
      )}

      {/* Playbook Contributions — shown at bottom if present */}
      {client.playbookContributions && client.playbookContributions.length > 0 && (
        <div className="rounded-lg border border-primary/30 bg-primary/5 p-5">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-primary mb-3">Playbook Contributions</h3>
          <div className="space-y-2">
            {client.playbookContributions.map((contrib, i) => (
              <div key={i} className="flex gap-3">
                <span className="text-xs font-mono text-muted-foreground shrink-0 mt-0.5">{contrib.date}</span>
                <p className="text-xs text-foreground">{contrib.description}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
