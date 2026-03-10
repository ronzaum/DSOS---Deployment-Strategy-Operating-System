import { useState } from "react";
import { ChevronDown, ChevronRight, Plus, X } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { useApiData } from "@/hooks/useApiData";
import { toast } from "sonner";
import { PlaybookCalloutGroup, type PlaybookPattern } from "@/components/PlaybookCallout";
import type { ClientApiResponse, ClientIssue } from "@/types/client";

const severityClass: Record<string, string> = { blocking: "badge-blocking", degrading: "badge-degrading", minor: "badge-minor" };

function Placeholder() {
  return (
    <div className="rounded-lg border border-border bg-card p-8 text-center">
      <p className="text-sm text-muted-foreground italic">No issues recorded yet.</p>
    </div>
  );
}

/** Match playbook resolution patterns to an issue by client name or category */
function matchPatternsForIssue(
  issue: ClientIssue,
  clientName: string,
  resolutionPatterns: PlaybookPattern[],
): PlaybookPattern[] {
  const nameLower = clientName.toLowerCase();
  const issueCat = (issue.category || "").toLowerCase();

  return resolutionPatterns.filter((p) => {
    const srcMatch = p.source?.toLowerCase().includes(nameLower);
    const catMatch = issueCat && (
      (p.category || "").toLowerCase().includes(issueCat)
      || (p.issueCategory || "").toLowerCase().includes(issueCat)
    );
    return srcMatch || catMatch;
  });
}

const EMPTY_PLAYBOOK = { resolutionPatterns: [], deploymentPatterns: [] };

export function ClientIssuesTab({ client }: { client: ClientApiResponse }) {
  const { apiPost } = useAuth();
  const { data: playbook } = useApiData<{ resolutionPatterns: PlaybookPattern[]; deploymentPatterns: PlaybookPattern[] }>("/api/playbook", EMPTY_PLAYBOOK);
  const allPatterns = [...(playbook.resolutionPatterns || []), ...(playbook.deploymentPatterns || [])];
  const issues = client.issueLog || [];
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [filterStatus, setFilterStatus] = useState<string>("all");
  const [filterSeverity, setFilterSeverity] = useState<string>("all");
  const [showModal, setShowModal] = useState(false);
  const [saving, setSaving] = useState(false);
  const [formData, setFormData] = useState({
    title: "",
    severity: "minor",
    category: "General",
    description: "",
  });

  const handleSubmit = async () => {
    if (!formData.title.trim()) return;
    setSaving(true);
    try {
      await apiPost("/api/ingest/issue", {
        slug: client.slug,
        ...formData,
      });
      setShowModal(false);
      setFormData({ title: "", severity: "minor", category: "General", description: "" });
    } catch {
      toast.error("Failed to add issue");
    }
    setSaving(false);
  };

  const filtered = issues.filter((i: ClientIssue) => {
    if (filterStatus !== "all" && !i.status?.toLowerCase().includes(filterStatus.toLowerCase())) return false;
    if (filterSeverity !== "all" && i.severity !== filterSeverity) return false;
    return true;
  });

  return (
    <div className="space-y-4">
      {/* Header with filters and add button */}
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <div className="flex gap-2 flex-wrap">
          {["all", "Open", "Resolved"].map(s => (
            <button key={s} onClick={() => setFilterStatus(s)} className={`text-xs font-mono px-3 py-1.5 rounded border transition-colors ${filterStatus === s ? "border-primary bg-primary/15 text-primary" : "border-border text-muted-foreground hover:text-foreground"}`}>
              {s === "all" ? "All Status" : s}
            </button>
          ))}
          <div className="w-px bg-border mx-1" />
          {["all", "blocking", "degrading", "minor"].map(s => (
            <button key={s} onClick={() => setFilterSeverity(s)} className={`text-xs font-mono px-3 py-1.5 rounded border transition-colors ${filterSeverity === s ? "border-primary bg-primary/15 text-primary" : "border-border text-muted-foreground hover:text-foreground"}`}>
              {s === "all" ? "All Severity" : s.charAt(0).toUpperCase() + s.slice(1)}
            </button>
          ))}
        </div>
        <button
          onClick={() => setShowModal(true)}
          className="inline-flex items-center gap-1.5 text-xs font-medium px-3 py-2 rounded-md border border-primary/30 bg-primary/10 text-primary hover:bg-primary/20 transition-colors shrink-0"
        >
          <Plus className="h-3.5 w-3.5" />
          Log Issue
        </button>
      </div>

      {/* Issues */}
      {issues.length === 0 ? (
        <Placeholder />
      ) : (
        <div className="rounded-lg border border-border bg-card divide-y divide-border">
          {filtered.map((issue: ClientIssue) => (
            <div key={issue.id}>
              <button onClick={() => setExpandedId(expandedId === issue.id ? null : issue.id)} className="w-full flex items-center gap-3 px-5 py-4 text-left hover:bg-secondary/30 transition-colors">
                {expandedId === issue.id ? <ChevronDown className="h-4 w-4 text-muted-foreground shrink-0" /> : <ChevronRight className="h-4 w-4 text-muted-foreground shrink-0" />}
                <span className="font-mono text-xs text-muted-foreground w-20 shrink-0">{issue.id}</span>
                <span className="text-sm text-foreground flex-1">{issue.title}</span>
                <span className={`text-[11px] font-mono px-2 py-1 rounded ${severityClass[issue.severity] || "badge-minor"}`}>{issue.severity}</span>
                <span className={`text-[11px] font-mono px-2 py-1 rounded ${issue.status?.toLowerCase().includes("open") ? "badge-at-risk" : "badge-resolved"}`}>{issue.status}</span>
                <span className="text-xs text-muted-foreground ml-2">{issue.logged || issue.date}</span>
              </button>
              {expandedId === issue.id && (
                <div className="px-5 pb-4 pl-14 space-y-3 text-sm">
                  {issue.description && <div><span className="text-muted-foreground">Description:</span> <span className="text-foreground">{issue.description}</span></div>}
                  {issue.rootCause && <div><span className="text-muted-foreground">Root Cause:</span> <span className="text-foreground">{issue.rootCause}</span></div>}
                  {issue.resolution && <div><span className="text-muted-foreground">Resolution:</span> <span className="text-foreground">{issue.resolution}</span></div>}
                  {issue.crossClientScan && <div><span className="text-muted-foreground">Cross-Client Scan:</span> <span className="text-foreground">{issue.crossClientScan}</span></div>}
                  {issue.playbookUpdate && <div><span className="text-muted-foreground">Playbook Update:</span> <span className="text-foreground">{issue.playbookUpdate}</span></div>}
                  {issue.prevention && <div><span className="text-muted-foreground">Prevention:</span> <span className="text-foreground">{issue.prevention}</span></div>}
                  {/* Matched playbook patterns */}
                  <PlaybookCalloutGroup
                    patterns={matchPatternsForIssue(issue, client.name, allPatterns)}
                    label="Related Patterns"
                  />
                </div>
              )}
            </div>
          ))}
          {filtered.length === 0 && <div className="px-5 py-8 text-center text-sm text-muted-foreground">No issues match filters.</div>}
        </div>
      )}

      {/* Log Issue Modal */}
      {showModal && (
        <>
          <div className="fixed inset-0 z-50 bg-black/50" onClick={() => setShowModal(false)} />
          <div className="fixed z-50 top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-md rounded-lg border border-border bg-card p-6 shadow-xl">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-semibold text-foreground">Log Issue</h3>
              <button onClick={() => setShowModal(false)} className="text-muted-foreground hover:text-foreground">
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="text-xs text-muted-foreground block mb-1">Title</label>
                <input
                  type="text"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  placeholder="Brief issue title"
                  className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs text-muted-foreground block mb-1">Severity</label>
                  <select
                    value={formData.severity}
                    onChange={(e) => setFormData({ ...formData, severity: e.target.value })}
                    className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground"
                  >
                    <option value="blocking">Blocking</option>
                    <option value="degrading">Degrading</option>
                    <option value="minor">Minor</option>
                  </select>
                </div>

                <div>
                  <label className="text-xs text-muted-foreground block mb-1">Category</label>
                  <select
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                    className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground"
                  >
                    <option value="General">General</option>
                    <option value="Adoption">Adoption</option>
                    <option value="Integration">Integration</option>
                    <option value="Accuracy">Accuracy</option>
                    <option value="Performance">Performance</option>
                    <option value="Feature Gap">Feature Gap</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="text-xs text-muted-foreground block mb-1">Description</label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Detailed description of the issue..."
                  rows={3}
                  className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground resize-none"
                />
              </div>

              <div className="flex justify-end gap-2">
                <button
                  onClick={() => setShowModal(false)}
                  className="text-xs font-medium px-3 py-2 rounded-md border border-border text-muted-foreground hover:text-foreground"
                >
                  Cancel
                </button>
                <button
                  onClick={handleSubmit}
                  disabled={saving || !formData.title.trim()}
                  className="text-xs font-medium px-4 py-2 rounded-md bg-primary text-primary-foreground hover:bg-primary/90 disabled:opacity-50 transition-colors"
                >
                  {saving ? "Saving..." : "Log Issue"}
                </button>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
