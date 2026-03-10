import { Layout } from "@/components/Layout";
import { useState, useMemo } from "react";
import { Link } from "react-router-dom";
import { ChevronDown, ChevronRight, CheckCircle2, XCircle, BookOpen, Search } from "lucide-react";
import { useApiData } from "@/hooks/useApiData";
import { FALLBACK_PLAYBOOK } from "@/data/fallbacks";

/** Map known client names to their route slugs */
const CLIENT_SLUGS: Record<string, string> = {
  "Syska Hennessy": "syska_hennessy",
  "Syska": "syska_hennessy",
  "GPD Group": "gpd_group",
  "GPD": "gpd_group",
  "Auld & White": "auld_white",
  "AWC": "auld_white",
  "Four Creeks": "4creeks",
  "4Creeks": "4creeks",
  "SJB": "sjb",
};

/** Unified pattern shape after merging deployment + resolution patterns */
interface PlaybookPattern {
  name: string;
  type: "Do" | "Don't";
  category: string;
  source: string;
  date: string;
  learning: string;
  actionable: string;
  confidence: string;
  confidenceLevel: string;
}

/**
 * Extract date from a source string like "Syska Hennessy | 2025-12-18"
 */
function extractDate(source: string): string {
  const pipeIdx = source.indexOf("|");
  if (pipeIdx === -1) return "";
  return source.slice(pipeIdx + 1).trim();
}

/**
 * Extract client names from a source string, stripping date and issue refs
 */
function extractClientNames(source: string): string[] {
  const pipeIdx = source.indexOf("|");
  const clientPart = pipeIdx !== -1 ? source.slice(0, pipeIdx).trim() : source.trim();
  return clientPart
    .split(",")
    .map((s) => s.trim())
    .map((s) => {
      // Strip "ISSUE-XXX" suffixes from resolution pattern sources
      const issueIdx = s.indexOf("ISSUE-");
      return issueIdx !== -1 ? s.slice(0, issueIdx).trim() : s;
    })
    .filter(Boolean);
}

/**
 * Parse confidence string like "High (Syska Hennessy: evidence...)" into level + evidence
 */
function parseConfidence(conf: string): { level: string; evidence: string } {
  const parenIdx = conf.indexOf("(");
  const level = parenIdx !== -1 ? conf.slice(0, parenIdx).trim() : conf.trim();
  const evidence =
    parenIdx !== -1
      ? conf.slice(parenIdx + 1, conf.lastIndexOf(")")).trim()
      : "";
  return { level: level || "Medium", evidence };
}

interface DeploymentPatternRaw {
  name: string;
  type?: string;
  source?: string;
  confidence?: string;
  pattern?: string;
  detail?: string;
  recommendedAction?: string;
  appliesWhen?: string;
}

interface ResolutionPatternRaw {
  name: string;
  type?: string;
  category?: string;
  source?: string;
  confidence?: string;
  rootCause?: string;
  resolutionThatWorks?: string;
  resolutionThatFailed?: string;
  prevention?: string;
  pattern?: string;
}

interface PlaybookResponse {
  deploymentPatterns: DeploymentPatternRaw[];
  resolutionPatterns: ResolutionPatternRaw[];
}

/**
 * Merge deployment + resolution patterns into a unified list with categories
 */
function mergePatterns(
  deploymentPatterns: DeploymentPatternRaw[],
  resolutionPatterns: ResolutionPatternRaw[]
): PlaybookPattern[] {
  const merged: PlaybookPattern[] = [];

  // Deployment patterns → category "Deployment"
  for (const p of deploymentPatterns) {
    const { level } = parseConfidence(p.confidence || "Medium");
    merged.push({
      name: p.name,
      type: (p.type || "Do") as "Do" | "Don't",
      category: "Deployment",
      source: p.source || "",
      date: extractDate(p.source || ""),
      learning: p.pattern || p.detail || "",
      actionable: p.recommendedAction || p.appliesWhen || "",
      confidence: p.confidence || "Medium",
      confidenceLevel: level,
    });
  }

  // Resolution patterns → keep their parsed category
  for (const p of resolutionPatterns) {
    const { level } = parseConfidence(p.confidence || "Medium");
    // Build learning from root cause + resolution narrative
    const learningParts = [p.rootCause, p.resolutionThatWorks, p.prevention].filter(Boolean);
    const learning = learningParts.length > 0 ? learningParts.join("\n\n") : p.pattern || "";
    // Actionable: resolution that works (for Do) or resolution that failed (for Don't)
    const actionable =
      p.type === "Don't"
        ? p.resolutionThatFailed || p.prevention || ""
        : p.resolutionThatWorks || p.prevention || "";

    merged.push({
      name: p.name,
      type: (p.type || "Do") as "Do" | "Don't",
      category: p.category || "General",
      source: p.source || "",
      date: extractDate(p.source || ""),
      learning,
      actionable,
      confidence: p.confidence || "Medium",
      confidenceLevel: level,
    });
  }

  return merged;
}

/**
 * Collect unique client names across all patterns for the summary stats
 */
function countContributingClients(patterns: PlaybookPattern[]): number {
  const clients = new Set<string>();
  for (const p of patterns) {
    for (const name of extractClientNames(p.source)) {
      clients.add(name);
    }
  }
  return clients.size;
}

/**
 * Find the most recent date across all patterns
 */
function latestDate(patterns: PlaybookPattern[]): string {
  let latest = "";
  for (const p of patterns) {
    if (p.date && p.date > latest) latest = p.date;
  }
  return latest;
}

/** Renders client names as links */
function OriginLine({ source }: { source: string }) {
  if (!source) return null;
  const clientNames = extractClientNames(source);
  const date = extractDate(source);

  return (
    <div className="text-xs text-muted-foreground">
      <span className="opacity-60">Origin:</span>{" "}
      {clientNames.map((name, i) => {
        const slug = CLIENT_SLUGS[name];
        return (
          <span key={name}>
            {i > 0 && ", "}
            {slug ? (
              <Link
                to={`/clients/${slug}`}
                className="hover:underline"
                style={{ color: "hsl(var(--playbook))" }}
              >
                {name}
              </Link>
            ) : (
              <span>{name}</span>
            )}
          </span>
        );
      })}
      {date && <span className="ml-2 opacity-50">· {date}</span>}
    </div>
  );
}

/** Single pattern card with playbook blue accents */
function PatternCard({ pattern }: { pattern: PlaybookPattern }) {
  const [expanded, setExpanded] = useState(false);
  const isDo = pattern.type === "Do";
  const { level, evidence } = parseConfidence(pattern.confidence);

  return (
    <div
      className="rounded-lg border bg-card p-5 transition-colors"
      style={{
        borderColor: "hsl(var(--playbook) / 0.25)",
        borderLeftWidth: "3px",
        borderLeftColor: isDo ? "hsl(var(--success))" : "hsl(var(--destructive))",
      }}
    >
      {/* Header: name + type badge + confidence */}
      <div className="flex items-start justify-between gap-2 mb-2">
        <div className="flex items-center gap-2 min-w-0">
          {isDo ? (
            <CheckCircle2 className="h-4 w-4 shrink-0 text-green-500" />
          ) : (
            <XCircle className="h-4 w-4 shrink-0 text-red-500" />
          )}
          <h4 className="text-sm font-semibold text-foreground truncate">{pattern.name}</h4>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <span
            className="text-[10px] font-mono px-2 py-0.5 rounded"
            style={{
              background: isDo ? "hsl(var(--success) / 0.15)" : "hsl(var(--destructive) / 0.15)",
              color: isDo ? "hsl(var(--success))" : "hsl(var(--destructive))",
              border: `1px solid ${isDo ? "hsl(var(--success) / 0.3)" : "hsl(var(--destructive) / 0.3)"}`,
            }}
          >
            {isDo ? "Do this" : "Avoid this"}
          </span>
          <span className="badge-playbook text-[10px] font-mono px-2 py-0.5 rounded">
            {level}
          </span>
        </div>
      </div>

      {/* Origin line */}
      <OriginLine source={pattern.source} />

      {/* Evidence note */}
      {evidence && (
        <p className="text-[10px] text-muted-foreground mt-1 italic">{evidence}</p>
      )}

      {/* Expand toggle */}
      <button
        onClick={() => setExpanded(!expanded)}
        className="flex items-center gap-1 text-xs mt-3 transition-colors"
        style={{ color: "hsl(var(--playbook))" }}
      >
        {expanded ? (
          <ChevronDown className="h-3 w-3" />
        ) : (
          <ChevronRight className="h-3 w-3" />
        )}
        {expanded ? "Collapse" : "View learning"}
      </button>

      {/* Expanded detail: learning + actionable takeaway */}
      {expanded && (
        <div className="mt-3 space-y-3">
          {pattern.learning && (
            <div>
              <p className="text-[10px] uppercase tracking-wider text-muted-foreground font-medium mb-1">
                Learning
              </p>
              <p className="text-sm text-muted-foreground leading-relaxed whitespace-pre-line">
                {pattern.learning}
              </p>
            </div>
          )}
          {pattern.actionable && (
            <div
              className="rounded-md px-3 py-2"
              style={{
                background: "hsl(var(--playbook) / 0.06)",
                borderLeft: `2px solid ${isDo ? "hsl(var(--success) / 0.5)" : "hsl(var(--destructive) / 0.5)"}`,
              }}
            >
              <p className="text-[10px] uppercase tracking-wider font-medium mb-0.5" style={{ color: isDo ? "hsl(var(--success))" : "hsl(var(--destructive))" }}>
                {isDo ? "Do this" : "Avoid this"}
              </p>
              <p className="text-sm text-foreground/80 leading-relaxed">
                {pattern.actionable}
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

/** Summary stat box with playbook blue accent */
function StatBox({ label, value }: { label: string; value: string | number }) {
  return (
    <div
      className="rounded-lg px-4 py-3 border"
      style={{
        borderColor: "hsl(var(--playbook) / 0.2)",
        background: "hsl(var(--playbook) / 0.04)",
      }}
    >
      <p
        className="text-lg font-semibold font-mono"
        style={{ color: "hsl(var(--playbook))" }}
      >
        {value}
      </p>
      <p className="text-[11px] text-muted-foreground">{label}</p>
    </div>
  );
}

export default function Playbook() {
  const [search, setSearch] = useState("");
  const { data: playbook, loading } = useApiData<PlaybookResponse>("/api/playbook", FALLBACK_PLAYBOOK);

  // All hooks called before any conditional return (React rules of hooks)
  const allPatterns = useMemo(
    () => mergePatterns(playbook?.deploymentPatterns || [], playbook?.resolutionPatterns || []),
    [playbook]
  );

  const filteredPatterns = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return allPatterns;
    return allPatterns.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.source.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.learning.toLowerCase().includes(q) ||
        p.actionable.toLowerCase().includes(q)
    );
  }, [allPatterns, search]);

  const grouped = useMemo(() => {
    const groups: Record<string, PlaybookPattern[]> = {};
    for (const p of filteredPatterns) {
      if (!groups[p.category]) groups[p.category] = [];
      groups[p.category].push(p);
    }
    const order = ["Deployment", "Adoption Blockers", "Integration Failures", "Commercial Risks", "Feature Gaps"];
    const sortedKeys = [
      ...order.filter((k) => groups[k]),
      ...Object.keys(groups).filter((k) => !order.includes(k)),
    ];
    return sortedKeys.map((key) => ({ category: key, patterns: groups[key] }));
  }, [filteredPatterns]);

  const totalPatterns = allPatterns.length;
  const clientCount = useMemo(() => countContributingClients(allPatterns), [allPatterns]);
  const latest = useMemo(() => latestDate(allPatterns), [allPatterns]);

  if (loading) {
    return (
      <Layout>
        <div className="animate-pulse space-y-6">
          <div className="h-8 bg-secondary rounded w-64" />
          <div className="flex gap-4">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="h-16 bg-secondary rounded-lg flex-1" />
            ))}
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="h-32 bg-secondary rounded-lg" />
            ))}
          </div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      {/* Page header */}
      <div className="mb-6">
        <div className="flex items-center gap-2 mb-1">
          <BookOpen className="h-5 w-5" style={{ color: "hsl(var(--playbook))" }} />
          <h1 className="text-2xl font-semibold text-foreground">Playbook</h1>
        </div>
        <p className="text-sm text-muted-foreground">
          Institutional memory. Every deployment makes the next one faster.
        </p>
      </div>

      {/* Summary stat bar */}
      <div className="grid grid-cols-3 gap-3 mb-8">
        <StatBox label="Patterns" value={totalPatterns} />
        <StatBox label="Clients contributing" value={clientCount} />
        <StatBox label="Latest contribution" value={latest || "—"} />
      </div>

      {/* Search bar */}
      <div className="relative mb-6">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search patterns by name, client, category..."
          className="w-full pl-9 pr-3 py-2 text-sm rounded-lg border bg-card text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-[hsl(var(--playbook))]"
          style={{ borderColor: "hsl(var(--playbook) / 0.2)" }}
        />
        {search && (
          <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-muted-foreground">
            {filteredPatterns.length} result{filteredPatterns.length !== 1 ? "s" : ""}
          </span>
        )}
      </div>

      {/* Pattern groups */}
      {grouped.map(({ category, patterns }) => (
        <section key={category} className="mb-8">
          <h2
            className="text-xs font-semibold uppercase tracking-wider mb-4 flex items-center gap-2"
            style={{ color: "hsl(var(--playbook))" }}
          >
            <span
              className="w-2 h-2 rounded-full"
              style={{ background: "hsl(var(--playbook))" }}
            />
            {category}
            <span className="text-muted-foreground font-normal ml-1">
              ({patterns.length})
            </span>
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {patterns.map((p) => (
              <PatternCard key={`${category}-${p.name}`} pattern={p} />
            ))}
          </div>
        </section>
      ))}
    </Layout>
  );
}
