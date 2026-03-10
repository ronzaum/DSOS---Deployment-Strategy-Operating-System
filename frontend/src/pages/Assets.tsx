import { useState, useCallback, useEffect, useRef } from "react";
import { API_BASE } from "@/config/api";
import { useQueryClient } from "@tanstack/react-query";
import {
  AlertTriangle,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock,
  Download,
  Eye,
  FileText,
  Layers,
  Loader2,
  MessageSquare,
  Package,
  Plus,
  Search,
  Sparkles,
  Trash2,
  X,
} from "lucide-react";
import { toast } from "sonner";

import { Layout } from "@/components/Layout";
import { useApiData } from "@/hooks/useApiData";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */

interface AssetEntry {
  id: string;
  type: string;
  clientSlug: string | null;
  featureId: string | null;
  timeWindow: string | null;
  style: string | null;
  format: string;
  status: "draft" | "final";
  htmlPath: string | null;
  pdfPath: string | null;
  createdAt: string;
  updatedAt?: number;
  feedback: Array<string | { text: string; at: string }>;
  notes: string | null;
}

/* ------------------------------------------------------------------ */
/*  Constants                                                          */
/* ------------------------------------------------------------------ */

type TabKey = "generate" | "library";

/** The 5 asset types with display metadata */
const ASSET_TYPES = [
  { key: "kickoff-deck", label: "Client Kickoff Deck", icon: Sparkles, description: "Branded deck for new client onboarding", format: "landscape" },
  { key: "progress-report", label: "Progress Report", icon: FileText, description: "Periodic deployment progress for a client", format: "portrait" },
  { key: "feature-walkthrough", label: "Feature Walkthrough", icon: Layers, description: "Deep dive on a single product feature", format: "landscape" },
  { key: "investor-update", label: "Investor Update", icon: FileText, description: "Cross-client portfolio update", format: "portrait" },
  { key: "weekly-brief", label: "Weekly Deployment Brief", icon: Clock, description: "Monday overview of all deployments", format: "portrait" },
] as const;

/** Type badge colours */
const TYPE_BADGES: Record<string, { bg: string; label: string }> = {
  "kickoff-deck": { bg: "bg-primary/15 text-primary border-primary/30", label: "Kickoff Deck" },
  "progress-report": { bg: "bg-amber-500/15 text-amber-400 border-amber-500/30", label: "Progress Report" },
  "feature-walkthrough": { bg: "bg-cyan-500/15 text-cyan-400 border-cyan-500/30", label: "Feature Walkthrough" },
  "investor-update": { bg: "bg-violet-500/15 text-violet-400 border-violet-500/30", label: "Investor Update" },
  "weekly-brief": { bg: "bg-emerald-500/15 text-emerald-400 border-emerald-500/30", label: "Weekly Brief" },
};

/** Status badge colours */
const STATUS_BADGES: Record<string, { bg: string; label: string }> = {
  draft: { bg: "bg-amber-500/15 text-amber-400 border-amber-500/30", label: "Draft" },
  final: { bg: "bg-emerald-500/15 text-emerald-400 border-emerald-500/30", label: "Final" },
};

/** Known clients */
const CLIENTS = [
  { slug: "syska_hennessy", name: "Syska Hennessy" },
  { slug: "gpd_group", name: "GPD Group" },
  { slug: "auld_white", name: "Auld & White" },
  { slug: "4creeks", name: "4Creeks" },
  { slug: "sjb", name: "SJB" },
];

/** Known features for walkthrough picker */
const FEATURES = [
  { id: "2d-drawing-checks", name: "2D Drawing Checks" },
  { id: "code-compliance", name: "Code Compliance" },
  { id: "standards-enforcement", name: "Standards Enforcement" },
  { id: "3d-revit-qc", name: "3D Revit QC" },
  { id: "cross-discipline", name: "Cross-Discipline Review" },
  { id: "doc-gen", name: "Document Generation" },
  { id: "specs-sync", name: "Specs Sync" },
];

/** Time window options */
const TIME_WINDOWS = [
  { value: "2w", label: "Last 2 weeks" },
  { value: "1m", label: "Last month" },
  { value: "3m", label: "Last 3 months" },
];

/** Weekly brief style options */
const BRIEF_STYLES = [
  { value: "A", label: "Dashboard (A)" },
  { value: "B", label: "Narrative (B)" },
  { value: "C", label: "Action (C)" },
  { value: "D", label: "Full (D)" },
];

/** Helper: display name for an asset entry */
function assetDisplayName(entry: AssetEntry): string {
  const client = CLIENTS.find((c) => c.slug === entry.clientSlug);
  const feature = FEATURES.find((f) => f.id === entry.featureId);
  const typeBadge = TYPE_BADGES[entry.type];
  if (client) return `${typeBadge?.label || entry.type} — ${client.name}`;
  if (feature) return `${typeBadge?.label || entry.type} — ${feature.name}`;
  return typeBadge?.label || entry.type;
}

/* ------------------------------------------------------------------ */
/*  Suggested Assets Banner                                            */
/* ------------------------------------------------------------------ */

function SuggestedAssetsBanner({ assets }: { assets: AssetEntry[] }) {
  // Simple heuristic suggestions based on what doesn't exist yet
  const suggestions: string[] = [];
  const types = assets.map((a) => `${a.type}:${a.clientSlug || a.featureId || ""}`);

  if (!types.some((t) => t.startsWith("kickoff-deck:gpd_group")))
    suggestions.push("GPD Group hasn't had a Kickoff Deck generated yet");
  if (!types.some((t) => t.startsWith("progress-report:auld_white")))
    suggestions.push("Auld & White has active risks — consider a Progress Report");
  if (!types.some((t) => t.startsWith("feature-walkthrough:specs-sync")))
    suggestions.push("Specs Sync is planned — a Feature Walkthrough could help pitch it");

  if (suggestions.length === 0) return null;

  return (
    <div className="rounded-lg border border-amber-500/20 bg-amber-500/5 px-4 py-3 mb-6">
      <div className="flex items-start gap-2">
        <Sparkles className="h-4 w-4 text-amber-400 mt-0.5 shrink-0" />
        <div className="min-w-0">
          <p className="text-xs font-medium text-amber-400 mb-1">Suggested Assets</p>
          <ul className="space-y-0.5">
            {suggestions.slice(0, 3).map((s, i) => (
              <li key={i} className="text-xs text-muted-foreground">{s}</li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  New Asset Creation Wizard                                          */
/* ------------------------------------------------------------------ */

function NewAssetWizard({
  open,
  onClose,
  onGenerate,
}: {
  open: boolean;
  onClose: () => void;
  onGenerate: (params: Record<string, string>) => void;
}) {
  const [step, setStep] = useState<1 | 2>(1);
  const [selectedType, setSelectedType] = useState<string | null>(null);

  // Type-specific fields
  const [clientSlug, setClientSlug] = useState("");
  const [featureId, setFeatureId] = useState("");
  const [audience, setAudience] = useState("general");
  const [timeWindow, setTimeWindow] = useState("2w");
  const [briefStyle, setBriefStyle] = useState("A");
  const [notes, setNotes] = useState("");

  // Format options — layout overrides template default, mode maps to colorMode+density
  const [layout, setLayout] = useState<"" | "landscape" | "portrait">("");
  const [mode, setMode] = useState<"dark-dense" | "light-clean">("dark-dense");

  // Reset state on open/close
  useEffect(() => {
    if (open) {
      setStep(1);
      setSelectedType(null);
      setClientSlug("");
      setFeatureId("");
      setAudience("general");
      setTimeWindow("2w");
      setBriefStyle("A");
      setNotes("");
      setLayout("");
      setMode("dark-dense");
    }
  }, [open]);

  const handleSelectType = (key: string) => {
    setSelectedType(key);
    setStep(2);
  };

  const handleGenerate = () => {
    if (!selectedType) return;
    const params: Record<string, string> = { type: selectedType };
    if (notes.trim()) params.notes = notes.trim();

    switch (selectedType) {
      case "kickoff-deck":
      case "progress-report":
        if (!clientSlug) return;
        params.clientSlug = clientSlug;
        if (selectedType === "progress-report") params.timeWindow = timeWindow;
        break;
      case "feature-walkthrough":
        if (!featureId) return;
        params.featureId = featureId;
        if (audience !== "general") params.clientSlug = audience;
        break;
      case "investor-update":
        params.timeWindow = timeWindow;
        break;
      case "weekly-brief":
        params.style = briefStyle;
        break;
    }

    // Format options — layout overrides template default, mode maps to colorMode+density
    if (layout) params.format = layout;
    params.colorMode = mode === "dark-dense" ? "black" : "white";
    params.density = mode === "dark-dense" ? "dense" : "light";

    onGenerate(params);
    onClose();
  };

  /** Whether the form is valid to submit */
  const canGenerate = (() => {
    if (!selectedType) return false;
    switch (selectedType) {
      case "kickoff-deck":
      case "progress-report":
        return !!clientSlug;
      case "feature-walkthrough":
        return !!featureId;
      default:
        return true;
    }
  })();

  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>
            {step === 1 ? "New Asset — Choose Type" : `New ${ASSET_TYPES.find((t) => t.key === selectedType)?.label}`}
          </DialogTitle>
        </DialogHeader>

        {step === 1 && (
          <div className="grid gap-2">
            {ASSET_TYPES.map((t) => {
              const Icon = t.icon;
              return (
                <button
                  key={t.key}
                  onClick={() => handleSelectType(t.key)}
                  className="flex items-center gap-3 rounded-lg border border-border p-3 text-left hover:border-primary/40 hover:bg-secondary/50 transition-colors"
                >
                  <Icon className="h-5 w-5 text-muted-foreground shrink-0" />
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-foreground">{t.label}</p>
                    <p className="text-xs text-muted-foreground">{t.description}</p>
                  </div>
                  <ChevronRight className="h-4 w-4 text-muted-foreground ml-auto shrink-0" />
                </button>
              );
            })}
          </div>
        )}

        {step === 2 && selectedType && (
          <div className="space-y-4">
            {/* Back button */}
            <button
              onClick={() => { setStep(1); setSelectedType(null); }}
              className="text-xs text-muted-foreground hover:text-foreground transition-colors"
            >
              &larr; Back to type selection
            </button>

            {/* Client picker (kickoff-deck, progress-report) */}
            {(selectedType === "kickoff-deck" || selectedType === "progress-report") && (
              <div>
                <label className="text-xs font-medium text-muted-foreground block mb-1.5">Client</label>
                <Select value={clientSlug} onValueChange={setClientSlug}>
                  <SelectTrigger className="h-9 text-sm">
                    <SelectValue placeholder="Select client..." />
                  </SelectTrigger>
                  <SelectContent>
                    {CLIENTS.map((c) => (
                      <SelectItem key={c.slug} value={c.slug}>{c.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}

            {/* Time window picker (progress-report, investor-update) */}
            {(selectedType === "progress-report" || selectedType === "investor-update") && (
              <div>
                <label className="text-xs font-medium text-muted-foreground block mb-1.5">Time Window</label>
                <Select value={timeWindow} onValueChange={setTimeWindow}>
                  <SelectTrigger className="h-9 text-sm">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {TIME_WINDOWS.map((tw) => (
                      <SelectItem key={tw.value} value={tw.value}>{tw.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}

            {/* Feature picker (feature-walkthrough) */}
            {selectedType === "feature-walkthrough" && (
              <>
                <div>
                  <label className="text-xs font-medium text-muted-foreground block mb-1.5">Feature</label>
                  <Select value={featureId} onValueChange={setFeatureId}>
                    <SelectTrigger className="h-9 text-sm">
                      <SelectValue placeholder="Select feature..." />
                    </SelectTrigger>
                    <SelectContent>
                      {FEATURES.map((f) => (
                        <SelectItem key={f.id} value={f.id}>{f.name}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <label className="text-xs font-medium text-muted-foreground block mb-1.5">Audience</label>
                  <Select value={audience} onValueChange={setAudience}>
                    <SelectTrigger className="h-9 text-sm">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="general">General</SelectItem>
                      {CLIENTS.map((c) => (
                        <SelectItem key={c.slug} value={c.slug}>{c.name}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </>
            )}

            {/* Style picker (weekly-brief) */}
            {selectedType === "weekly-brief" && (
              <div>
                <label className="text-xs font-medium text-muted-foreground block mb-1.5">Brief Style</label>
                <Select value={briefStyle} onValueChange={setBriefStyle}>
                  <SelectTrigger className="h-9 text-sm">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {BRIEF_STYLES.map((s) => (
                      <SelectItem key={s.value} value={s.value}>{s.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <p className="text-[10px] text-muted-foreground mt-1">Weekly briefs generate straight to final PDF</p>
              </div>
            )}

            {/* Layout toggle — Landscape / Portrait (empty = template default) */}
            <div>
              <label className="text-xs font-medium text-muted-foreground block mb-1.5">Layout</label>
              <div className="flex gap-1">
                {([
                  { value: "" as const, label: "Default" },
                  { value: "landscape" as const, label: "Landscape" },
                  { value: "portrait" as const, label: "Portrait" },
                ]).map((opt) => (
                  <button
                    key={opt.value}
                    onClick={() => setLayout(opt.value)}
                    className={`px-3 py-1.5 text-xs rounded-md border transition-colors ${
                      layout === opt.value
                        ? "border-primary bg-primary/15 text-primary"
                        : "border-border text-muted-foreground hover:border-primary/40 hover:text-foreground"
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Mode toggle — Dark Dense / Light Clean */}
            <div>
              <label className="text-xs font-medium text-muted-foreground block mb-1.5">Mode</label>
              <div className="flex gap-1">
                {([
                  { value: "dark-dense" as const, label: "Dark Dense" },
                  { value: "light-clean" as const, label: "Light Clean" },
                ]).map((opt) => (
                  <button
                    key={opt.value}
                    onClick={() => setMode(opt.value)}
                    className={`px-3 py-1.5 text-xs rounded-md border transition-colors ${
                      mode === opt.value
                        ? "border-primary bg-primary/15 text-primary"
                        : "border-border text-muted-foreground hover:border-primary/40 hover:text-foreground"
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Notes textarea (all types) */}
            <div>
              <label className="text-xs font-medium text-muted-foreground block mb-1.5">Notes (optional)</label>
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Any specific instructions for this asset..."
                rows={3}
                className="w-full rounded-md border border-border bg-secondary/30 px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary resize-none"
              />
            </div>

            <DialogFooter>
              <Button variant="outline" size="sm" onClick={onClose}>
                Cancel
              </Button>
              <Button size="sm" onClick={handleGenerate} disabled={!canGenerate}>
                {selectedType === "weekly-brief" ? "Generate PDF" : "Generate Draft"}
              </Button>
            </DialogFooter>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}

/* ------------------------------------------------------------------ */
/*  Draft Viewer — iframe preview + feedback + approve/discard         */
/* ------------------------------------------------------------------ */

function DraftViewer({
  asset,
  onClose,
  onRegenerate,
  onApprove,
  onDiscard,
}: {
  asset: AssetEntry;
  onClose: () => void;
  onRegenerate: (id: string, feedback: string) => Promise<void>;
  onApprove: (id: string) => Promise<void>;
  onDiscard: (id: string) => Promise<void>;
}) {
  const [feedback, setFeedback] = useState("");
  const [regenerating, setRegenerating] = useState(false);
  const [approving, setApproving] = useState(false);
  const [discarding, setDiscarding] = useState(false);
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const [iframeKey, setIframeKey] = useState(0);
  // Cache-busting timestamp — forces the browser to fetch fresh HTML after regeneration
  const [bustKey, setBustKey] = useState(() => Date.now());
  const [jumpToLatestFeedback, setJumpToLatestFeedback] = useState(false);

  // Page navigation state
  const [currentPage, setCurrentPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);

  const { apiFetch } = useAuth();

  // Fetch a scoped preview token (15min, asset-specific) instead of using the session token
  const [previewToken, setPreviewToken] = useState<string | null>(null);
  useEffect(() => {
    let cancelled = false;
    apiFetch<{ token: string }>(`/api/assets/${asset.id}/preview-token`).then((data) => {
      if (!cancelled && data?.token) setPreviewToken(data.token);
    });
    return () => { cancelled = true; };
  }, [asset.id, apiFetch]);

  useEffect(() => {
    if (asset.updatedAt) {
      setBustKey(asset.updatedAt);
      setIframeKey((k) => k + 1);
      // Refresh preview token on regeneration
      apiFetch<{ token: string }>(`/api/assets/${asset.id}/preview-token`).then((data) => {
        if (data?.token) setPreviewToken(data.token);
      });
    }
  }, [asset.id, asset.updatedAt, apiFetch]);

  /** Listen for page-count messages from the cross-origin iframe bridge script */
  useEffect(() => {
    const handler = (e: MessageEvent) => {
      if (e.data?.type === "dsos-page-count") {
        const count = e.data.count as number;
        // Non-paged content (count === 0) shows as 1 page with disabled arrows
        const resolvedCount = count > 0 ? count : 1;
        const nextPage = jumpToLatestFeedback ? resolvedCount - 1 : 0;
        setTotalPages(resolvedCount);
        setCurrentPage(nextPage);
        if (jumpToLatestFeedback) {
          window.setTimeout(() => {
            iframeRef.current?.contentWindow?.postMessage(
              { type: "dsos-go-to-page", index: resolvedCount - 1 },
              "*"
            );
          }, 80);
          setJumpToLatestFeedback(false);
        }
      }
    };
    window.addEventListener("message", handler);
    return () => window.removeEventListener("message", handler);
  }, [jumpToLatestFeedback]);

  /** Tell the iframe to show a specific page via postMessage */
  const goToPage = useCallback((index: number) => {
    if (index < 0 || index >= totalPages) return;
    setCurrentPage(index);
    iframeRef.current?.contentWindow?.postMessage(
      { type: "dsos-go-to-page", index },
      "*"
    );
  }, [totalPages]);

  const handleRegenerate = async () => {
    if (!feedback.trim()) return;
    setRegenerating(true);
    try {
      await onRegenerate(asset.id, feedback.trim());
      setFeedback("");
      setJumpToLatestFeedback(true);
      setBustKey(Date.now()); // Cache-bust so the browser fetches the new HTML
      setIframeKey((k) => k + 1); // Force iframe DOM element replacement
      setCurrentPage(0);
    } finally {
      setRegenerating(false);
    }
  };

  const handleApprove = async () => {
    setApproving(true);
    await onApprove(asset.id);
    setApproving(false);
  };

  const handleDiscard = async () => {
    setDiscarding(true);
    await onDiscard(asset.id);
    setDiscarding(false);
    onClose();
  };

  const typeBadge = TYPE_BADGES[asset.type];

  return (
    <>
      {/* Backdrop — click to close */}
      <div
        className="fixed inset-0 z-40 bg-black/40"
        onClick={onClose}
      />

      {/* Slide-over panel */}
      <div className="fixed top-0 right-0 bottom-0 z-50 w-[65%] bg-background border-l border-border shadow-xl flex flex-col">
        {/* Header bar */}
        <div className="flex items-center justify-between border-b border-border px-6 py-3 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <h2 className="text-sm font-semibold text-foreground truncate">
              {assetDisplayName(asset)}
            </h2>
            {typeBadge && (
              <span className={`text-[10px] font-mono font-medium px-1.5 py-0.5 rounded border shrink-0 ${typeBadge.bg}`}>
                {typeBadge.label}
              </span>
            )}
            <span className={`text-[10px] font-mono font-medium px-1.5 py-0.5 rounded border shrink-0 ${STATUS_BADGES[asset.status]?.bg}`}>
              {STATUS_BADGES[asset.status]?.label}
            </span>
          </div>
          <button onClick={onClose} className="p-1.5 rounded hover:bg-secondary transition-colors text-muted-foreground hover:text-foreground">
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Content area — stacked vertically */}
        <div className="flex-1 flex flex-col overflow-hidden">
          {/* Iframe preview with page navigation */}
          <div className="flex-1 bg-secondary/20 p-4 flex flex-col gap-3 overflow-hidden">
            <iframe
              key={iframeKey}
              ref={iframeRef}
              src={`${API_BASE}/api/assets/${asset.id}/html?_t=${bustKey}${previewToken ? `&token=${previewToken}` : ''}`}
              scrolling="no"
              style={{ overflow: "hidden" }}
              className="w-full flex-1 min-h-0 rounded-lg border border-border bg-white"
              title="Asset preview"
            />
            {/* Page navigation bar — always visible */}
            {totalPages >= 1 && (
              <div className="flex items-center justify-center gap-3 shrink-0">
                <button
                  onClick={() => goToPage(currentPage - 1)}
                  disabled={currentPage <= 0}
                  className="p-1.5 rounded hover:bg-secondary transition-colors text-muted-foreground hover:text-foreground disabled:opacity-30 disabled:cursor-not-allowed"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <span className="text-xs font-mono text-muted-foreground">
                  {currentPage + 1} / {totalPages}
                </span>
                <button
                  onClick={() => goToPage(currentPage + 1)}
                  disabled={currentPage >= totalPages - 1}
                  className="p-1.5 rounded hover:bg-secondary transition-colors text-muted-foreground hover:text-foreground disabled:opacity-30 disabled:cursor-not-allowed"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            )}
          </div>

          {/* Controls panel */}
          <div className="border-t border-border p-4 flex flex-col gap-4 shrink-0 max-h-[45%] overflow-auto">
            {/* Asset info */}
            <div className="space-y-2">
              <p className="text-xs text-muted-foreground flex items-center gap-1">
                <Clock className="h-3 w-3" />
                Created {new Date(asset.createdAt).toLocaleDateString()}
              </p>
              {asset.feedback.length > 0 && (
                <div>
                  <p className="text-[10px] uppercase tracking-wider text-muted-foreground mb-1">Previous feedback</p>
                  <div className="space-y-1 max-h-24 overflow-auto">
                    {asset.feedback.map((f, i) => (
                      <p key={i} className="text-xs text-muted-foreground bg-secondary/50 rounded px-2 py-1">{typeof f === "string" ? f : f.text}</p>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Draft actions */}
            {asset.status === "draft" && (
              <>
                <div>
                  <label className="text-xs font-medium text-muted-foreground block mb-1.5">
                    <MessageSquare className="h-3 w-3 inline mr-1" />
                    What should change?
                  </label>
                  <textarea
                    value={feedback}
                    onChange={(e) => setFeedback(e.target.value)}
                    placeholder="Describe changes for the next version..."
                    rows={3}
                    className="w-full rounded-md border border-border bg-secondary/30 px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary resize-none"
                  />
                </div>

                <div className="flex items-center gap-2">
                  <Button
                    className="flex-1 gap-2"
                    size="sm"
                    variant="outline"
                    onClick={handleRegenerate}
                    disabled={!feedback.trim() || regenerating}
                  >
                    {regenerating ? <Loader2 className="h-4 w-4 animate-spin" /> : <MessageSquare className="h-4 w-4" />}
                    {regenerating ? "Regenerating..." : "Regenerate"}
                  </Button>
                  <Button
                    className="flex-1 gap-2"
                    size="sm"
                    onClick={handleApprove}
                    disabled={approving}
                  >
                    {approving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Check className="h-4 w-4" />}
                    {approving ? "Approving..." : "Approve & Generate PDF"}
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={handleDiscard}
                    disabled={discarding}
                  >
                    {discarding ? <Loader2 className="h-4 w-4 animate-spin" /> : <Trash2 className="h-4 w-4" />}
                  </Button>
                </div>
              </>
            )}

            {/* Final asset actions */}
            {asset.status === "final" && (
              <div className="flex items-center gap-2">
                {asset.pdfPath && (
                  <DownloadPdfButton assetId={asset.id} label={assetDisplayName(asset)} />
                )}
                <Button
                  size="sm"
                  variant="ghost"
                  className="gap-2"
                  onClick={handleDiscard}
                  disabled={discarding}
                >
                  {discarding ? <Loader2 className="h-4 w-4 animate-spin" /> : <Trash2 className="h-4 w-4" />}
                  Delete
                </Button>
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
}

/* ------------------------------------------------------------------ */
/*  PDF Download Button (uses apiDownload)                             */
/* ------------------------------------------------------------------ */

function DownloadPdfButton({ assetId, label }: { assetId: string; label: string }) {
  const { apiDownload } = useAuth();
  const [downloading, setDownloading] = useState(false);

  const handle = async () => {
    setDownloading(true);
    const filename = `${label.replace(/[^a-zA-Z0-9-_ ]/g, "").replace(/\s+/g, "-").toLowerCase()}.pdf`;
    await apiDownload(`/api/assets/${assetId}/pdf`, filename);
    setDownloading(false);
  };

  return (
    <Button className="w-full gap-2" size="sm" onClick={handle} disabled={downloading}>
      {downloading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Download className="h-4 w-4" />}
      {downloading ? "Downloading..." : "Download PDF"}
    </Button>
  );
}

/* ------------------------------------------------------------------ */
/*  Active Drafts Area                                                 */
/* ------------------------------------------------------------------ */

function ActiveDrafts({
  drafts,
  onSelectDraft,
}: {
  drafts: AssetEntry[];
  onSelectDraft: (asset: AssetEntry) => void;
}) {
  if (drafts.length === 0) return null;

  return (
    <div>
      <h3 className="text-xs uppercase tracking-wider text-muted-foreground mb-3">Active Drafts</h3>
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
        {drafts.map((draft) => {
          const typeBadge = TYPE_BADGES[draft.type];
          return (
            <Card
              key={draft.id}
              className="cursor-pointer hover:border-primary/40 transition-colors"
              onClick={() => onSelectDraft(draft)}
            >
              <CardContent className="p-4">
                <div className="flex items-start justify-between gap-2 mb-2">
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-foreground truncate">
                      {assetDisplayName(draft)}
                    </p>
                    {typeBadge && (
                      <span className={`inline-block text-[10px] font-mono font-medium px-1.5 py-0.5 rounded border mt-1 ${typeBadge.bg}`}>
                        {typeBadge.label}
                      </span>
                    )}
                  </div>
                  <Eye className="h-4 w-4 text-muted-foreground shrink-0 mt-0.5" />
                </div>
                <div className="flex items-center justify-between pt-2 border-t border-border">
                  <span className="text-[10px] text-muted-foreground font-mono">
                    {new Date(draft.createdAt).toLocaleDateString()}
                  </span>
                  {draft.feedback.length > 0 && (
                    <span className="text-[10px] text-muted-foreground flex items-center gap-0.5">
                      <MessageSquare className="h-3 w-3" />
                      {draft.feedback.length} revision{draft.feedback.length !== 1 ? "s" : ""}
                    </span>
                  )}
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Library Tab                                                        */
/* ------------------------------------------------------------------ */

function LibraryTab({
  assets,
  onSelectAsset,
}: {
  assets: AssetEntry[];
  onSelectAsset: (asset: AssetEntry) => void;
}) {
  const [searchQuery, setSearchQuery] = useState("");
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const filtered = assets.filter((a) => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    const name = assetDisplayName(a).toLowerCase();
    const type = a.type.toLowerCase();
    return name.includes(q) || type.includes(q);
  });

  return (
    <div>
      {/* Search bar */}
      <div className="relative mb-4">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search by title, client, or type..."
          className="w-full pl-9 pr-3 py-2 text-sm rounded-md border border-border bg-secondary/30 text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary"
        />
      </div>

      {filtered.length === 0 ? (
        <div className="text-center py-16 text-muted-foreground">
          <Package className="h-10 w-10 mx-auto mb-3 opacity-40" />
          <p className="text-lg font-medium">
            {assets.length === 0 ? "No assets generated yet" : "No matching assets"}
          </p>
          <p className="text-sm mt-1">
            {assets.length === 0
              ? "Create your first asset from the Generate tab."
              : "Try a different search term."}
          </p>
        </div>
      ) : (
        <div className="rounded-lg border border-border overflow-hidden">
          {/* Table header */}
          <div className="grid grid-cols-[1fr_1fr_120px_80px] gap-2 px-4 py-2.5 border-b border-border bg-secondary/30 text-[10px] uppercase tracking-wider text-muted-foreground font-medium">
            <span>Type</span>
            <span>Scope</span>
            <span>Date</span>
            <span>Status</span>
          </div>

          {/* Table rows */}
          {filtered.map((asset) => {
            const typeBadge = TYPE_BADGES[asset.type];
            const statusBadge = STATUS_BADGES[asset.status];
            const isExpanded = expandedId === asset.id;
            const client = CLIENTS.find((c) => c.slug === asset.clientSlug);
            const feature = FEATURES.find((f) => f.id === asset.featureId);
            const scope = client?.name || feature?.name || "All clients";

            return (
              <div key={asset.id}>
                <div
                  onClick={() => onSelectAsset(asset)}
                  className="grid grid-cols-[1fr_1fr_120px_80px] gap-2 items-center px-4 py-3 border-b border-border last:border-b-0 cursor-pointer hover:bg-secondary/30 transition-colors"
                >
                  {/* Type badge */}
                  <div className="flex items-center gap-2 min-w-0">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setExpandedId(isExpanded ? null : asset.id);
                      }}
                      className="p-0.5 rounded hover:bg-secondary transition-colors"
                    >
                      <ChevronRight className={`h-3 w-3 text-muted-foreground transition-transform ${isExpanded ? "rotate-90" : ""}`} />
                    </button>
                    {typeBadge && (
                      <span className={`text-[10px] font-mono font-medium px-1.5 py-0.5 rounded border shrink-0 ${typeBadge.bg}`}>
                        {typeBadge.label}
                      </span>
                    )}
                  </div>

                  {/* Client / scope */}
                  <span className="text-sm text-foreground truncate">{scope}</span>

                  {/* Date */}
                  <span className="text-xs text-muted-foreground font-mono">
                    {new Date(asset.createdAt).toLocaleDateString()}
                  </span>

                  {/* Status */}
                  {statusBadge && (
                    <span className={`text-[10px] font-mono font-medium px-1.5 py-0.5 rounded border text-center ${statusBadge.bg}`}>
                      {statusBadge.label}
                    </span>
                  )}
                </div>

                {/* Expanded metadata row */}
                {isExpanded && (
                  <div className="px-4 py-3 bg-secondary/10 border-b border-border">
                    <div className="grid grid-cols-2 gap-x-4 gap-y-1 text-xs">
                      {asset.notes && (
                        <div className="col-span-2">
                          <span className="text-muted-foreground">Notes: </span>
                          <span className="text-foreground">{asset.notes}</span>
                        </div>
                      )}
                      {asset.feedback.length > 0 && (
                        <div className="col-span-2">
                          <span className="text-muted-foreground">Feedback history: </span>
                          <span className="text-foreground">{asset.feedback.map((f) => typeof f === "string" ? f : f.text).join(" → ")}</span>
                        </div>
                      )}
                      {asset.htmlPath && (
                        <div>
                          <span className="text-muted-foreground">HTML: </span>
                          <span className="text-foreground font-mono text-[10px]">{asset.htmlPath}</span>
                        </div>
                      )}
                      {asset.pdfPath && (
                        <div>
                          <span className="text-muted-foreground">PDF: </span>
                          <span className="text-foreground font-mono text-[10px]">{asset.pdfPath}</span>
                        </div>
                      )}
                      <div>
                        <span className="text-muted-foreground">Format: </span>
                        <span className="text-foreground">{asset.format}</span>
                      </div>
                      <div>
                        <span className="text-muted-foreground">ID: </span>
                        <span className="text-foreground font-mono text-[10px]">{asset.id}</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 mt-2">
                      {asset.status === "final" && asset.pdfPath && (
                        <DownloadPdfButton assetId={asset.id} label={assetDisplayName(asset)} />
                      )}
                      {asset.status === "final" && (
                        <Button
                          size="sm"
                          variant="outline"
                          className="gap-1"
                          onClick={(e) => {
                            e.stopPropagation();
                            onSelectAsset(asset);
                          }}
                        >
                          <Eye className="h-3 w-3" />
                          View HTML
                        </Button>
                      )}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Main Page                                                          */
/* ------------------------------------------------------------------ */

export default function Assets() {
  const { data: assets, loading } = useApiData<AssetEntry[]>("/api/assets", []);
  const { apiPost, apiDelete, apiDownload } = useAuth();
  const queryClient = useQueryClient();

  const [activeTab, setActiveTab] = useState<TabKey>("generate");
  const [wizardOpen, setWizardOpen] = useState(false);
  const [viewingAsset, setViewingAsset] = useState<AssetEntry | null>(null);
  const [generating, setGenerating] = useState(false);

  // Split assets into drafts and all
  const drafts = assets.filter((a) => a.status === "draft");

  // Refresh assets list
  const refresh = useCallback(() => {
    queryClient.invalidateQueries({ queryKey: ["/api/assets"] });
  }, [queryClient]);

  // Generate a new asset
  const handleGenerate = useCallback(async (params: Record<string, string>) => {
    setGenerating(true);
    try {
      if (params.type === "weekly-brief") {
        // Weekly brief goes straight to final via the shortcut endpoint
        const result = await apiPost<{ id: string; pdfUrl: string }>("/api/assets/generate-brief", {
          style: params.style || "A",
        });
        if (result?.pdfUrl) {
          const filename = `weekly-brief-${params.style || "A"}-${new Date().toISOString().slice(0, 10)}.pdf`;
          await apiDownload(result.pdfUrl, filename);
          toast.success("Weekly Brief generated and downloaded");
        } else {
          toast.error("Generation failed");
        }
      } else {
        const result = await apiPost<{ id: string; htmlUrl: string }>("/api/assets/generate", params);
        if (result?.id) {
          toast.success("Draft generated — click to preview");
          refresh();
        } else {
          toast.error("Generation failed");
        }
      }
    } catch {
      toast.error("Generation failed");
    }
    setGenerating(false);
    refresh();
  }, [apiPost, apiDownload, refresh]);

  // Regenerate with feedback
  const handleRegenerate = useCallback(async (id: string, feedback: string) => {
    try {
      const result = await apiPost<{ id: string; updatedAt: number }>(`/api/assets/${id}/regenerate`, { feedback });
      if (!result) {
        toast.error("Regeneration failed");
        return;
      }

      toast.success("Asset regenerated with feedback");
      refresh();
      // Update the viewing asset's feedback list and updatedAt locally
      setViewingAsset((prev) =>
        prev && prev.id === id
          ? { ...prev, feedback: [...prev.feedback, feedback], updatedAt: result.updatedAt }
          : prev
      );
    } catch {
      toast.error("Regeneration failed");
    }
  }, [apiPost, refresh]);

  // Approve draft to final PDF
  const handleApprove = useCallback(async (id: string) => {
    const result = await apiPost<{ id: string; pdfUrl: string }>(`/api/assets/${id}/approve`);
    if (result) {
      toast.success("Asset approved — PDF generated");
      refresh();
      setViewingAsset((prev) =>
        prev && prev.id === id
          ? { ...prev, status: "final", pdfPath: result.pdfUrl }
          : prev
      );
    } else {
      toast.error("Approval failed");
    }
  }, [apiPost, refresh]);

  // Discard / delete asset
  const handleDiscard = useCallback(async (id: string) => {
    const result = await apiDelete(`/api/assets/${id}`);
    if (result !== null) {
      toast.success("Asset deleted");
      refresh();
    } else {
      toast.error("Delete failed");
    }
  }, [apiDelete, refresh]);

  // When assets update, sync the viewing asset with latest data.
  // Uses a ref to avoid an infinite loop (setViewingAsset would re-trigger).
  const viewingAssetRef = useRef(viewingAsset);
  viewingAssetRef.current = viewingAsset;

  useEffect(() => {
    if (viewingAssetRef.current) {
      const updated = assets.find((a) => a.id === viewingAssetRef.current!.id);
      if (updated) {
        setViewingAsset(updated);
      }
    }
  }, [assets]);

  /* Loading skeleton */
  if (loading) {
    return (
      <Layout>
        <div className="mb-8">
          <h1 className="text-2xl font-semibold text-foreground">Assets</h1>
          <p className="text-sm text-muted-foreground mt-1">Generated deliverables and documentation</p>
        </div>
        <div className="animate-pulse space-y-6">
          <div className="h-10 bg-secondary rounded w-full max-w-lg" />
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="h-32 bg-secondary rounded-lg" />
            ))}
          </div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-2xl font-semibold text-foreground">Assets</h1>
        <p className="text-sm text-muted-foreground mt-1">
          {assets.length} asset{assets.length !== 1 ? "s" : ""} &middot;{" "}
          {drafts.length} draft{drafts.length !== 1 ? "s" : ""}
        </p>
      </div>

      {/* Tabs + New Asset button */}
      <div className="relative mb-6">
        <div className="flex items-center border-b border-border">
          {([
            { key: "generate" as TabKey, label: "Generate", count: drafts.length },
            { key: "library" as TabKey, label: "Library", count: assets.length },
          ]).map((tab) => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              className={`flex-1 text-center px-4 py-2.5 text-sm font-medium whitespace-nowrap transition-colors border-b-2 -mb-px ${
                activeTab === tab.key
                  ? "border-primary text-foreground"
                  : "border-transparent text-muted-foreground hover:text-foreground"
              }`}
            >
              {tab.label}
              <span className="ml-1.5 text-[10px] font-mono text-muted-foreground">({tab.count})</span>
            </button>
          ))}
          {activeTab === "generate" && (
            <Button size="sm" className="gap-2 ml-4 shrink-0" onClick={() => setWizardOpen(true)} disabled={generating}>
              {generating ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
              New Asset
            </Button>
          )}
        </div>
      </div>

      {/* Tab content */}
      {activeTab === "generate" && (
        <div className="space-y-6">
          <SuggestedAssetsBanner assets={assets} />
          <ActiveDrafts
            drafts={drafts}
            onSelectDraft={(asset) => setViewingAsset(asset)}
          />
          {drafts.length === 0 && (
            <div className="text-center py-16 text-muted-foreground">
              <Package className="h-10 w-10 mx-auto mb-3 opacity-40" />
              <p className="text-lg font-medium">No active drafts</p>
              <p className="text-sm mt-1">Click "New Asset" to generate your first deliverable.</p>
            </div>
          )}
        </div>
      )}

      {activeTab === "library" && (
        <LibraryTab
          assets={assets}
          onSelectAsset={(asset) => setViewingAsset(asset)}
        />
      )}

      {/* New Asset Wizard dialog */}
      <NewAssetWizard
        open={wizardOpen}
        onClose={() => setWizardOpen(false)}
        onGenerate={handleGenerate}
      />

      {/* Draft/Final Viewer overlay */}
      {viewingAsset && (
        <DraftViewer
          asset={viewingAsset}
          onClose={() => setViewingAsset(null)}
          onRegenerate={handleRegenerate}
          onApprove={handleApprove}
          onDiscard={handleDiscard}
        />
      )}
    </Layout>
  );
}
