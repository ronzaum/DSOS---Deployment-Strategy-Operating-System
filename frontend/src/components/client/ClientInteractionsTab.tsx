import { useState } from "react";
import { Phone, Mail, Wrench, MapPin, FileText, Flag, AlertCircle, GitBranch, Plus, X } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "sonner";
import type { ClientApiResponse, ClientInteraction } from "@/types/client";

/** Map interaction source types to icons */
const sourceIcon: Record<string, React.ReactNode> = {
  Call: <Phone className="h-3.5 w-3.5" />,
  Email: <Mail className="h-3.5 w-3.5" />,
  Support: <Wrench className="h-3.5 w-3.5" />,
  "On-site": <MapPin className="h-3.5 w-3.5" />,
  Internal: <FileText className="h-3.5 w-3.5" />,
  Milestone: <Flag className="h-3.5 w-3.5" />,
  Log_Issue: <AlertCircle className="h-3.5 w-3.5" />,
  Resolve: <GitBranch className="h-3.5 w-3.5" />,
  Meeting: <MapPin className="h-3.5 w-3.5" />,
  "Feature Request": <FileText className="h-3.5 w-3.5" />,
  Client_Intel: <FileText className="h-3.5 w-3.5" />,
  Constraint_Map: <FileText className="h-3.5 w-3.5" />,
  Deploy_Plan: <FileText className="h-3.5 w-3.5" />,
  "BD referral": <Mail className="h-3.5 w-3.5" />,
  "Status review": <FileText className="h-3.5 w-3.5" />,
};

const sourceOptions = ["Call", "Email", "Meeting", "On-site", "Feature Request", "Milestone", "Internal"];

function Placeholder() {
  return (
    <div className="rounded-lg border border-border bg-card p-8 text-center">
      <p className="text-sm text-muted-foreground italic">No interactions recorded yet.</p>
    </div>
  );
}

export function ClientInteractionsTab({ client }: { client: ClientApiResponse }) {
  const { apiPost } = useAuth();
  const interactions = client.interactionHistory || [];
  const [showModal, setShowModal] = useState(false);
  const [saving, setSaving] = useState(false);
  const [formData, setFormData] = useState({
    date: new Date().toISOString().split("T")[0],
    source: "Call",
    summary: "",
  });

  const handleSubmit = async () => {
    if (!formData.summary.trim()) return;
    setSaving(true);
    try {
      await apiPost("/api/ingest/interaction", {
        slug: client.slug,
        ...formData,
      });
      setShowModal(false);
      setFormData({ date: new Date().toISOString().split("T")[0], source: "Call", summary: "" });
      // Data will auto-refresh via file watcher + react-query refetch
    } catch {
      toast.error("Failed to add interaction");
    }
    setSaving(false);
  };

  // Show newest first
  const sorted = [...interactions].reverse();

  // Group by YYYY-MM derived from int.date (format "YYYY-MM-DD")
  const grouped: { monthKey: string; label: string; items: ClientInteraction[] }[] = [];
  for (const int of sorted) {
    const monthKey = int.date?.slice(0, 7) || "unknown";
    const last = grouped[grouped.length - 1];
    if (last && last.monthKey === monthKey) {
      last.items.push(int);
    } else {
      // Build a human-readable label, e.g. "March 2026"
      let label = monthKey;
      if (monthKey !== "unknown") {
        const [year, month] = monthKey.split("-");
        const d = new Date(Number(year), Number(month) - 1, 1);
        label = d.toLocaleString("en-GB", { month: "long", year: "numeric" });
      }
      grouped.push({ monthKey, label, items: [int] });
    }
  }

  return (
    <div>
      {/* Add Interaction button */}
      <div className="flex justify-end mb-4">
        <button
          onClick={() => setShowModal(true)}
          className="inline-flex items-center gap-1.5 text-xs font-medium px-3 py-2 rounded-md border border-primary/30 bg-primary/10 text-primary hover:bg-primary/20 transition-colors"
        >
          <Plus className="h-3.5 w-3.5" />
          Add Interaction
        </button>
      </div>

      {interactions.length === 0 ? (
        <Placeholder />
      ) : (
        <div className="relative pl-6">
          <div className="absolute left-2.5 top-2 bottom-2 w-px bg-border" />
          <div className="space-y-0">
            {grouped.map(({ monthKey, label, items }) => (
              <div key={monthKey}>
                {/* Month divider — sits outside the timeline node flow */}
                <div className="relative mb-3 mt-1 flex items-center gap-2">
                  <div className="absolute left-[-22px] w-3 border-t border-border" />
                  <span className="text-xs font-mono uppercase text-muted-foreground ml-1">{label}</span>
                </div>
                {items.map((int: ClientInteraction, i: number) => (
                  <div key={i} className="relative flex gap-4 pb-6">
                    <div className="absolute left-[-14px] top-1.5 h-5 w-5 rounded-full bg-card border border-border flex items-center justify-center text-muted-foreground">
                      {sourceIcon[int.source] || <FileText className="h-3.5 w-3.5" />}
                    </div>
                    <div className="ml-4">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-xs font-mono text-muted-foreground">{int.date}</span>
                        <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-secondary text-muted-foreground">{int.source}</span>
                      </div>
                      <p className="text-sm text-foreground">{int.summary}</p>
                    </div>
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Modal */}
      {showModal && (
        <>
          <div className="fixed inset-0 z-50 bg-black/50" onClick={() => setShowModal(false)} />
          <div className="fixed z-50 top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-md rounded-lg border border-border bg-card p-6 shadow-xl">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-semibold text-foreground">Add Interaction</h3>
              <button onClick={() => setShowModal(false)} className="text-muted-foreground hover:text-foreground">
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="text-xs text-muted-foreground block mb-1">Date</label>
                <input
                  type="date"
                  value={formData.date}
                  onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                  className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground"
                />
              </div>

              <div>
                <label className="text-xs text-muted-foreground block mb-1">Type</label>
                <select
                  value={formData.source}
                  onChange={(e) => setFormData({ ...formData, source: e.target.value })}
                  className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground"
                >
                  {sourceOptions.map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-xs text-muted-foreground block mb-1">Summary</label>
                <textarea
                  value={formData.summary}
                  onChange={(e) => setFormData({ ...formData, summary: e.target.value })}
                  placeholder="Paste transcript, meeting notes, or summary..."
                  rows={4}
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
                  disabled={saving || !formData.summary.trim()}
                  className="text-xs font-medium px-4 py-2 rounded-md bg-primary text-primary-foreground hover:bg-primary/90 disabled:opacity-50 transition-colors"
                >
                  {saving ? "Saving..." : "Add"}
                </button>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
