import { Layout } from "@/components/Layout";
import { useNavigate } from "react-router-dom";
import { Users, AlertTriangle } from "lucide-react";
import { useApiData } from "@/hooks/useApiData";
import { Card, CardContent } from "@/components/ui/card";
import { ContractValueChart } from "@/components/charts/ContractValueChart";
import { AdoptionGrowthChart } from "@/components/charts/AdoptionGrowthChart";

/** Shape returned by GET /api/clients */
interface ClientSummary {
  client: string;
  slug: string;
  sector: string;
  stage: string;
  health: string;
  contract: string;
  users: string;
  adoption: number | null;
  openIssues: number;
  hasBlocking: boolean;
  nextAction: string;
}

const stageClass: Record<string, string> = {
  "Phase 2": "badge-phase2",
  "Phase 1": "badge-phase1",
  "Intake": "badge-intake",
  "At Risk": "badge-at-risk",
  "Active Deployment": "badge-phase2",
};

const healthLabel: Record<string, { dot: string; text: string }> = {
  green: { dot: "bg-success", text: "Healthy" },
  red: { dot: "bg-destructive", text: "At Risk" },
  amber: { dot: "bg-warning", text: "Attention" },
};

export default function ClientList() {
  const navigate = useNavigate();
  const { data: clients, loading } = useApiData<ClientSummary[]>("/api/clients", []);

  if (loading) {
    return (
      <Layout>
        <div className="mb-8">
          <h1 className="text-2xl font-semibold text-foreground">Clients</h1>
          <p className="text-sm text-muted-foreground mt-1">All deployment clients</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="h-48 bg-secondary rounded-lg animate-pulse" />
          ))}
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="mb-8">
        <h1 className="text-2xl font-semibold text-foreground">Clients</h1>
        <p className="text-sm text-muted-foreground mt-1">
          {clients.length} deployment{clients.length !== 1 ? "s" : ""} in pipeline
        </p>
      </div>

      {clients.length === 0 ? (
        <div className="text-center py-20 text-muted-foreground">
          <Users className="h-10 w-10 mx-auto mb-3 opacity-40" />
          <p className="text-lg font-medium">No clients yet</p>
          <p className="text-sm mt-1">Run /Start to create your first client file.</p>
        </div>
      ) : (
        <>
          {/* Summary charts — two-column, stacks on mobile */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
            <ContractValueChart clients={clients} />
            <AdoptionGrowthChart />
          </div>

          {/* Client cards — compact layout */}
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
            {clients.map((c) => {
              const h = healthLabel[c.health] || healthLabel.green;
              return (
                <Card
                  key={c.slug}
                  onClick={() => navigate(`/clients/${c.slug}`)}
                  className="cursor-pointer hover:border-primary/40 transition-colors"
                >
                  <CardContent className="p-4">
                    {/* Name + health */}
                    <div className="flex items-center justify-between gap-2 mb-3">
                      <div className="min-w-0">
                        <h3 className="text-sm font-semibold text-foreground truncate">{c.client}</h3>
                        <span className="text-[10px] font-mono text-muted-foreground px-1.5 py-0.5 rounded bg-secondary">
                          {c.sector}
                        </span>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <span className={`inline-block h-2 w-2 rounded-full ${h.dot}`} />
                        <span className="text-[10px] font-mono text-muted-foreground">{h.text}</span>
                      </div>
                    </div>

                    {/* Stage + contract */}
                    <div className="flex items-center justify-between mb-3">
                      <span className={`text-[10px] font-mono font-medium px-2 py-0.5 rounded ${stageClass[c.stage] || "badge-intake"}`}>
                        {c.stage}
                      </span>
                      <span className="font-mono text-xs text-foreground">{c.contract}</span>
                    </div>

                    {/* Metrics row */}
                    <div className="grid grid-cols-3 gap-2 pt-2.5 border-t border-border">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] uppercase tracking-wider text-muted-foreground">Users</span>
                        <span className="font-mono text-xs text-foreground">{c.users}</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] uppercase tracking-wider text-muted-foreground">Adopt</span>
                        <span className="font-mono text-xs text-foreground">
                          {c.adoption !== null ? `${c.adoption}%` : "—"}
                        </span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] uppercase tracking-wider text-muted-foreground">Issues</span>
                        <span className={`font-mono text-xs ${c.hasBlocking ? "text-destructive font-medium" : "text-foreground"}`}>
                          {c.openIssues}
                          {c.hasBlocking && <AlertTriangle className="inline h-3 w-3 ml-1 -mt-0.5" />}
                        </span>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </>
      )}
    </Layout>
  );
}
