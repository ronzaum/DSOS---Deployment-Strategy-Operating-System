import { useState } from "react";
import { CheckCircle2, XCircle, ChevronDown, ChevronRight, BookOpen } from "lucide-react";

/** Shape shared by both deployment patterns and resolution patterns from /api/playbook */
export interface PlaybookPattern {
  name: string;
  type: "Do" | "Don't" | string;
  source: string;
  category?: string;
  issueCategory?: string;
  appliesWhen?: string;
  /* Deployment pattern fields */
  pattern?: string;
  recommendedAction?: string;
  /* Resolution pattern fields */
  rootCause?: string;
  resolutionThatWorks?: string;
  resolutionThatFailed?: string;
  conditions?: string;
  prevention?: string;
  confidence?: string;
}

/**
 * Compact playbook callout card. Renders in superman blue with a positive (green check)
 * or negative (red X) left-border accent. Expandable to show full learning detail.
 */
export function PlaybookCallout({ pattern }: { pattern: PlaybookPattern }) {
  const [expanded, setExpanded] = useState(false);
  const isPositive = pattern.type !== "Don't";
  const calloutClass = isPositive ? "playbook-callout-positive" : "playbook-callout-negative";

  /* Build the learning detail from whichever fields exist */
  const detail = pattern.pattern
    || pattern.resolutionThatWorks
    || pattern.resolutionThatFailed
    || pattern.rootCause
    || "";

  const actionable = pattern.recommendedAction || pattern.prevention || "";

  return (
    <div className={`${calloutClass} px-3 py-2`}>
      {/* Compact header — always visible */}
      <button
        onClick={() => setExpanded(!expanded)}
        className="w-full flex items-center gap-2 text-left"
      >
        {expanded
          ? <ChevronDown className="h-3.5 w-3.5 text-[hsl(var(--playbook))] shrink-0" />
          : <ChevronRight className="h-3.5 w-3.5 text-[hsl(var(--playbook))] shrink-0" />
        }
        {isPositive
          ? <CheckCircle2 className="h-3.5 w-3.5 text-[hsl(var(--success))] shrink-0" />
          : <XCircle className="h-3.5 w-3.5 text-[hsl(var(--destructive))] shrink-0" />
        }
        <span className="text-xs font-medium text-foreground flex-1 truncate">{pattern.name}</span>
        <span className="text-[10px] font-mono text-[hsl(var(--playbook))] shrink-0">
          {isPositive ? "Do this" : "Avoid this"}
        </span>
        {pattern.source && (
          <span className="text-[10px] font-mono text-muted-foreground shrink-0 ml-1 hidden sm:inline">
            {pattern.source}
          </span>
        )}
      </button>

      {/* Expanded detail */}
      {expanded && (
        <div className="mt-2 ml-7 space-y-1.5 text-xs">
          {detail && (
            <p className="text-muted-foreground">{detail}</p>
          )}
          {actionable && (
            <p className="text-foreground">
              <span className="font-medium text-[hsl(var(--playbook))]">Action:</span> {actionable}
            </p>
          )}
          {pattern.confidence && (
            <span className="inline-block text-[10px] font-mono badge-playbook px-1.5 py-0.5 rounded">
              {pattern.confidence}
            </span>
          )}
        </div>
      )}
    </div>
  );
}

/**
 * Renders a group of matched playbook callouts with a header.
 * Returns null if no patterns match.
 */
export function PlaybookCalloutGroup({
  patterns,
  label = "Playbook Insights",
}: {
  patterns: PlaybookPattern[];
  label?: string;
}) {
  if (patterns.length === 0) return null;

  return (
    <div className="space-y-2">
      <div className="flex items-center gap-1.5">
        <BookOpen className="h-3.5 w-3.5 text-[hsl(var(--playbook))]" />
        <span className="text-[11px] font-semibold uppercase tracking-wider text-[hsl(var(--playbook))]">
          {label}
        </span>
        <span className="text-[10px] font-mono text-muted-foreground">
          ({patterns.length})
        </span>
      </div>
      <div className="space-y-1.5">
        {patterns.map((p, i) => (
          <PlaybookCallout key={`${p.name}-${i}`} pattern={p} />
        ))}
      </div>
    </div>
  );
}
