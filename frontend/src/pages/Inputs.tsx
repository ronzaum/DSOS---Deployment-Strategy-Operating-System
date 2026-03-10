import { useState, useCallback, useRef, useEffect } from "react";
import { useQueryClient } from "@tanstack/react-query";
import {
  ArrowLeft,
  BarChart2,
  ClipboardList,
  FileText,
  Lightbulb,
  Mail,
  Mic,
  Plus,
  Upload,
  Users,
  Wand2,
} from "lucide-react";
import { toast } from "sonner";

import { Layout } from "@/components/Layout";
import { useApiData } from "@/hooks/useApiData";
import { useAuth } from "@/contexts/AuthContext";
import { FALLBACK_INPUTS } from "@/data/fallbacks";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Sheet,
  SheetContent,
} from "@/components/ui/sheet";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";

// --- Constants ------------------------------------------------------------

import { API_BASE } from "@/config/api";

/** Known clients, mirroring KNOWN_CLIENTS in api/parsers/inputs.js */
const KNOWN_CLIENTS = [
  { slug: "syska_hennessy", name: "Syska Hennessy" },
  { slug: "gpd_group",      name: "GPD Group" },
  { slug: "auld_white",     name: "Auld & White" },
  { slug: "4creeks",        name: "4Creeks" },
  { slug: "sjb",            name: "SJB" },
  { slug: "general",        name: "General / Field Notes" },
];

// --- Types ----------------------------------------------------------------

interface InputRow {
  date:      string;
  client:    string;
  file:      string;
  type:      string;
  people:    string;
  keyPoints: string;
}

interface ClientCard {
  slug:       string;
  name:       string;
  summary:    string;
  inputCount: number;
}

interface InputsData {
  index:   InputRow[];
  clients: ClientCard[];
}

interface ClientInputsData {
  name:    string;
  summary: string;
  inputs:  InputRow[];
}

interface TranslationRow {
  filename: string;
  date:     string;
  status:   string;
}

// Cross-client types used by the top-level Translations layer (Step 4 / PLAN-024)
interface ItemEntry {
  type: string;
  text: string;
}

// Brief layer types (PLAN-025)
interface BriefItem {
  id:          string;
  filename:    string;
  title:       string;
  type:        string;
  status:      string;
  clients:     string[];
  sources:     string[];
  created:     string;
  linearId:    string;
  linearUrl:   string;
  description: string;
  ronsNotes:   string;
}

interface CrossClientTranslationRow {
  filename:   string;
  date:       string;
  status:     string;
  client:     string;
  clientName: string;
  items:      ItemEntry[];
}

interface CoverageClient {
  slug:        string;
  name:        string;
  untranslated: string[];
  translated:   string[];
}

// Analyse layer types (PLAN-026)
interface AnalysisItem {
  title:           string;
  disciplineTag:   string;
  intentTag:       string;
  actionTag:       string;
  inPractice:      string;
  codeStandard:    string;
  failureMode:     string;
  productCoverage: string;
  clientName:      string;
  date:            string;
}

interface AnalysisRow {
  client:     string;
  clientName: string;
  filename:   string;
  date:       string;
  items:      AnalysisItem[];
}

interface AnalysisCoverageClient {
  slug:        string;
  name:        string;
  unanalysed:  string[];
  analysed:    string[];
}

// --- Helpers --------------------------------------------------------------

/**
 * Return the first 3 non-empty, non-heading lines of a summary string
 * for use in the client card preview.
 */
function summaryPreview(summary: string): string {
  return summary
    .split("\n")
    .map(l => l.trim())
    .filter(l => l && !l.startsWith("#"))
    .slice(0, 3)
    .join("\n");
}

// --- Page -----------------------------------------------------------------

export default function Inputs() {
  const queryClient = useQueryClient();
  const { token, apiFetch, apiPost } = useAuth();

  // All-clients data — polled every 30s via useApiData
  const { data, loading } = useApiData<InputsData>("/api/inputs", FALLBACK_INPUTS);

  // Top-level layer navigation: "capture" (raw inputs), "translate" (cross-client translations),
  // "brief" (curated product brief items — PLAN-025), "analyse" (AEC analysis — PLAN-026)
  const [activeLayer, setActiveLayer] = useState<"capture" | "translate" | "brief" | "analyse">("capture");

  // Navigation: null = all-clients grid, string = per-client drilldown
  const [selectedClient, setSelectedClient] = useState<string | null>(null);

  // Per-client data (fetched on demand when a card is clicked)
  const [clientData, setClientData]     = useState<ClientInputsData | null>(null);
  const [clientLoading, setClientLoading] = useState(false);

  // File viewer state
  const [viewingFile, setViewingFile] = useState<{ filename: string; content: string | null; binary: boolean } | null>(null);

  const openFile = useCallback(async (slug: string, filename: string) => {
    try {
      const result = await apiFetch<{ filename: string; content: string | null; binary: boolean }>(
        `/api/inputs/${slug}/${encodeURIComponent(filename)}`
      );
      if (!result) {
        toast.error("File not available");
        return;
      }
      setViewingFile(result);
    } catch {
      toast.error("Could not load file");
    }
  }, [apiFetch]);

  // Upload modal state
  const [draggedFile,  setDraggedFile]  = useState<File | null>(null);
  const [uploadClient, setUploadClient] = useState<string>("");
  const [uploading,    setUploading]    = useState(false);

  // --- Per-client navigation ---

  const openClient = useCallback(async (slug: string) => {
    setSelectedClient(slug);
    setClientLoading(true);
    try {
      const result = await apiFetch<ClientInputsData>(`/api/inputs/${slug}`);
      setClientData(result);
    } catch {
      setClientData(null);
    } finally {
      setClientLoading(false);
    }
  }, [apiFetch]);

  const goBack = () => {
    setSelectedClient(null);
    setClientData(null);
  };

  // --- Drag-and-drop handlers ---

  const [isDragging, setIsDragging] = useState(false);
  // Counter tracks nested dragenter/dragleave events so we only clear on real zone exit
  const dragCountRef = useRef(0);

  const handleDragEnter = (e: React.DragEvent) => {
    e.preventDefault();
    dragCountRef.current++;
    if (e.dataTransfer.types.includes("Files")) setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    dragCountRef.current--;
    if (dragCountRef.current === 0) setIsDragging(false);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = "copy";
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    dragCountRef.current = 0;
    setIsDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) {
      setDraggedFile(file);
      // Pre-select the current client if we're in per-client view
      setUploadClient(selectedClient ?? "");
    }
  };

  // --- Upload handler ---

  const handleUpload = async () => {
    if (!draggedFile || !uploadClient) return;
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append("file", draggedFile);
      fd.append("client", uploadClient);

      // Send multipart/form-data — cannot use apiPost (it serialises to JSON).
      // Auth token from context; browser sets the correct Content-Type boundary.
      const res = await fetch(`${API_BASE}/api/inputs/upload`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
        body: fd,
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);

      toast.success("Input saved — processing in background");

      // Invalidate all-clients cache so the grid reflects the new input count
      queryClient.invalidateQueries({ queryKey: ["/api/inputs"] });

      // If we're in per-client view, refresh that client's data too
      if (selectedClient) {
        openClient(selectedClient);
      }

      setDraggedFile(null);
    } catch {
      toast.error("Upload failed");
    } finally {
      setUploading(false);
    }
  };

  // --- Quick capture state (033) ---
  const [captureOpen,       setCaptureOpen]       = useState(false);
  const [captureDesc,       setCaptureDesc]       = useState("");
  const [captureType,       setCaptureType]       = useState("note");
  const [captureDiscipline, setCaptureDiscipline] = useState("general");
  const [captureClient,     setCaptureClient]     = useState("general");
  const [capturing,         setCapturing]         = useState(false);

  const handleCapture = async () => {
    if (!captureDesc.trim()) return;
    setCapturing(true);
    try {
      await apiPost("/api/inputs/capture", {
        description: captureDesc.trim(),
        type: captureType,
        discipline: captureDiscipline,
        client: captureClient,
      });
      toast.success("Signal captured");
      queryClient.invalidateQueries({ queryKey: ["/api/inputs"] });

      // Navigate to the relevant client's input list
      openClient(captureClient);

      // Reset form
      setCaptureOpen(false);
      setCaptureDesc("");
      setCaptureType("note");
      setCaptureDiscipline("general");
      setCaptureClient("general");
    } catch {
      toast.error("Capture failed");
    } finally {
      setCapturing(false);
    }
  };

  // --- Render ---------------------------------------------------------------

  return (
    <Layout>
      {/* Page header */}
      <div className="mb-7">
        <h1 className="text-2xl font-semibold text-foreground tracking-tight">Inputs</h1>
        <p className="text-sm text-muted-foreground mt-1">Raw document pipeline · five clients</p>
      </div>

      {/* Top-level layer tab bar — full-width Capture | Translate | Brief | Analyse */}
      <div className="flex w-full border-b border-border mb-8">
        {(["capture", "translate", "brief", "analyse"] as const).map(layer => (
          <button
            key={layer}
            onClick={() => {
              // Switching back to capture resets the per-client drilldown
              if (layer === "capture") goBack();
              setActiveLayer(layer);
            }}
            className={`flex-1 text-center py-3 text-xs font-mono uppercase tracking-widest transition-colors border-b-2 -mb-px ${
              activeLayer === layer
                ? "border-primary text-foreground font-medium"
                : "border-transparent text-muted-foreground hover:text-foreground"
            }`}
          >
            {{ capture: "Capture", translate: "Translate", brief: "Brief", analyse: "Analyse" }[layer]}
          </button>
        ))}
      </div>

      {/* Drag-and-drop zone covers the full page content area */}
      <div
        className={`relative space-y-8 min-h-[calc(100vh-6rem)] rounded-lg transition-colors ${
          isDragging ? "ring-2 ring-primary/40 ring-inset bg-primary/[0.03]" : ""
        }`}
        onDragEnter={handleDragEnter}
        onDragLeave={handleDragLeave}
        onDragOver={handleDragOver}
        onDrop={handleDrop}
      >
        {isDragging && (
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-20">
            <div className="flex flex-col items-center gap-3 text-primary/60">
              <Upload className="h-10 w-10" />
              <p className="text-sm font-mono">Drop to upload</p>
            </div>
          </div>
        )}
        {activeLayer === "translate" ? (
          // --- Cross-client Translate layer (PLAN-024) ---
          <TranslationsView apiFetch={apiFetch} apiPost={apiPost} token={token} />
        ) : activeLayer === "brief" ? (
          // --- Brief layer (PLAN-025) ---
          <BriefView apiFetch={apiFetch} apiPost={apiPost} token={token} />
        ) : activeLayer === "analyse" ? (
          // --- Analyse layer (PLAN-026) ---
          <AnalyseView apiFetch={apiFetch} apiPost={apiPost} token={token} />
        ) : selectedClient ? (
          // --- Per-client view ---
          <PerClientView
            clientData={clientData}
            loading={clientLoading}
            onBack={goBack}
            slug={selectedClient}
            onViewFile={openFile}
          />
        ) : (
          // --- All-clients view ---
          <AllClientsView
            data={data}
            loading={loading}
            onSelectClient={openClient}
            apiFetch={apiFetch}
            openFile={openFile}
            onNewSignal={() => setCaptureOpen(true)}
          />
        )}
      </div>

      {/* File viewer modal — opens when a table row is clicked */}
      <Dialog
        open={!!viewingFile}
        onOpenChange={(open) => { if (!open) setViewingFile(null); }}
      >
        <DialogContent className="sm:max-w-3xl max-h-[80vh] flex flex-col">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-base font-semibold font-mono">
              <FileText className="h-4 w-4 text-primary shrink-0" />
              {viewingFile?.filename}
            </DialogTitle>
          </DialogHeader>
          <div className="flex-1 overflow-auto rounded-md border border-border bg-secondary/30 p-4 mt-2">
            {viewingFile?.binary ? (
              <p className="text-sm text-muted-foreground italic">
                Binary file — preview not available
              </p>
            ) : (
              <pre className="text-xs text-foreground font-mono whitespace-pre-wrap leading-relaxed">
                {viewingFile?.content}
              </pre>
            )}
          </div>
          <DialogFooter className="pt-2">
            <Button variant="ghost" onClick={() => setViewingFile(null)}>
              Close
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Upload modal — opens when a file is dropped anywhere on the page */}
      <Dialog
        open={!!draggedFile}
        onOpenChange={(open) => { if (!open) setDraggedFile(null); }}
      >
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-base font-semibold">
              <Upload className="h-4 w-4 text-primary" />
              Save Input
            </DialogTitle>
          </DialogHeader>

          <div className="space-y-4 py-2">
            {/* File name */}
            <div className="flex items-center gap-2 rounded-md border border-border bg-secondary/40 px-3 py-2">
              <FileText className="h-4 w-4 text-muted-foreground shrink-0" />
              <span className="text-sm text-foreground truncate font-mono">
                {draggedFile?.name}
              </span>
            </div>

            {/* Client selector */}
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
                Client
              </label>
              <Select value={uploadClient} onValueChange={setUploadClient}>
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Select a client…" />
                </SelectTrigger>
                <SelectContent>
                  {KNOWN_CLIENTS.map((c) => (
                    <SelectItem key={c.slug} value={c.slug}>
                      {c.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <DialogFooter>
            <Button
              variant="ghost"
              onClick={() => setDraggedFile(null)}
              disabled={uploading}
            >
              Cancel
            </Button>
            <Button
              onClick={handleUpload}
              disabled={!uploadClient || uploading}
            >
              {uploading ? "Uploading…" : "Save Input"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      {/* Quick capture modal (033) */}
      <Dialog
        open={captureOpen}
        onOpenChange={(open) => { if (!open) setCaptureOpen(false); }}
      >
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-base font-semibold">
              <Lightbulb className="h-4 w-4 text-amber-400" />
              New Signal
            </DialogTitle>
          </DialogHeader>

          <div className="space-y-4 py-2">
            {/* Description (required) */}
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
                Description
              </label>
              <textarea
                value={captureDesc}
                onChange={e => setCaptureDesc(e.target.value)}
                placeholder="Describe the signal, observation, or note…"
                rows={3}
                className="w-full rounded-md border border-border bg-secondary/30 px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground/60 focus:outline-none focus:ring-1 focus:ring-primary/40 transition-colors resize-none"
              />
            </div>

            {/* Type selector */}
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
                Type
              </label>
              <Select value={captureType} onValueChange={setCaptureType}>
                <SelectTrigger className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {["note", "checklist", "transcript", "meeting-notes", "email"].map(t => (
                    <SelectItem key={t} value={t}>{t}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Discipline selector */}
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
                Discipline
              </label>
              <Select value={captureDiscipline} onValueChange={setCaptureDiscipline}>
                <SelectTrigger className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {["general", "mep", "structural", "civil", "architectural"].map(d => (
                    <SelectItem key={d} value={d}>{d}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Client selector */}
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
                Client
              </label>
              <Select value={captureClient} onValueChange={setCaptureClient}>
                <SelectTrigger className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {KNOWN_CLIENTS.map(c => (
                    <SelectItem key={c.slug} value={c.slug}>{c.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <DialogFooter>
            <Button
              variant="ghost"
              onClick={() => setCaptureOpen(false)}
              disabled={capturing}
            >
              Cancel
            </Button>
            <Button
              onClick={handleCapture}
              disabled={!captureDesc.trim() || capturing}
            >
              {capturing ? "Saving…" : "Capture Signal"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </Layout>
  );
}

// --- File-type icon map (018) ---------------------------------------------
// Maps the `type` string from the parser/upload handler to a lucide icon.
// Typed as a concrete FC so it can be used directly in JSX without type errors.
type IconFC = React.FC<{ className?: string }>;

const FILE_TYPE_ICON: Record<string, IconFC> = {
  transcript:      Mic,
  email:           Mail,
  "meeting-note":  Users,
  "meeting-notes": Users,
  checklist:       ClipboardList,
  report:          BarChart2,
};

function fileTypeIcon(type: string): IconFC {
  return FILE_TYPE_ICON[type.toLowerCase()] ?? FileText;
}

// --- TranslationsView (PLAN-024, Steps 5–8) --------------------------------
// Cross-client layer: signal board + translations list + untranslated files window.
// Rendered when the top-level "Translations" tab is active.

function TranslationsView({
  apiFetch,
  apiPost,
  token,
}: {
  apiFetch: <T>(path: string) => Promise<T | null>;
  apiPost:  <T>(path: string, body?: unknown) => Promise<T | null>;
  token:    string | null;
}) {
  // All translations across every client (with parsed items)
  const [translations, setTranslations] = useState<CrossClientTranslationRow[]>([]);
  // Per-client translated / untranslated coverage data
  const [coverage, setCoverage]         = useState<CoverageClient[]>([]);
  const [loadingData, setLoadingData]   = useState(true);

  // When non-null, render TranslationDetail instead of the main content
  const [activeTranslation, setActiveTranslation] = useState<{ client: string; filename: string } | null>(null);

  // In-flight "generating" flag per client slug
  const [generating, setGenerating] = useState<Record<string, boolean>>({});

  // "Add to Brief" tracking — keyed by `${clientName}||${text}` (PLAN-025)
  const [addedToBrief,  setAddedToBrief]  = useState<Set<string>>(new Set());
  const [addingToBrief, setAddingToBrief] = useState<Set<string>>(new Set());

  // Per-client checkbox selections for the untranslated files window
  const [selectedUntranslated, setSelectedUntranslated] = useState<Record<string, Set<string>>>({});

  // --- Data fetching -------------------------------------------------------

  const fetchData = useCallback(async () => {
    try {
      const [trResult, covResult] = await Promise.all([
        apiFetch<{ translations: CrossClientTranslationRow[] }>("/api/inputs/translations"),
        apiFetch<{ clients: CoverageClient[] }>("/api/inputs/coverage"),
      ]);
      setTranslations(trResult?.translations ?? []);
      setCoverage(covResult?.clients ?? []);
    } catch {
      // leave existing state on error
    } finally {
      setLoadingData(false);
    }
  }, [apiFetch]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  /** Re-fetches both endpoints after a translation is created. */
  const refreshData = async () => {
    try {
      const [trResult, covResult] = await Promise.all([
        apiFetch<{ translations: CrossClientTranslationRow[] }>("/api/inputs/translations"),
        apiFetch<{ clients: CoverageClient[] }>("/api/inputs/coverage"),
      ]);
      setTranslations(trResult?.translations ?? []);
      setCoverage(covResult?.clients ?? []);
    } catch {
      // swallow — stale data is acceptable
    }
  };

  // --- Early returns -------------------------------------------------------

  // When a translation row is clicked, show TranslationDetail in-place
  if (activeTranslation !== null) {
    return (
      <TranslationDetail
        slug={activeTranslation.client}
        filename={activeTranslation.filename}
        onBack={() => setActiveTranslation(null)}
        apiFetch={apiFetch}
        apiPost={apiPost}
        token={token}
      />
    );
  }

  if (loadingData) {
    return <p className="text-sm text-muted-foreground">Loading…</p>;
  }

  // --- Derived signal board data -------------------------------------------

  // Flatten all items from all translations, attaching client attribution
  const allItems = translations.flatMap(t =>
    t.items.map(i => ({ ...i, clientName: t.clientName, date: t.date }))
  );
  const features  = allItems.filter(i => i.type.toLowerCase() === "feature");
  const bugs      = allItems.filter(i => i.type.toLowerCase() === "bug");
  const questions = allItems.filter(i => i.type.toLowerCase() === "question");

  // --- Untranslated file checkbox helpers ----------------------------------

  const toggleUntranslated = (slug: string, filename: string) => {
    setSelectedUntranslated(prev => {
      const existing = new Set(prev[slug] ?? []);
      if (existing.has(filename)) existing.delete(filename);
      else existing.add(filename);
      return { ...prev, [slug]: existing };
    });
  };

  const handleCreateTranslation = async (slug: string) => {
    const files = [...(selectedUntranslated[slug] ?? [])];
    if (files.length === 0) return;

    setGenerating(prev => ({ ...prev, [slug]: true }));
    try {
      const result = await apiPost<{ filename: string }>(
        `/api/inputs/${slug}/translations`,
        { sourceFiles: files }
      );
      if (!result) throw new Error("null response");
      toast.success("Translation created");
      // Clear selection for this client
      setSelectedUntranslated(prev => ({ ...prev, [slug]: new Set() }));
      await refreshData();
      setActiveTranslation({ client: slug, filename: result.filename });
    } catch {
      toast.error("Generation failed");
    } finally {
      setGenerating(prev => ({ ...prev, [slug]: false }));
    }
  };

  // --- "Add to Brief" handler (PLAN-025) -----------------------------------

  const handleAddToBrief = async (item: { type: string; text: string; clientName: string }) => {
    const key = `${item.clientName}||${item.text}`;
    setAddingToBrief(prev => new Set([...prev, key]));
    try {
      await apiPost("/api/inputs/brief", {
        type:    item.type,
        text:    item.text,
        clients: [item.clientName],
        sources: [],
      });
      setAddedToBrief(prev => new Set([...prev, key]));
      toast.success("Added to Brief");
    } catch {
      toast.error("Failed to add");
    } finally {
      setAddingToBrief(prev => {
        const next = new Set(prev);
        next.delete(key);
        return next;
      });
    }
  };

  // -------------------------------------------------------------------------

  return (
    <div className="divide-y divide-border">

      {/* ── Section 1: Signal Board ─────────────────────────────────────── */}
      <section className="space-y-4 pb-8">
        <div className="flex items-baseline gap-3">
          <h2 className="text-sm font-semibold text-foreground uppercase tracking-wider">
            Signal Board
          </h2>
          <span className="text-xs text-muted-foreground/50 font-mono">aggregated from all client translations</span>
        </div>

        {allItems.length === 0 ? (
          <p className="text-sm text-muted-foreground italic">
            No items yet — create translations to populate the signal board
          </p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {[
              { label: "Feature",  items: features,  dot: "bg-emerald-400" },
              { label: "Bug",      items: bugs,      dot: "bg-red-400"     },
              { label: "Question", items: questions, dot: "bg-amber-400"   },
            ].map(({ label, items, dot }) =>
              items.length === 0 ? null : (
                <div key={label} className="rounded-md border border-border bg-card p-4 space-y-3">
                  <p className="text-xs font-semibold text-foreground uppercase tracking-wider font-mono">
                    {label}
                  </p>
                  <ul className="space-y-2.5 max-h-56 overflow-y-auto pr-1">
                    {items.map((item, idx) => {
                      const briefKey  = `${item.clientName}||${item.text}`;
                      const isAdded   = addedToBrief.has(briefKey);
                      const isAdding  = addingToBrief.has(briefKey);
                      return (
                        <li key={idx} className="space-y-0.5">
                          {/* Dot + item text */}
                          <div className="flex items-start gap-1.5">
                            <span className={`mt-1.5 w-1.5 h-1.5 rounded-full shrink-0 ${dot}`} />
                            <p className="text-xs text-foreground leading-relaxed">{item.text}</p>
                          </div>
                          <div className="flex items-center justify-between gap-2 pl-3">
                            <p className="text-xs text-muted-foreground/60 font-mono">
                              {item.clientName} · {item.date}
                            </p>
                            {/* Add to Brief — more visible when not yet added */}
                            <Button
                              size="sm"
                              variant={isAdded ? "ghost" : "outline"}
                              disabled={isAdded || isAdding}
                              onClick={() => handleAddToBrief(item)}
                              className={`text-xs h-6 px-2 shrink-0 ${isAdded ? "text-muted-foreground" : "text-primary border-primary/40 hover:bg-primary/5"}`}
                            >
                              {isAdded ? "Added" : isAdding ? "Adding…" : "+ Brief"}
                            </Button>
                          </div>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              )
            )}
          </div>
        )}
      </section>

      {/* ── Section 2: All Translations cross-client table ──────────────── */}
      <section className="space-y-3 py-8">
        <h2 className="text-sm font-semibold text-foreground uppercase tracking-wider">
          Translations
        </h2>

        {translations.length === 0 ? (
          <p className="text-sm text-muted-foreground italic">No translations yet</p>
        ) : (
          <div className="rounded-md border border-border overflow-hidden">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border bg-secondary/50 text-left">
                  <Th>Date</Th>
                  <Th>Client</Th>
                  <Th>File</Th>
                  <Th>Status</Th>
                </tr>
              </thead>
              <tbody>
                {translations.map((row) => (
                  <tr
                    key={`${row.client}-${row.filename}`}
                    onClick={() => setActiveTranslation({ client: row.client, filename: row.filename })}
                    className="border-b border-border last:border-0 hover:bg-secondary/30 transition-colors cursor-pointer"
                  >
                    <Td className="font-mono text-xs text-muted-foreground whitespace-nowrap">
                      {row.date}
                    </Td>
                    <Td className="text-xs text-muted-foreground whitespace-nowrap">
                      {row.clientName}
                    </Td>
                    <Td className="font-mono text-xs text-foreground max-w-[260px] truncate">
                      {row.filename}
                    </Td>
                    <Td>
                      <span
                        className={`inline-flex items-center text-xs font-mono px-1.5 py-0.5 rounded ${
                          row.status === "Reviewed"
                            ? "bg-green-500/10 text-green-400"
                            : "bg-secondary text-muted-foreground"
                        }`}
                      >
                        {row.status}
                      </span>
                    </Td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* ── Section 3: Untranslated Files window ────────────────────────── */}
      <section className="space-y-4 py-8">
        <h2 className="text-sm font-semibold text-foreground uppercase tracking-wider">
          Untranslated Files
        </h2>

        {coverage.length === 0 ? (
          <p className="text-sm text-muted-foreground italic">No coverage data available</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {coverage.map(client => {
              const selected = selectedUntranslated[client.slug] ?? new Set<string>();
              const isGenerating = generating[client.slug] ?? false;

              return (
                <div key={client.slug} className="rounded-md border border-border bg-card p-4 space-y-3">
                  {/* Client sub-heading + Create Translation button */}
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-xs font-semibold text-foreground">{client.name}</p>
                    {selected.size > 0 && (
                      <Button
                        size="sm"
                        onClick={() => handleCreateTranslation(client.slug)}
                        disabled={isGenerating}
                        className="text-xs shrink-0"
                      >
                        <Wand2 className="h-3.5 w-3.5 mr-1.5" />
                        {isGenerating ? "Generating…" : `Create Translation (${selected.size})`}
                      </Button>
                    )}
                  </div>

                  {client.untranslated.length === 0 && client.translated.length === 0 ? (
                    <p className="text-xs text-muted-foreground/60 italic">No inputs</p>
                  ) : (
                    <ul className="space-y-1.5">
                      {/* Untranslated files — checkbox-selectable */}
                      {client.untranslated.map(filename => (
                        <li key={filename} className="flex items-center gap-2">
                          <input
                            type="checkbox"
                            checked={selected.has(filename)}
                            onChange={() => toggleUntranslated(client.slug, filename)}
                            className="accent-primary cursor-pointer shrink-0"
                          />
                          <span className="font-mono text-xs text-foreground truncate">
                            {filename}
                          </span>
                        </li>
                      ))}
                      {/* Translated files — greyed out, no checkbox */}
                      {client.translated.map(filename => (
                        <li key={filename} className="flex items-center gap-2 opacity-50">
                          {/* Spacer to align with checkbox column */}
                          <span className="w-4 h-4 shrink-0" />
                          <span className="font-mono text-xs text-muted-foreground truncate">
                            {filename}
                          </span>
                          <span className="ml-auto text-xs font-mono text-muted-foreground/60 shrink-0">
                            Translated
                          </span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </section>

    </div>
  );
}

// --- BriefView (PLAN-025, Step 8) -----------------------------------------
// Landing page for the Brief layer: two sections (Open, In Linear).
// Clicking a row opens BriefItemDetail in-place.

/** Maps brief item type to a consistent colour badge class pair. */
function briefTypeBadgeClass(type: string): string {
  switch (type.toLowerCase()) {
    case "feature": return "bg-blue-500/10 text-blue-400";
    case "bug":     return "bg-red-500/10 text-red-400";
    case "ask":     return "bg-yellow-500/10 text-yellow-400";
    default:        return "bg-secondary text-muted-foreground";
  }
}

function BriefView({
  apiFetch,
  apiPost,
  token,
}: {
  apiFetch: <T>(path: string) => Promise<T | null>;
  apiPost:  <T>(path: string, body?: unknown) => Promise<T | null>;
  token:    string | null;
}) {
  const [items,       setItems]       = useState<BriefItem[]>([]);
  const [loadingData, setLoadingData] = useState(true);
  // id of the item currently open in detail view — null = list
  const [activeItem,  setActiveItem]  = useState<string | null>(null);
  // Push-to-Linear in-flight state, keyed by item id
  const [pushing,     setPushing]     = useState<Record<string, boolean>>({});

  const fetchItems = useCallback(async () => {
    try {
      const result = await apiFetch<{ items: BriefItem[] }>("/api/inputs/brief");
      setItems(result?.items ?? []);
    } catch {
      // leave existing state on error
    } finally {
      setLoadingData(false);
    }
  }, [apiFetch]);

  useEffect(() => {
    fetchItems();
  }, [fetchItems]);

  // When the sheet closes, refresh so any push/notes changes are reflected
  const handleSheetClose = () => {
    setActiveItem(null);
    fetchItems();
  };

  if (loadingData) {
    return <p className="text-sm text-muted-foreground">Loading…</p>;
  }

  const openItems     = items.filter(i => i.status === "New");
  const inLinearItems = items.filter(i => i.status === "In Linear");

  // Push a brief item to Linear, then refresh the list
  const handlePush = async (item: BriefItem) => {
    setPushing(prev => ({ ...prev, [item.id]: true }));
    try {
      await apiPost(`/api/inputs/brief/${item.id}/push`, {});
      toast.success("Pushed to Linear");
      await fetchItems();
    } catch {
      toast.error("Push failed");
    } finally {
      setPushing(prev => ({ ...prev, [item.id]: false }));
    }
  };

  // Shared table header for both sections
  const BriefTableHead = () => (
    <thead>
      <tr className="border-b border-border bg-secondary/50 text-left">
        <Th>Type</Th>
        <Th>Description</Th>
        <Th>Clients</Th>
        <Th>Action</Th>
      </tr>
    </thead>
  );

  return (
    <>
    <Sheet open={activeItem !== null} onOpenChange={open => { if (!open) handleSheetClose(); }}>
      <SheetContent side="right" className="w-[520px] sm:w-[600px] overflow-y-auto p-6">
        {activeItem && (
          <BriefItemDetail
            id={activeItem}
            onBack={handleSheetClose}
            apiFetch={apiFetch}
            apiPost={apiPost}
            token={token}
          />
        )}
      </SheetContent>
    </Sheet>

    <div className="divide-y divide-border">

      {/* ── Open section ──────────────────────────────────────────────── */}
      <section className="space-y-3 pb-8">
        <div className="flex items-center gap-2">
          <h2 className="text-sm font-semibold text-foreground uppercase tracking-wider">
            Open
          </h2>
          <span className="inline-flex items-center text-xs font-mono px-1.5 py-0.5 rounded bg-secondary text-muted-foreground">
            {openItems.length}
          </span>
        </div>

        {openItems.length === 0 ? (
          <p className="text-sm text-muted-foreground italic">
            No open items — add items from the Signal Board
          </p>
        ) : (
          <div className="rounded-md border border-border overflow-hidden">
            <table className="w-full text-sm">
              <BriefTableHead />
              <tbody>
                {openItems.map(item => (
                  <tr
                    key={item.id}
                    onClick={() => setActiveItem(item.id)}
                    className="border-b border-border last:border-0 hover:bg-secondary/30 transition-colors cursor-pointer"
                  >
                    <Td>
                      <span className={`inline-flex items-center text-xs font-mono px-1.5 py-0.5 rounded ${briefTypeBadgeClass(item.type)}`}>
                        {item.type}
                      </span>
                    </Td>
                    <Td className="text-xs text-foreground max-w-[340px]">
                      <span className="line-clamp-2 leading-relaxed">{item.description || item.title}</span>
                    </Td>
                    <Td className="text-xs text-muted-foreground whitespace-nowrap">
                      {item.clients.join(", ") || "—"}
                    </Td>
                    {/* Action — stops row click so button click doesn't open detail */}
                    <Td onClick={e => e.stopPropagation()}>
                      <Button
                        size="sm"
                        disabled={pushing[item.id]}
                        onClick={() => handlePush(item)}
                        className="text-xs shrink-0"
                      >
                        {pushing[item.id] ? "Pushing…" : "Push to Linear"}
                      </Button>
                    </Td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* ── In Linear section ─────────────────────────────────────────── */}
      <section className="space-y-3 pt-8">
        <div className="flex items-center gap-2">
          <h2 className="text-sm font-semibold text-foreground uppercase tracking-wider">
            In Linear
          </h2>
          <span className="inline-flex items-center text-xs font-mono px-1.5 py-0.5 rounded bg-secondary text-muted-foreground">
            {inLinearItems.length}
          </span>
        </div>

        {inLinearItems.length === 0 ? (
          <p className="text-sm text-muted-foreground italic">No items pushed yet</p>
        ) : (
          <div className="rounded-md border border-border overflow-hidden">
            <table className="w-full text-sm">
              <BriefTableHead />
              <tbody>
                {inLinearItems.map(item => (
                  <tr
                    key={item.id}
                    onClick={() => setActiveItem(item.id)}
                    className="border-b border-border last:border-0 hover:bg-secondary/30 transition-colors cursor-pointer"
                  >
                    <Td>
                      <span className={`inline-flex items-center text-xs font-mono px-1.5 py-0.5 rounded ${briefTypeBadgeClass(item.type)}`}>
                        {item.type}
                      </span>
                    </Td>
                    <Td className="text-xs text-foreground max-w-[340px]">
                      <span className="line-clamp-2 leading-relaxed">{item.description || item.title}</span>
                    </Td>
                    <Td className="text-xs text-muted-foreground whitespace-nowrap">
                      {item.clients.join(", ") || "—"}
                    </Td>
                    {/* Linear ID badge — clickable link if linearUrl is set */}
                    <Td onClick={e => e.stopPropagation()}>
                      {item.linearUrl ? (
                        <a
                          href={item.linearUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center text-xs font-mono px-1.5 py-0.5 rounded bg-primary/10 text-primary hover:bg-primary/20 transition-colors"
                        >
                          {item.linearId || "Linear"}
                        </a>
                      ) : (
                        <span className="inline-flex items-center text-xs font-mono px-1.5 py-0.5 rounded bg-secondary text-muted-foreground">
                          {item.linearId || "In Linear"}
                        </span>
                      )}
                    </Td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

    </div>
    </>
  );
}

// --- BriefItemDetail (PLAN-025, Step 9) ------------------------------------
// Full view of a single brief item. Ron's Notes is editable via PUT.
// Renders Push to Linear (status New) or Open in Linear link (status In Linear).

function BriefItemDetail({
  id,
  onBack,
  apiFetch,
  apiPost,
  token,
}: {
  id:       string;
  onBack:   () => void;
  apiFetch: <T>(path: string) => Promise<T | null>;
  apiPost:  <T>(path: string, body?: unknown) => Promise<T | null>;
  token:    string | null;
}) {
  const [item,         setItem]         = useState<BriefItem | null>(null);
  const [loading,      setLoading]      = useState(true);
  const [editingNotes, setEditingNotes] = useState(false);
  const [notesDraft,   setNotesDraft]   = useState("");
  const [saving,       setSaving]       = useState(false);
  const [pushing,      setPushing]      = useState(false);

  useEffect(() => {
    setLoading(true);
    setEditingNotes(false);
    apiFetch<BriefItem>(`/api/inputs/brief/${id}`)
      .then(result => { if (result) setItem(result); })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [id, apiFetch]);

  // Save Ron's Notes via PUT (same fetch-with-token pattern as TranslationDetail)
  const handleSaveNotes = async () => {
    if (!item) return;
    setSaving(true);
    try {
      const res = await fetch(`${API_BASE}/api/inputs/brief/${id}`, {
        method: "PUT",
        headers: {
          Authorization:  `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ ronsNotes: notesDraft }),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      setItem(prev => prev ? { ...prev, ronsNotes: notesDraft } : prev);
      setEditingNotes(false);
      toast.success("Notes saved");
    } catch {
      toast.error("Save failed");
    } finally {
      setSaving(false);
    }
  };

  // Push to Linear via POST
  const handlePush = async () => {
    if (!item) return;
    setPushing(true);
    try {
      const result = await apiPost<{ linearId: string; linearUrl: string }>(
        `/api/inputs/brief/${id}/push`,
        {}
      );
      if (!result) throw new Error("null response");
      setItem(prev => prev
        ? { ...prev, linearId: result.linearId, linearUrl: result.linearUrl, status: "In Linear" }
        : prev
      );
      toast.success(`Pushed to Linear — ${result.linearId}`);
    } catch {
      toast.error("Push failed");
    } finally {
      setPushing(false);
    }
  };

  if (loading) return <p className="text-sm text-muted-foreground">Loading…</p>;
  if (!item)   return <p className="text-sm text-muted-foreground">Item not found.</p>;

  return (
    <section className="space-y-6">

      {/* ── Header: actions only — sheet provides the close control ─────── */}
      <div className="flex items-center justify-end">
        <div className="flex items-center gap-2">
          {/* Notes edit action */}
          {!editingNotes && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => { setNotesDraft(item.ronsNotes); setEditingNotes(true); }}
              className="text-xs"
            >
              Edit Notes
            </Button>
          )}
          {/* Linear action — Push or Open depending on status */}
          {item.status === "New" ? (
            <Button
              size="sm"
              disabled={pushing}
              onClick={handlePush}
              className="text-xs"
            >
              {pushing ? "Pushing…" : "Push to Linear"}
            </Button>
          ) : item.linearUrl ? (
            <a
              href={item.linearUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 text-xs font-mono px-2 py-1 rounded bg-primary/10 text-primary hover:bg-primary/20 transition-colors border border-primary/20"
            >
              {item.linearId} ↗
            </a>
          ) : null}
        </div>
      </div>

      {/* ── Item body ─────────────────────────────────────────────────── */}

      {/* Type badge + title */}
      <div className="space-y-1.5">
        <span className={`inline-flex items-center text-xs font-mono px-1.5 py-0.5 rounded ${briefTypeBadgeClass(item.type)}`}>
          {item.type}
        </span>
        <h1 className="text-xl font-semibold text-foreground leading-snug">{item.title}</h1>
      </div>

      {/* Metadata lines */}
      <div className="space-y-1 text-xs text-muted-foreground font-mono">
        <p><span className="text-muted-foreground/60">Clients:</span> {item.clients.join(", ") || "—"}</p>
        {item.sources.length > 0 && (
          <p><span className="text-muted-foreground/60">Sources:</span> {item.sources.join(", ")}</p>
        )}
        <p><span className="text-muted-foreground/60">Created:</span> {item.created}</p>
      </div>

      {/* Description */}
      <div className="space-y-2">
        <h2 className="text-xs font-semibold text-foreground uppercase tracking-wider">Description</h2>
        <div className="rounded-md border border-border bg-card p-4">
          <pre className="text-xs text-foreground font-mono whitespace-pre-wrap leading-relaxed">
            {item.description || "—"}
          </pre>
        </div>
      </div>

      {/* Ron's Notes — editable */}
      <div className="space-y-2">
        <h2 className="text-xs font-semibold text-foreground uppercase tracking-wider">Ron's Notes</h2>

        {editingNotes ? (
          <div className="space-y-2">
            <textarea
              value={notesDraft}
              onChange={e => setNotesDraft(e.target.value)}
              className="w-full min-h-[160px] rounded-md border border-border bg-secondary/30 px-4 py-3 text-xs font-mono text-foreground focus:outline-none focus:ring-1 focus:ring-primary/40 resize-y leading-relaxed"
            />
            <div className="flex items-center gap-2">
              <Button
                size="sm"
                onClick={handleSaveNotes}
                disabled={saving}
                className="text-xs"
              >
                {saving ? "Saving…" : "Save"}
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setEditingNotes(false)}
                disabled={saving}
                className="text-xs"
              >
                Cancel
              </Button>
            </div>
          </div>
        ) : (
          <div className="rounded-md border border-border bg-card p-4">
            <pre className="text-xs text-muted-foreground font-mono whitespace-pre-wrap leading-relaxed">
              {item.ronsNotes || <span className="italic opacity-60">No notes yet — click Edit Notes to add</span>}
            </pre>
          </div>
        )}
      </div>

    </section>
  );
}

// --- AnalyseView (PLAN-026) ------------------------------------------------
// AEC analysis layer: Coverage Snapshot + Items table + Unanalysed Files.
// Rendered when the top-level "Analyse" tab is active.

/** Map action tag values to badge colour classes for the items table. */
function actionTagBadgeClass(tag: string): string {
  switch (tag.toLowerCase()) {
    case "already-covered": return "bg-emerald-500/10 text-emerald-400";
    case "product-gap":     return "bg-red-500/10 text-red-400";
    case "config-fix":      return "bg-amber-500/10 text-amber-400";
    case "out-of-scope":    return "bg-secondary text-muted-foreground";
    default:                return "bg-secondary text-muted-foreground";
  }
}

function AnalyseView({
  apiFetch,
  apiPost,
  token,
}: {
  apiFetch: <T>(path: string) => Promise<T | null>;
  apiPost:  <T>(path: string, body?: unknown) => Promise<T | null>;
  token:    string | null;
}) {
  // All analyses across all clients (with parsed items)
  const [analyses,    setAnalyses]    = useState<AnalysisRow[]>([]);
  // Per-client analysed / unanalysed coverage
  const [coverage,    setCoverage]    = useState<AnalysisCoverageClient[]>([]);
  const [loadingData, setLoadingData] = useState(true);

  // Sheet state — item currently open in the detail panel
  const [activeItem, setActiveItem] = useState<AnalysisItem | null>(null);

  // In-flight "generating" flag per client slug
  const [generating, setGenerating] = useState<Record<string, boolean>>({});

  // Per-client checkbox selections for the unanalysed files window
  const [selectedUnanalysed, setSelectedUnanalysed] = useState<Record<string, Set<string>>>({});

  // Active-tag filter for the items table ("all" or an actionTag value)
  const [tagFilter, setTagFilter] = useState<string>("all");

  // --- Data fetching -------------------------------------------------------

  const fetchData = useCallback(async () => {
    try {
      const [anResult, covResult] = await Promise.all([
        apiFetch<{ analyses: AnalysisRow[] }>("/api/inputs/analyse"),
        apiFetch<{ clients: AnalysisCoverageClient[] }>("/api/inputs/analyse/coverage"),
      ]);
      setAnalyses(anResult?.analyses ?? []);
      setCoverage(covResult?.clients ?? []);
    } catch {
      // leave existing state on error
    } finally {
      setLoadingData(false);
    }
  }, [apiFetch]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const refreshData = async () => {
    try {
      const [anResult, covResult] = await Promise.all([
        apiFetch<{ analyses: AnalysisRow[] }>("/api/inputs/analyse"),
        apiFetch<{ clients: AnalysisCoverageClient[] }>("/api/inputs/analyse/coverage"),
      ]);
      setAnalyses(anResult?.analyses ?? []);
      setCoverage(covResult?.clients ?? []);
    } catch {
      // swallow — stale data is acceptable
    }
  };

  // --- Checkbox helpers ----------------------------------------------------

  const toggleUnanalysed = (slug: string, filename: string) => {
    setSelectedUnanalysed(prev => {
      const existing = new Set(prev[slug] ?? []);
      if (existing.has(filename)) existing.delete(filename);
      else existing.add(filename);
      return { ...prev, [slug]: existing };
    });
  };

  // --- Run Analysis handler ------------------------------------------------

  const handleRunAnalysis = async (slug: string) => {
    const files = [...(selectedUnanalysed[slug] ?? [])];
    if (files.length === 0) return;

    setGenerating(prev => ({ ...prev, [slug]: true }));
    try {
      const result = await apiPost<{ ok: boolean; filename: string; content: string }>(
        `/api/inputs/${slug}/analyse`,
        { sourceFiles: files }
      );
      if (!result) throw new Error("null response");
      toast.success("Analysis complete");
      // Clear selection for this client
      setSelectedUnanalysed(prev => ({ ...prev, [slug]: new Set() }));
      await refreshData();
    } catch {
      toast.error("Analysis failed");
    } finally {
      setGenerating(prev => ({ ...prev, [slug]: false }));
    }
  };

  // --- Loading / empty states ----------------------------------------------

  if (loadingData) {
    return <p className="text-sm text-muted-foreground">Loading…</p>;
  }

  // Flatten all items from all analyses
  const allItems = analyses.flatMap(a => a.items);

  // Coverage Snapshot counts
  const totalItems     = allItems.length;
  const productGaps    = allItems.filter(i => i.actionTag.toLowerCase() === "product-gap").length;
  const configFixes    = allItems.filter(i => i.actionTag.toLowerCase() === "config-fix").length;
  const alreadyCovered = allItems.filter(i => i.actionTag.toLowerCase() === "already-covered").length;

  // Filtered items for the table
  const filteredItems = tagFilter === "all"
    ? allItems
    : allItems.filter(i => i.actionTag.toLowerCase() === tagFilter.toLowerCase());

  // -------------------------------------------------------------------------

  return (
    <>
    {/* Analysis item detail sheet */}
    <Sheet open={activeItem !== null} onOpenChange={open => { if (!open) setActiveItem(null); }}>
      <SheetContent side="right" className="w-[520px] sm:w-[600px] overflow-y-auto p-6">
        {activeItem && <AnalyseItemSheet item={activeItem} />}
      </SheetContent>
    </Sheet>

    <div className="divide-y divide-border">

      {/* ── Section 1: Coverage Snapshot ────────────────────────────────── */}
      <section className="space-y-4 pb-8">
        <div className="flex items-baseline gap-3">
          <h2 className="text-sm font-semibold text-foreground uppercase tracking-wider">
            Coverage Snapshot
          </h2>
          <span className="text-xs text-muted-foreground/50 font-mono">aggregated from all client analyses</span>
        </div>

        {totalItems === 0 ? (
          <p className="text-sm text-muted-foreground italic">
            No analysis data yet — run analyses from the Unanalysed Files section below
          </p>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[
              { label: "Total Items",      count: totalItems,     dot: "bg-secondary"    },
              { label: "Product Gaps",     count: productGaps,    dot: "bg-red-400"      },
              { label: "Config Fixes",     count: configFixes,    dot: "bg-amber-400"    },
              { label: "Already Covered",  count: alreadyCovered, dot: "bg-emerald-400"  },
            ].map(({ label, count, dot }) => (
              <div key={label} className="rounded-md border border-border bg-card p-4 space-y-2">
                <div className={`w-2 h-2 rounded-full ${dot}`} />
                <p className="text-2xl font-semibold text-foreground font-mono">{count}</p>
                <p className="text-xs text-muted-foreground uppercase tracking-wider">{label}</p>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* ── Section 2: Items table ──────────────────────────────────────── */}
      <section className="space-y-4 py-8">
        <div className="flex items-center justify-between gap-4 flex-wrap">
          <h2 className="text-sm font-semibold text-foreground uppercase tracking-wider">Items</h2>

          {/* Action-tag filter row */}
          {allItems.length > 0 && (
            <div className="flex items-center gap-1.5 flex-wrap">
              {[
                { value: "all",             label: "All" },
                { value: "product-gap",     label: "Product Gap" },
                { value: "config-fix",      label: "Config Fix" },
                { value: "already-covered", label: "Already Covered" },
                { value: "out-of-scope",    label: "Other" },
              ].map(({ value, label }) => (
                <button
                  key={value}
                  onClick={() => setTagFilter(value)}
                  className={`text-xs font-mono px-2 py-1 rounded border transition-colors ${
                    tagFilter === value
                      ? "border-primary bg-primary/10 text-primary"
                      : "border-border text-muted-foreground hover:text-foreground hover:border-foreground/30"
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          )}
        </div>

        {filteredItems.length === 0 ? (
          <p className="text-sm text-muted-foreground italic">
            {allItems.length === 0 ? "No items yet" : "No items match the current filter"}
          </p>
        ) : (
          <div className="rounded-md border border-border overflow-hidden">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border bg-secondary/50 text-left">
                  <Th>Client</Th>
                  <Th>Discipline</Th>
                  <Th>Title</Th>
                  <Th>Coverage</Th>
                </tr>
              </thead>
              <tbody>
                {filteredItems.map((item, idx) => (
                  <tr
                    key={idx}
                    onClick={() => setActiveItem(item)}
                    className="border-b border-border last:border-0 hover:bg-secondary/30 transition-colors cursor-pointer"
                  >
                    <Td className="text-xs text-muted-foreground whitespace-nowrap">
                      {item.clientName}
                    </Td>
                    <Td>
                      <span className="inline-flex items-center text-xs font-mono px-1.5 py-0.5 rounded bg-secondary text-muted-foreground">
                        {item.disciplineTag || "—"}
                      </span>
                    </Td>
                    <Td className="text-xs text-foreground max-w-[340px]">
                      <span className="line-clamp-2 leading-relaxed">{item.title}</span>
                    </Td>
                    <Td>
                      <span className={`inline-flex items-center text-xs font-mono px-1.5 py-0.5 rounded ${actionTagBadgeClass(item.actionTag)}`}>
                        {item.actionTag || "—"}
                      </span>
                    </Td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* ── Section 3: Unanalysed Files ─────────────────────────────────── */}
      <section className="space-y-4 py-8">
        <h2 className="text-sm font-semibold text-foreground uppercase tracking-wider">
          Unanalysed Files
        </h2>

        {coverage.length === 0 ? (
          <p className="text-sm text-muted-foreground italic">No coverage data available</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {coverage.map(client => {
              const selected     = selectedUnanalysed[client.slug] ?? new Set<string>();
              const isGenerating = generating[client.slug] ?? false;

              return (
                <div key={client.slug} className="rounded-md border border-border bg-card p-4 space-y-3">
                  {/* Client sub-heading + Run Analysis button */}
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-xs font-semibold text-foreground">{client.name}</p>
                    {selected.size > 0 && (
                      <Button
                        size="sm"
                        onClick={() => handleRunAnalysis(client.slug)}
                        disabled={isGenerating}
                        className="text-xs shrink-0"
                      >
                        <Wand2 className="h-3.5 w-3.5 mr-1.5" />
                        {isGenerating ? "Analysing…" : `Run Analysis (${selected.size})`}
                      </Button>
                    )}
                  </div>

                  {client.unanalysed.length === 0 && client.analysed.length === 0 ? (
                    <p className="text-xs text-muted-foreground/60 italic">No inputs</p>
                  ) : (
                    <ul className="space-y-1.5">
                      {/* Unanalysed files — checkbox-selectable */}
                      {client.unanalysed.map(filename => (
                        <li key={filename} className="flex items-center gap-2">
                          <input
                            type="checkbox"
                            checked={selected.has(filename)}
                            onChange={() => toggleUnanalysed(client.slug, filename)}
                            className="accent-primary cursor-pointer shrink-0"
                          />
                          <span className="font-mono text-xs text-foreground truncate">
                            {filename}
                          </span>
                        </li>
                      ))}
                      {/* Analysed files — greyed out, no checkbox */}
                      {client.analysed.map(filename => (
                        <li key={filename} className="flex items-center gap-2 opacity-50">
                          <span className="w-4 h-4 shrink-0" />
                          <span className="font-mono text-xs text-muted-foreground truncate">
                            {filename}
                          </span>
                          <span className="ml-auto text-xs font-mono text-muted-foreground/60 shrink-0">
                            Analysed
                          </span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </section>

    </div>
    </>
  );
}

// --- AnalyseItemSheet (PLAN-026) -------------------------------------------
// Detail panel for a single analysis item, rendered inside a Sheet.
// Shows 3-axis tag badges + title heading + four labelled fields.

function AnalyseItemSheet({ item }: { item: AnalysisItem }) {
  return (
    <section className="space-y-6">

      {/* ── Tag badges + title ─────────────────────────────────────────── */}
      <div className="space-y-3">
        {/* 3-axis tags as mono badges */}
        <div className="flex items-center gap-1.5 flex-wrap">
          <span className="inline-flex items-center text-xs font-mono px-1.5 py-0.5 rounded bg-secondary text-muted-foreground">
            {item.disciplineTag || "—"}
          </span>
          <span className="text-muted-foreground/40 text-xs">·</span>
          <span className="inline-flex items-center text-xs font-mono px-1.5 py-0.5 rounded bg-secondary text-muted-foreground">
            {item.intentTag || "—"}
          </span>
          <span className="text-muted-foreground/40 text-xs">·</span>
          <span className={`inline-flex items-center text-xs font-mono px-1.5 py-0.5 rounded ${actionTagBadgeClass(item.actionTag)}`}>
            {item.actionTag || "—"}
          </span>
        </div>
        <h1 className="text-lg font-semibold text-foreground leading-snug">{item.title}</h1>
        <p className="text-xs text-muted-foreground/60 font-mono">
          {item.clientName} · {item.date}
        </p>
      </div>

      {/* ── Four labelled fields ───────────────────────────────────────── */}
      {[
        { label: "In Practice",              value: item.inPractice      },
        { label: "Code & Standard",          value: item.codeStandard    },
        { label: "Typical Failure Mode",     value: item.failureMode     },
        { label: "Product Coverage",         value: item.productCoverage },
      ].map(({ label, value }) => (
        <div key={label} className="space-y-2">
          <h2 className="text-xs font-semibold text-foreground uppercase tracking-wider">{label}</h2>
          <div className="rounded-md border border-border bg-card p-4">
            <p className="text-xs text-foreground font-mono whitespace-pre-wrap leading-relaxed">
              {value || <span className="italic text-muted-foreground/60">—</span>}
            </p>
          </div>
        </div>
      ))}

    </section>
  );
}

// --- Sub-views ------------------------------------------------------------

function AllClientsView({
  data,
  loading,
  onSelectClient,
  apiFetch,
  openFile,
  onNewSignal,
}: {
  data:           InputsData;
  loading:        boolean;
  onSelectClient: (slug: string) => void;
  apiFetch:       <T>(path: string) => Promise<T | null>;
  openFile:       (slug: string, filename: string) => void;
  onNewSignal:    () => void;
}) {
  const total = data.clients.reduce((sum, c) => sum + c.inputCount, 0);

  // --- Recent inputs panel (5 latest across all clients) ----------------
  const [recentOpen, setRecentOpen] = useState(false);
  const recentInputs = [...data.index]
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 5);

  // --- Search state (021) -----------------------------------------------
  const [searchQuery, setSearchQuery] = useState("");
  const [searchScope, setSearchScope] = useState<"summarised" | "raw">("summarised");

  // Client-side filter across data.index rows
  const isSearching = searchQuery.trim().length > 0;
  const searchResults = isSearching
    ? data.index.filter(row => {
        const q = searchQuery.toLowerCase();
        if (searchScope === "raw") {
          // Raw scope: filename, date, type only (no summarised content)
          return (
            row.file.toLowerCase().includes(q) ||
            row.date.includes(q)               ||
            row.type.toLowerCase().includes(q) ||
            row.client.toLowerCase().includes(q)
          );
        }
        // Summarised scope: all fields including people and key points
        return (
          row.file.toLowerCase().includes(q)      ||
          row.people.toLowerCase().includes(q)    ||
          row.keyPoints.toLowerCase().includes(q) ||
          row.type.toLowerCase().includes(q)      ||
          row.client.toLowerCase().includes(q)
        );
      })
    : [];

  // --- Compare state (020) -----------------------------------------------
  const [compareMode,     setCompareMode]     = useState(false);
  const [compareClients,  setCompareClients]  = useState<string[]>([]);
  // Keyed by slug; undefined = not yet fetched, string = summary text (may be empty)
  const [compareSummaries, setCompareSummaries] = useState<Record<string, string | undefined>>({});

  const exitCompare = () => {
    setCompareMode(false);
    setCompareClients([]);
    setCompareSummaries({});
  };

  const toggleCompareClient = async (slug: string) => {
    if (compareClients.includes(slug)) {
      // Deselect — remove from list and clear cached summary
      setCompareClients(prev => prev.filter(s => s !== slug));
      setCompareSummaries(prev => { const next = { ...prev }; delete next[slug]; return next; });
    } else {
      if (compareClients.length >= 3) return;
      setCompareClients(prev => [...prev, slug]);
      // Fetch summary for the selected client (reuse existing per-client route)
      try {
        const result = await apiFetch<{ summary: string }>(`/api/inputs/${slug}`);
        setCompareSummaries(prev => ({ ...prev, [slug]: result.summary ?? "" }));
      } catch {
        setCompareSummaries(prev => ({ ...prev, [slug]: "" }));
      }
    }
  };

  // -----------------------------------------------------------------------

  return (
    <>
      {/* Compare toggle (020) */}
      <div className="flex items-center justify-between">
        <p className="text-xs text-muted-foreground/60 font-mono">
          Checklists, transcripts, meeting notes. Drag a file anywhere to upload.
        </p>
        <div className="flex items-center gap-2">
          <Button
            size="sm"
            className="text-xs shrink-0"
            onClick={onNewSignal}
          >
            <Plus className="h-3.5 w-3.5 mr-1.5" />
            New Signal
          </Button>
          <Button
            variant={compareMode ? "secondary" : "outline"}
            size="sm"
            className="text-xs shrink-0"
            onClick={compareMode ? exitCompare : () => setCompareMode(true)}
          >
            {compareMode ? "Exit compare" : "Compare"}
          </Button>
        </div>
      </div>

      {/* Search bar (021) — hidden in compare mode */}
      {!compareMode && (
        <div className="flex items-center gap-2">
          <input
            type="text"
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            placeholder="Search inputs…"
            className="flex-1 rounded-md border border-border bg-secondary/30 px-3 py-2 text-xs font-mono text-foreground placeholder:text-muted-foreground/60 focus:outline-none focus:ring-1 focus:ring-primary/40 transition-colors"
          />
          {/* Scope toggle — Summarised (live) vs Raw (deferred) */}
          <div className="flex items-center gap-0.5 rounded-md border border-border bg-secondary/30 p-0.5">
            {(["summarised", "raw"] as const).map(scope => (
              <button
                key={scope}
                onClick={() => setSearchScope(scope)}
                className={`px-2.5 py-1 text-xs rounded font-mono capitalize transition-colors ${
                  searchScope === scope
                    ? "bg-primary text-primary-foreground"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {scope}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Recent inputs — collapsible 5-latest across all clients */}
      {!compareMode && recentInputs.length > 0 && (
        <div className="rounded-md border border-border overflow-hidden">
          <button
            onClick={() => setRecentOpen(prev => !prev)}
            className="flex w-full items-center justify-between px-4 py-2.5 text-xs font-medium text-muted-foreground bg-secondary/30 hover:bg-secondary/50 transition-colors"
          >
            <span className="uppercase tracking-wider font-mono">Recent inputs</span>
            <span className="font-mono text-muted-foreground/60">{recentOpen ? "▲" : "▼"}</span>
          </button>
          {recentOpen && (
            <table className="w-full text-xs">
              <tbody>
                {recentInputs.map((row, i) => {
                  const Icon = fileTypeIcon(row.type);
                  return (
                    <tr key={i} className="border-t border-border">
                      <td className="px-4 py-2 font-mono text-muted-foreground/60 whitespace-nowrap w-24">{row.date}</td>
                      <td className="px-4 py-2 text-muted-foreground whitespace-nowrap w-32">{row.client}</td>
                      <td className="px-4 py-2 max-w-[260px]">
                        <span className="inline-flex items-center gap-1.5 min-w-0">
                          <Icon className="h-3 w-3 shrink-0 text-muted-foreground/60" />
                          <span className="font-mono text-foreground truncate">{row.file}</span>
                        </span>
                      </td>
                      <td className="px-4 py-2 whitespace-nowrap">
                        <span className="inline-flex items-center font-mono px-1.5 py-0.5 rounded bg-secondary text-muted-foreground capitalize">
                          {row.type}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      )}

      {/* ---- Content: search results | normal grid + compare panel ---- */}
      {isSearching && !compareMode ? (
        // --- Search results ---
        searchResults.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            No results for &ldquo;{searchQuery}&rdquo;
          </p>
        ) : (
          <>
            <p className="text-xs font-mono text-muted-foreground/60">
              {searchResults.length} result{searchResults.length === 1 ? "" : "s"}
            </p>
            <div className="rounded-md border border-border overflow-hidden">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border bg-secondary/50 text-left">
                    <Th>Client</Th>
                    <Th>Date</Th>
                    <Th>File</Th>
                    <Th>Type</Th>
                    <Th>People</Th>
                    <Th>Key Points</Th>
                  </tr>
                </thead>
                <tbody>
                  {searchResults.map((row, i) => {
                    const Icon = fileTypeIcon(row.type);
                    const slug = KNOWN_CLIENTS.find(c => c.name === row.client)?.slug;
                    return (
                      <tr
                        key={i}
                        onClick={() => { if (slug) openFile(slug, row.file); }}
                        className={`border-b border-border last:border-0 transition-colors ${slug ? "hover:bg-secondary/30 cursor-pointer" : ""}`}
                      >
                        <Td className="text-xs text-muted-foreground whitespace-nowrap">
                          {row.client}
                        </Td>
                        <Td className="font-mono text-xs text-muted-foreground whitespace-nowrap">
                          {row.date}
                        </Td>
                        <Td className="max-w-[180px]">
                          <span className="inline-flex items-center gap-1.5 min-w-0">
                            <Icon className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
                            <span className="font-mono text-xs text-primary underline-offset-2 hover:underline truncate">
                              {row.file}
                            </span>
                          </span>
                        </Td>
                        <Td>
                          <span className="inline-flex items-center text-xs font-mono px-1.5 py-0.5 rounded bg-secondary text-muted-foreground capitalize">
                            {row.type}
                          </span>
                        </Td>
                        <Td className="text-xs text-muted-foreground max-w-[140px]">
                          {row.people || "—"}
                        </Td>
                        <Td className="text-xs text-muted-foreground max-w-[260px]">
                          {row.keyPoints || "—"}
                        </Td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </>
        )
      ) : (
        // --- Normal / compare view ---
        <>
          {/* Summary stat — hidden in compare mode */}
          {!compareMode && (
            <div className="flex items-center gap-3">
              <span className="text-3xl font-semibold text-foreground">{total}</span>
              <span className="text-sm text-muted-foreground">
                total inputs across {data.clients.length} clients
              </span>
              {loading && (
                <span className="text-xs font-mono text-muted-foreground/60">refreshing…</span>
              )}
            </div>
          )}

          {/* Instruction hint when compare mode is active */}
          {compareMode && (
            <p className="text-xs text-muted-foreground">
              Select up to 3 clients to compare their summaries side-by-side.
            </p>
          )}

          {/* Client card grid */}
          {data.clients.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              No clients loaded. Drag a file to add the first input.
            </p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {data.clients.map((client) =>
                compareMode ? (
                  // Compare mode: cards become selectable checkboxes (020)
                  <CompareCardButton
                    key={client.slug}
                    client={client}
                    selected={compareClients.includes(client.slug)}
                    disabled={compareClients.length >= 3 && !compareClients.includes(client.slug)}
                    onToggle={() => toggleCompareClient(client.slug)}
                  />
                ) : (
                  <ClientCardButton
                    key={client.slug}
                    client={client}
                    onClick={() => onSelectClient(client.slug)}
                  />
                )
              )}
            </div>
          )}

          {/* Compare summary panel — rendered below the grid when clients are selected (020) */}
          {compareMode && compareClients.length > 0 && (
            <div
              className={`grid gap-4 ${
                compareClients.length === 1 ? "grid-cols-1" :
                compareClients.length === 2 ? "grid-cols-2" :
                "grid-cols-3"
              }`}
            >
              {compareClients.map(slug => {
                const client  = data.clients.find(c => c.slug === slug);
                const summary = compareSummaries[slug];
                return (
                  <div key={slug} className="rounded-md border border-border bg-card p-4 space-y-2">
                    <p className="text-xs font-semibold text-foreground uppercase tracking-wider">
                      {client?.name ?? slug}
                    </p>
                    {summary === undefined ? (
                      <p className="text-xs text-muted-foreground/60 font-mono">Loading…</p>
                    ) : summary ? (
                      <pre className="text-xs text-muted-foreground whitespace-pre-wrap font-mono leading-relaxed max-h-72 overflow-auto">
                        {summary}
                      </pre>
                    ) : (
                      <p className="text-xs text-muted-foreground italic">No summary yet</p>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          {/* Drag hint — normal mode only */}
          {!compareMode && (
            <p className="text-xs font-mono text-muted-foreground/50 pt-2">
              Drop a file anywhere on this page to add a new input
            </p>
          )}
        </>
      )}
    </>
  );
}

function ClientCardButton({
  client,
  onClick,
}: {
  client:  ClientCard;
  onClick: () => void;
}) {
  const preview = summaryPreview(client.summary);

  return (
    <button
      onClick={onClick}
      className="text-left rounded-md border border-border bg-card p-4 space-y-2.5 hover:bg-secondary/40 hover:border-primary/40 transition-colors group"
    >
      {/* Name */}
      <p className="font-medium text-foreground group-hover:text-primary transition-colors flex items-center gap-2">
        {client.slug === "general" && <Lightbulb className="h-4 w-4 text-amber-400 shrink-0" />}
        {client.name}
      </p>

      {/* Summary preview */}
      {preview ? (
        <p className="text-xs text-muted-foreground leading-relaxed whitespace-pre-line line-clamp-3">
          {preview}
        </p>
      ) : (
        <p className="text-xs text-muted-foreground/50 italic">No summary yet</p>
      )}
    </button>
  );
}

// Selectable card used in compare mode (020)
function CompareCardButton({
  client,
  selected,
  disabled,
  onToggle,
}: {
  client:   ClientCard;
  selected: boolean;
  disabled: boolean;
  onToggle: () => void;
}) {
  const preview = summaryPreview(client.summary);

  return (
    <button
      onClick={onToggle}
      disabled={disabled}
      className={`text-left rounded-md border p-4 space-y-2.5 transition-colors group ${
        selected
          ? "border-primary bg-primary/5"
          : disabled
          ? "border-border bg-card opacity-40 cursor-not-allowed"
          : "border-border bg-card hover:bg-secondary/40 hover:border-primary/40"
      }`}
    >
      {/* Name + selection indicator */}
      <div className="flex items-start justify-between gap-2">
        <p className={`font-medium transition-colors ${selected ? "text-primary" : "text-foreground"}`}>
          {client.name}
        </p>
        <span
          className={`shrink-0 inline-flex items-center justify-center w-4 h-4 rounded border text-xs transition-colors ${
            selected ? "border-primary bg-primary text-primary-foreground" : "border-border bg-secondary"
          }`}
        >
          {selected ? "✓" : ""}
        </span>
      </div>

      {/* Summary preview */}
      {preview ? (
        <p className="text-xs text-muted-foreground leading-relaxed whitespace-pre-line line-clamp-3">
          {preview}
        </p>
      ) : (
        <p className="text-xs text-muted-foreground/50 italic">No summary yet</p>
      )}
    </button>
  );
}

function PerClientView({
  clientData,
  loading,
  onBack,
  slug,
  onViewFile,
}: {
  clientData:  ClientInputsData | null;
  loading:     boolean;
  onBack:      () => void;
  slug:        string;
  onViewFile:  (slug: string, filename: string) => void;
}) {
  return (
    <>
      {/* Back link */}
      <div>
        <button
          onClick={onBack}
          className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors mb-4"
        >
          <ArrowLeft className="h-4 w-4" />
          All clients
        </button>

        {loading ? (
          <p className="text-sm text-muted-foreground">Loading…</p>
        ) : !clientData ? (
          <p className="text-sm text-muted-foreground">Client data unavailable.</p>
        ) : (
          <ClientDetail clientData={clientData} slug={slug} onViewFile={onViewFile} />
        )}
      </div>
    </>
  );
}

function ClientDetail({
  clientData,
  slug,
  onViewFile,
}: {
  clientData: ClientInputsData;
  slug:       string;
  onViewFile: (slug: string, filename: string) => void;
}) {
  const { apiFetch, apiPost, token } = useAuth();

  // Tab state — "inputs" or "translations"
  const [activeTab, setActiveTab] = useState<"inputs" | "translations">("inputs");

  // Checkbox selection for the inputs table
  const [selectedFiles, setSelectedFiles] = useState<Set<string>>(new Set());

  // "Generating…" in-flight state for Create Translation call
  const [generating, setGenerating] = useState(false);

  // Which translation is open in detail view (null = list)
  const [activeTranslation, setActiveTranslation] = useState<string | null>(null);

  const toggleFile = (filename: string) => {
    setSelectedFiles(prev => {
      const next = new Set(prev);
      if (next.has(filename)) next.delete(filename);
      else next.add(filename);
      return next;
    });
  };

  const handleCreateTranslation = async () => {
    if (selectedFiles.size === 0 || generating) return;
    setGenerating(true);
    try {
      const result = await apiPost<{ filename: string; content: string }>(
        `/api/inputs/${slug}/translations`,
        { sourceFiles: [...selectedFiles] }
      );
      if (!result) throw new Error("null response");
      toast.success("Translation created");
      setSelectedFiles(new Set());
      setActiveTab("translations");
      setActiveTranslation(result.filename);
    } catch {
      toast.error("Generation failed");
    } finally {
      setGenerating(false);
    }
  };

  const switchTab = (tab: "inputs" | "translations") => {
    setActiveTab(tab);
    // Clear translation detail when switching away
    if (tab === "inputs") setActiveTranslation(null);
  };

  return (
    <div className="space-y-8">
      {/* Client heading */}
      <div>
        <h1 className="text-2xl font-semibold text-foreground">{clientData.name}</h1>
        <p className="text-sm text-muted-foreground mt-1">
          {clientData.inputs.length} {clientData.inputs.length === 1 ? "input" : "inputs"} received
        </p>
      </div>

      {/* Running summary */}
      <section>
        <h2 className="text-sm font-semibold text-foreground mb-3 uppercase tracking-wider">
          Summary
        </h2>
        {clientData.summary ? (
          <div className="rounded-md border border-border bg-card p-4">
            <pre className="text-xs text-muted-foreground whitespace-pre-wrap font-mono leading-relaxed">
              {clientData.summary}
            </pre>
          </div>
        ) : (
          <p className="text-sm text-muted-foreground">No summary yet.</p>
        )}
      </section>

      {/* Tab bar */}
      <div className="flex items-center gap-0 border-b border-border">
        {(["inputs", "translations"] as const).map(tab => (
          <button
            key={tab}
            onClick={() => switchTab(tab)}
            className={`px-4 py-2 text-xs font-mono capitalize transition-colors border-b-2 -mb-px ${
              activeTab === tab
                ? "border-primary text-foreground"
                : "border-transparent text-muted-foreground hover:text-foreground"
            }`}
          >
            {tab.charAt(0).toUpperCase() + tab.slice(1)}
          </button>
        ))}
      </div>

      {/* Tab content */}
      {activeTab === "inputs" ? (
        <section>
          {/* Section header — shows Create Translation button when rows are checked */}
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-sm font-semibold text-foreground uppercase tracking-wider">
              Inputs
            </h2>
            {selectedFiles.size > 0 && (
              <Button
                size="sm"
                onClick={handleCreateTranslation}
                disabled={generating}
                className="text-xs"
              >
                <Wand2 className="h-3.5 w-3.5 mr-1.5" />
                {generating ? "Generating…" : `Create Translation (${selectedFiles.size})`}
              </Button>
            )}
          </div>

          {clientData.inputs.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              No inputs yet. Drag a file here to add one.
            </p>
          ) : (
            <div className="rounded-md border border-border overflow-hidden">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border bg-secondary/50 text-left">
                    {/* Checkbox column — empty header */}
                    <th className="w-8 px-3 py-2" />
                    <Th>Date</Th>
                    <Th>File</Th>
                    <Th>Type</Th>
                    <Th>People</Th>
                    <Th>Key Points</Th>
                  </tr>
                </thead>
                <tbody>
                  {clientData.inputs.map((row, i) => {
                    const Icon = fileTypeIcon(row.type);
                    const checked = selectedFiles.has(row.file);
                    return (
                      <tr
                        key={i}
                        className="border-b border-border last:border-0 hover:bg-secondary/30 transition-colors"
                      >
                        {/* Checkbox — stops propagation so clicking it doesn't open the file */}
                        <td className="px-3 py-2.5 w-8">
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() => toggleFile(row.file)}
                            onClick={e => e.stopPropagation()}
                            className="accent-primary cursor-pointer"
                          />
                        </td>
                        <Td
                          className="font-mono text-xs text-muted-foreground whitespace-nowrap cursor-pointer"
                          onClick={() => onViewFile(slug, row.file)}
                        >
                          {row.date}
                        </Td>
                        <Td className="max-w-[200px] cursor-pointer" onClick={() => onViewFile(slug, row.file)}>
                          <span className="inline-flex items-center gap-1.5 min-w-0">
                            <Icon className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
                            <span className="font-mono text-xs text-primary underline-offset-2 hover:underline truncate">
                              {row.file}
                            </span>
                          </span>
                        </Td>
                        <Td className="cursor-pointer" onClick={() => onViewFile(slug, row.file)}>
                          <span className="inline-flex items-center text-xs font-mono px-1.5 py-0.5 rounded bg-secondary text-muted-foreground capitalize">
                            {row.type}
                          </span>
                        </Td>
                        <Td className="text-xs text-muted-foreground max-w-[160px] cursor-pointer" onClick={() => onViewFile(slug, row.file)}>
                          {row.people || "—"}
                        </Td>
                        <Td className="text-xs text-muted-foreground max-w-[280px] cursor-pointer" onClick={() => onViewFile(slug, row.file)}>
                          {row.keyPoints || "—"}
                        </Td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>
      ) : (
        // Translations tab — list or detail
        activeTranslation ? (
          <TranslationDetail
            slug={slug}
            filename={activeTranslation}
            onBack={() => setActiveTranslation(null)}
            apiFetch={apiFetch}
            apiPost={apiPost}
            token={token}
          />
        ) : (
          <TranslationsTab
            slug={slug}
            onSelectTranslation={setActiveTranslation}
            apiFetch={apiFetch}
          />
        )
      )}
    </div>
  );
}

// --- TranslationsTab -------------------------------------------------------
// Lists all translations for a client. Clicking a row opens TranslationDetail.

function TranslationsTab({
  slug,
  onSelectTranslation,
  apiFetch,
}: {
  slug:                string;
  onSelectTranslation: (filename: string) => void;
  apiFetch:            <T>(path: string) => Promise<T | null>;
}) {
  const [translations, setTranslations] = useState<TranslationRow[]>([]);
  const [loading, setLoading]           = useState(true);

  useEffect(() => {
    setLoading(true);
    apiFetch<{ translations: TranslationRow[] }>(`/api/inputs/${slug}/translations`)
      .then(result => setTranslations(result?.translations ?? []))
      .catch(() => setTranslations([]))
      .finally(() => setLoading(false));
  }, [slug, apiFetch]);

  if (loading) {
    return <p className="text-sm text-muted-foreground">Loading…</p>;
  }

  if (translations.length === 0) {
    return (
      <p className="text-sm text-muted-foreground italic">
        No translations yet — select inputs and click Create Translation
      </p>
    );
  }

  return (
    <div className="rounded-md border border-border overflow-hidden">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-border bg-secondary/50 text-left">
            <Th>Date</Th>
            <Th>File</Th>
            <Th>Status</Th>
          </tr>
        </thead>
        <tbody>
          {translations.map((row) => (
            <tr
              key={row.filename}
              onClick={() => onSelectTranslation(row.filename)}
              className="border-b border-border last:border-0 hover:bg-secondary/30 transition-colors cursor-pointer"
            >
              <Td className="font-mono text-xs text-muted-foreground whitespace-nowrap">
                {row.date}
              </Td>
              <Td className="font-mono text-xs text-foreground max-w-[260px] truncate">
                {row.filename}
              </Td>
              <Td>
                <span
                  className={`inline-flex items-center text-xs font-mono px-1.5 py-0.5 rounded ${
                    row.status === "Reviewed"
                      ? "bg-green-500/10 text-green-400"
                      : "bg-secondary text-muted-foreground"
                  }`}
                >
                  {row.status}
                </span>
              </Td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

// --- TranslationDetail -----------------------------------------------------
// Displays a single translation with view / edit / polish modes.

function TranslationDetail({
  slug,
  filename,
  onBack,
  apiFetch,
  apiPost,
  token,
}: {
  slug:     string;
  filename: string;
  onBack:   () => void;
  apiFetch: <T>(path: string) => Promise<T | null>;
  apiPost:  <T>(path: string, body?: unknown) => Promise<T | null>;
  token:    string | null;
}) {
  const [content,  setContent]  = useState<string | null>(null);
  const [loading,  setLoading]  = useState(true);
  const [editing,  setEditing]  = useState(false);
  const [draft,    setDraft]    = useState("");
  const [saving,   setSaving]   = useState(false);
  const [polishing, setPolishing] = useState(false);

  const encodedFilename = encodeURIComponent(filename);
  const routeBase = `/api/inputs/${slug}/translations/${encodedFilename}`;

  // Fetch translation content on mount or when filename changes
  useEffect(() => {
    setLoading(true);
    setEditing(false);
    apiFetch<{ filename: string; content: string }>(routeBase)
      .then(result => setContent(result?.content ?? null))
      .catch(() => setContent(null))
      .finally(() => setLoading(false));
  }, [slug, filename, apiFetch, routeBase]);

  const handleEdit = () => {
    setDraft(content ?? "");
    setEditing(true);
  };

  // PUT /api/inputs/:client/translations/:filename — apiPost only does POST,
  // so use raw fetch with the JWT token (same pattern as the upload handler).
  const handleSave = async () => {
    setSaving(true);
    try {
      const res = await fetch(`${API_BASE}${routeBase}`, {
        method: "PUT",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ content: draft }),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const result = await res.json() as { content: string };
      setContent(result.content);
      setEditing(false);
      toast.success("Translation saved");
    } catch {
      toast.error("Save failed");
    } finally {
      setSaving(false);
    }
  };

  const handlePolish = async () => {
    setPolishing(true);
    try {
      const result = await apiPost<{ content: string }>(`${routeBase}/polish`, {});
      if (!result) throw new Error("null response");
      setContent(result.content);
      toast.success("Translation polished");
    } catch {
      toast.error("Polish failed");
    } finally {
      setPolishing(false);
    }
  };

  return (
    <section className="space-y-4">
      {/* Header: back link + action buttons */}
      <div className="flex items-center justify-between">
        <button
          onClick={onBack}
          className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          Translations
        </button>

        <div className="flex items-center gap-2">
          {!editing ? (
            <>
              <Button variant="outline" size="sm" onClick={handleEdit} className="text-xs">
                Edit
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={handlePolish}
                disabled={polishing || !content || loading}
                className="text-xs"
              >
                <Wand2 className="h-3.5 w-3.5 mr-1.5" />
                {polishing ? "Polishing…" : "Polish"}
              </Button>
            </>
          ) : (
            <>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setEditing(false)}
                disabled={saving}
                className="text-xs"
              >
                Cancel
              </Button>
              <Button
                size="sm"
                onClick={handleSave}
                disabled={saving}
                className="text-xs"
              >
                {saving ? "Saving…" : "Save"}
              </Button>
            </>
          )}
        </div>
      </div>

      {/* Filename */}
      <p className="font-mono text-xs text-muted-foreground/70">{filename}</p>

      {/* Content area */}
      {loading ? (
        <p className="text-sm text-muted-foreground">Loading…</p>
      ) : content === null ? (
        <p className="text-sm text-muted-foreground">Translation not available.</p>
      ) : editing ? (
        <textarea
          value={draft}
          onChange={e => setDraft(e.target.value)}
          className="w-full min-h-[60vh] rounded-md border border-border bg-secondary/30 px-4 py-3 text-xs font-mono text-foreground focus:outline-none focus:ring-1 focus:ring-primary/40 resize-y leading-relaxed"
        />
      ) : (
        <div className="rounded-md border border-border bg-card p-4">
          <pre className="text-xs text-foreground font-mono whitespace-pre-wrap leading-relaxed">
            {content}
          </pre>
        </div>
      )}
    </section>
  );
}

// --- Table primitives (mirrors Intake.tsx pattern) -------------------------

function Th({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return (
    <th className={`px-3 py-2 text-xs font-medium text-muted-foreground ${className}`}>
      {children}
    </th>
  );
}

function Td({ children, className = "", onClick }: { children: React.ReactNode; className?: string; onClick?: () => void }) {
  return (
    <td className={`px-3 py-2.5 ${className}`} onClick={onClick}>
      {children}
    </td>
  );
}
