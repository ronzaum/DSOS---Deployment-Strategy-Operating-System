import { Layout } from "@/components/Layout";
import { useApiData } from "@/hooks/useApiData";
import { FALLBACK_INTAKE } from "@/data/fallbacks";
import { Badge } from "@/components/ui/badge";

// --- Types ----------------------------------------------------------------

interface Signal {
  date: string;
  client: string;
  inputType: string;
  items: number;
  covered: number;
  gaps: number;
  pushStatus: string;
  signalFile: string;
  pushed: boolean;
}

interface PatternCoverage {
  alreadyCovered: number;
  productGaps: number;
  configFixes: number;
  knowledgeGaps: number;
  outOfScope: number;
}

interface PatternEntry {
  date: string;
  signals: string;
  patterns: string[];
  coverage: PatternCoverage;
}

interface IntakeStats {
  totalSignals: number;
  unpushed: number;
  totalItems: number;
  totalCovered: number;
  totalGaps: number;
}

interface IntakeData {
  stats: IntakeStats;
  signals: Signal[];
  patterns: PatternEntry[];
}

// --- Helpers --------------------------------------------------------------

function pushBadge(status: string) {
  if (status.startsWith("pushed")) {
    const date = status.replace("pushed-", "");
    return (
      <span className="inline-flex items-center gap-1 text-xs font-mono text-success">
        <span className="h-1.5 w-1.5 rounded-full bg-success inline-block" />
        pushed {date}
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 text-xs font-mono text-amber-400">
      <span className="h-1.5 w-1.5 rounded-full bg-amber-400 inline-block" />
      unpushed
    </span>
  );
}

// --- Page -----------------------------------------------------------------

export default function Intake() {
  const { data, loading } = useApiData<IntakeData>("/api/intake", FALLBACK_INTAKE);
  const { stats, signals, patterns } = data;

  return (
    <Layout>
      <div className="space-y-8">

        {/* Header */}
        <div>
          <h1 className="text-2xl font-semibold text-foreground">Intake</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Client signals processed by <code className="font-mono text-xs">/intake</code> and packaged by <code className="font-mono text-xs">/intake-push</code>.
            Updates live as commands run.
          </p>
        </div>

        {/* Stat cards */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
          <StatCard label="Signals" value={stats.totalSignals} />
          <StatCard label="Unpushed" value={stats.unpushed} highlight={stats.unpushed > 0} />
          <StatCard label="Total items" value={stats.totalItems} />
          <StatCard label="Already covered" value={stats.totalCovered} />
          <StatCard label="Gaps" value={stats.totalGaps} />
        </div>

        {/* Signals index */}
        <section>
          <h2 className="text-sm font-semibold text-foreground mb-3 uppercase tracking-wider">
            Signals
          </h2>
          {loading && signals.length === 0 ? (
            <p className="text-sm text-muted-foreground">Loading…</p>
          ) : signals.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              No signals yet. Run <code className="font-mono text-xs">/intake</code> to process a client signal.
            </p>
          ) : (
            <div className="rounded-md border border-border overflow-hidden">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border bg-secondary/50 text-left">
                    <Th>Date</Th>
                    <Th>Client</Th>
                    <Th>Type</Th>
                    <Th className="text-right">Items</Th>
                    <Th className="text-right">Covered</Th>
                    <Th className="text-right">Gaps</Th>
                    <Th>Status</Th>
                  </tr>
                </thead>
                <tbody>
                  {signals.map((s, i) => (
                    <tr
                      key={i}
                      className="border-b border-border last:border-0 hover:bg-secondary/30 transition-colors"
                    >
                      <Td className="font-mono text-xs text-muted-foreground">{s.date}</Td>
                      <Td className="font-medium text-foreground">{s.client}</Td>
                      <Td className="text-muted-foreground capitalize">{s.inputType}</Td>
                      <Td className="text-right font-mono">{s.items}</Td>
                      <Td className="text-right font-mono text-success">{s.covered}</Td>
                      <Td className="text-right font-mono text-destructive">{s.gaps}</Td>
                      <Td>{pushBadge(s.pushStatus)}</Td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        {/* Patterns */}
        <section>
          <h2 className="text-sm font-semibold text-foreground mb-3 uppercase tracking-wider">
            Cross-Client Patterns
          </h2>
          {patterns.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              No push entries yet. Run <code className="font-mono text-xs">/intake-push</code> to generate patterns.
            </p>
          ) : (
            <div className="space-y-4">
              {patterns.map((entry, i) => (
                <div key={i} className="rounded-md border border-border bg-card p-4 space-y-3">
                  {/* Push header */}
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <p className="font-mono text-xs text-muted-foreground">{entry.date}</p>
                      <p className="text-sm text-foreground mt-0.5">{entry.signals}</p>
                    </div>
                    {/* Coverage pills */}
                    <div className="flex flex-wrap gap-1.5 justify-end">
                      <CovPill label="gaps" value={entry.coverage.productGaps} color="destructive" />
                      <CovPill label="covered" value={entry.coverage.alreadyCovered} color="success" />
                      <CovPill label="config" value={entry.coverage.configFixes} color="primary" />
                    </div>
                  </div>

                  {/* Pattern bullets */}
                  <ul className="space-y-1.5">
                    {entry.patterns.map((p, j) => (
                      <li key={j} className="flex items-start gap-2 text-sm text-muted-foreground">
                        <span className="mt-1.5 h-1 w-1 rounded-full bg-primary shrink-0" />
                        {p}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          )}
        </section>

      </div>
    </Layout>
  );
}

// --- Sub-components -------------------------------------------------------

function StatCard({ label, value, highlight }: { label: string; value: number; highlight?: boolean }) {
  return (
    <div className="rounded-md border border-border bg-card p-4">
      <p className="text-xs text-muted-foreground uppercase tracking-wider">{label}</p>
      <p className={`text-2xl font-semibold mt-1 ${highlight ? "text-amber-400" : "text-foreground"}`}>
        {value}
      </p>
    </div>
  );
}

function CovPill({ label, value, color }: { label: string; value: number; color: string }) {
  const colorMap: Record<string, string> = {
    destructive: "bg-destructive/15 text-destructive border-destructive/30",
    success:     "bg-success/15 text-success border-success/30",
    primary:     "bg-primary/15 text-primary border-primary/30",
  };
  return (
    <span className={`inline-flex items-center gap-1 text-xs font-mono px-1.5 py-0.5 rounded border ${colorMap[color] ?? ""}`}>
      {value} {label}
    </span>
  );
}

function Th({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return (
    <th className={`px-3 py-2 text-xs font-medium text-muted-foreground ${className}`}>
      {children}
    </th>
  );
}

function Td({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return (
    <td className={`px-3 py-2.5 ${className}`}>
      {children}
    </td>
  );
}
