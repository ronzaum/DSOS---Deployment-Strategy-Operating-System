import { useState, useCallback, useEffect } from "react";
import { useQueryClient } from "@tanstack/react-query";
import {
  Archive,
  Rocket,
  AlertTriangle,
  ArrowUpRight,
  Check,
  CheckCircle,
  ChevronDown,
  ChevronRight,
  Clock,
  FileDown,
  Hash,
  HelpCircle,
  Layers,
  Link2,
  Loader2,
  MessageSquare,
  Package,
  PenLine,
  Plus,
  Search,
  Shield,
  Sparkles,
  Target,
  X,
} from "lucide-react";
import { toast } from "sonner";

import { Layout } from "@/components/Layout";
import { useApiData } from "@/hooks/useApiData";
import { useAuth } from "@/contexts/AuthContext";
import { FALLBACK_DEPLOYMENTS } from "@/data/fallbacks";
import { Button } from "@/components/ui/button";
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
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";

// --- Types ------------------------------------------------------------------

interface PriorityFactor {
  label: string;
  weight: number;
}

interface PriorityClient {
  slug: string;
  name: string;
  phase: string;
  health: "green" | "amber" | "red";
  adoption: number | null;
  contract: string;
  score: number;
  factors: PriorityFactor[];
  actionItems: string[];
}

interface Risk {
  risk: string;
  likelihood: string;
  impact: string;
  mitigation: string;
  status: string;
  clientSlug: string;
  clientName: string;
}

interface Feature {
  id: string;
  name: string;
  productStatus: string;
  liveCount: number;
  inProgressCount: number;
  totalClients: number;
  clientStatuses: Record<string, string>;
}

interface ClientTimeline {
  slug: string;
  name: string;
  method: string;
  phase: string;
  adoption: number | null;
  users: string;
  contract: string;
  monthsIn: number | null;
  phases: Array<{ name: string; status: string }>;
}

interface ActionPlan {
  clientSlug: string;
  clientName: string;
  date: string;
  status: string;
  deadline: string;
  body: string;
}

interface DeploymentsData {
  clients: ClientTimeline[];
  features: Feature[];
  priorityQueue: PriorityClient[];
  risks: Risk[];
  actionPlans: ActionPlan[];
}

// Translation items from the Inputs layer (for request queue)
interface TranslationItem {
  type: string;
  text: string;
}

interface Translation {
  filename: string;
  date: string;
  status: string;
  client: string;
  clientName: string;
  items: TranslationItem[];
}

// Notification payload from mark-ready endpoint
interface Notification {
  type: string;
  featureId: string;
  featureName: string;
  timestamp: string;
}

// Response types for POST endpoints
interface FlagRiskResponse {
  success: boolean;
  actionPlan: string;
  risk: { clientSlug: string; description: string; severity: string };
}

interface AdvancePhaseResponse {
  eligible: boolean;
  gaps: Array<{ criteria: string; current: string; target: string }>;
  brief?: string;
}

// --- Constants --------------------------------------------------------------

const KNOWN_CLIENTS = [
  { slug: "syska_hennessy", name: "Syska Hennessy" },
  { slug: "gpd_group", name: "GPD Group" },
  { slug: "auld_white", name: "Auld & White" },
  { slug: "4creeks", name: "4Creeks" },
  { slug: "sjb", name: "SJB" },
];

// Readiness gaps per feature — what's needed before piloting at the next client.
// Derived from client constraint maps + feature gaps in structured_product.md.
const FEATURE_READINESS: Record<string, string[]> = {
  "2d-drawing-checks": [],
  "code-compliance": [
    "NCC code mapping for SJB (Australian standards)",
  ],
  "standards-enforcement": [
    "Auld & White firm standards template not yet digitised",
    "4Creeks civil layer naming conventions need mapping",
  ],
  "doc-gen": [
    "Template engine needs firm-specific header/footer support",
    "RFI format differs per client — need configurable output",
  ],
  "3d-revit-qc": [
    "Tolerance tuning needed for GPD Group structural models",
    "SJB uses ArchiCAD — Revit-only currently",
  ],
  "cross-discipline": [
    "Requires 2+ disciplines live at client before activation",
    "Clash detection rules not yet calibrated for 4Creeks civil/structural overlap",
  ],
  "specs-sync": [
    "SharePoint connector not built — needed for Syska Hennessy",
    "Spec format parsing only supports CSI MasterFormat — SJB uses NatSpec",
    "No client has requested this yet — build demand first",
  ],
};

// Feature discipline tags for compatibility gating
const FEATURE_DISCIPLINES: Record<string, string[]> = {
  "2d-drawing-checks": ["MEP", "Structural", "Architectural", "Civil"],
  "code-compliance": ["MEP", "Structural", "Architectural"],
  "standards-enforcement": ["MEP", "Structural", "Architectural", "Civil"],
  "doc-gen": ["All"],
  "3d-revit-qc": ["MEP", "Structural"],
  "cross-discipline": ["MEP", "Structural", "Architectural"],
  "specs-sync": ["All"],
};

// Client primary disciplines — for compatibility checking
const CLIENT_DISCIPLINES: Record<string, string[]> = {
  syska_hennessy: ["MEP"],
  gpd_group: ["MEP", "Structural"],
  auld_white: ["Structural"],
  "4creeks": ["Civil"],
  sjb: ["Architectural"],
};

const SLACK_CHANNELS: Record<string, string> = {
  syska_hennessy: "#deployments-syska",
  gpd_group: "#deployments-gpd",
  auld_white: "#deployments-auld",
  "4creeks": "#deployments-4creeks",
  sjb: "#deployments-sjb",
};

// --- Tab guide content per tab -----------------------------------------------
// Each tab gets a single "?" popover listing all available actions.

const TAB_GUIDES: Record<string, { label: string; actions: { name: string; desc: string }[] }> = {
  board: {
    label: "Deployment Board Actions",
    actions: [
      { name: "Override Priority", desc: "Manually set a client's priority ranking with a reason" },
      { name: "Flag Risk", desc: "Log a risk with severity, auto-generate an action plan via Claude" },
      { name: "Advance Phase", desc: "Check success criteria and advance a client to the next phase" },
    ],
  },
  tracker: {
    label: "Feature Tracker Actions",
    actions: [
      { name: "Assign to Client", desc: "Deploy a feature to a client with discipline compatibility check" },
      { name: "Mark Ready to Pilot", desc: "Signal that a feature's readiness gaps are resolved" },
      { name: "Link to Feature", desc: "Connect a client request from Inputs to an existing feature" },
    ],
  },
};

// --- TabGuide popover component ----------------------------------------------
// Single "?" button per tab that lists all actions available in that tab.

function TabGuide({ tabKey }: { tabKey: string }) {
  const guide = TAB_GUIDES[tabKey];
  if (!guide) return null;

  return (
    <Popover>
      <PopoverTrigger asChild>
        <button
          className="inline-flex items-center justify-center h-6 w-6 rounded-full text-muted-foreground hover:text-foreground hover:bg-secondary transition-colors"
          aria-label={guide.label}
        >
          <HelpCircle className="h-3.5 w-3.5" />
        </button>
      </PopoverTrigger>
      <PopoverContent align="end" className="w-72 p-3 space-y-2">
        <div className="text-xs font-semibold text-foreground">{guide.label}</div>
        <div className="space-y-2">
          {guide.actions.map((action, i) => (
            <div key={i} className="space-y-0.5">
              <div className="text-[11px] font-medium text-foreground">{action.name}</div>
              <div className="text-[10px] text-muted-foreground leading-relaxed">{action.desc}</div>
            </div>
          ))}
        </div>
      </PopoverContent>
    </Popover>
  );
}

// --- Slack badge component --------------------------------------------------

function SlackBadge({ channel }: { channel: string }) {
  return (
    <span className="inline-flex items-center gap-1.5 text-[10px] font-mono px-2 py-0.5 rounded bg-[#4A154B]/15 text-[#E01E5A] border border-[#4A154B]/30">
      <svg className="h-3 w-3" viewBox="0 0 24 24" fill="currentColor">
        <path d="M5.042 15.165a2.528 2.528 0 0 1-2.52 2.523A2.528 2.528 0 0 1 0 15.165a2.527 2.527 0 0 1 2.522-2.52h2.52v2.52zm1.271 0a2.527 2.527 0 0 1 2.521-2.52 2.527 2.527 0 0 1 2.521 2.52v6.313A2.528 2.528 0 0 1 8.834 24a2.528 2.528 0 0 1-2.521-2.522v-6.313zM8.834 5.042a2.528 2.528 0 0 1-2.521-2.52A2.528 2.528 0 0 1 8.834 0a2.528 2.528 0 0 1 2.521 2.522v2.52H8.834zm0 1.271a2.527 2.527 0 0 1 2.521 2.521 2.527 2.527 0 0 1-2.521 2.521H2.522A2.527 2.527 0 0 1 0 8.834a2.527 2.527 0 0 1 2.522-2.521h6.312zm10.124 2.521a2.528 2.528 0 0 1 2.52-2.521A2.528 2.528 0 0 1 24 8.834a2.528 2.528 0 0 1-2.522 2.521h-2.52V8.834zm-1.271 0a2.527 2.527 0 0 1-2.521 2.521 2.527 2.527 0 0 1-2.521-2.521V2.522A2.527 2.527 0 0 1 15.166 0a2.528 2.528 0 0 1 2.521 2.522v6.312zm-2.521 10.124a2.528 2.528 0 0 1 2.521 2.52A2.528 2.528 0 0 1 15.166 24a2.527 2.527 0 0 1-2.521-2.522v-2.52h2.521zm0-1.271a2.527 2.527 0 0 1-2.521-2.521 2.528 2.528 0 0 1 2.521-2.521h6.312A2.528 2.528 0 0 1 24 15.165a2.528 2.528 0 0 1-2.522 2.522h-6.312z" />
      </svg>
      {channel}
    </span>
  );
}

// --- Linear badge component -------------------------------------------------

function LinearBadge() {
  return (
    <span className="inline-flex items-center gap-1.5 text-[10px] font-mono px-2 py-0.5 rounded bg-[#5E6AD2]/15 text-[#5E6AD2] border border-[#5E6AD2]/30">
      <svg className="h-3 w-3" viewBox="0 0 24 24" fill="currentColor">
        <path d="M2.513 12.833l8.654 8.654a9.545 9.545 0 0 1-8.654-8.654zm1.147-2.267a9.547 9.547 0 0 1 3.796-5.36l7.984 7.984a9.547 9.547 0 0 1-5.36 3.796L3.66 10.566zm5.71-6.567a9.56 9.56 0 0 1 2.63-.999l7 7a9.56 9.56 0 0 1-1 2.63L9.37 3.999zm4.635-1.218A9.547 9.547 0 0 1 15.5 2.56l5.94 5.94a9.548 9.548 0 0 1-.287 1.495l-6.148-6.147zm3.464.485a9.53 9.53 0 0 1 3.36 3.36l-3.36-3.36z" />
      </svg>
      Create issue
    </span>
  );
}

// --- Health dot component ---------------------------------------------------

function HealthDot({ health }: { health: string }) {
  const color =
    health === "green"
      ? "bg-emerald-500"
      : health === "amber"
        ? "bg-amber-500"
        : health === "red"
          ? "bg-red-500"
          : "bg-muted-foreground";
  return <span className={`inline-block h-2 w-2 rounded-full ${color}`} />;
}

// --- Score bar component ----------------------------------------------------

function ScoreBar({ factors, compact }: { factors: PriorityFactor[]; compact?: boolean }) {
  const total = factors.reduce((s, f) => s + f.weight, 0);
  if (total === 0) return <span className="text-xs text-muted-foreground">No urgency factors</span>;

  // Normalize against a fixed max of 100 — a score of 20 fills 20% of the bar
  const maxScore = 100;
  const colors = [
    "bg-red-500",
    "bg-amber-500",
    "bg-blue-500",
    "bg-purple-500",
    "bg-cyan-500",
  ];

  return (
    <div className={`flex items-center gap-2 ${compact ? "w-28" : ""}`}>
      <div className={`flex ${compact ? "h-1.5" : "h-2"} flex-1 rounded-full overflow-hidden bg-secondary`}>
        {factors.map((f, i) => (
          <div
            key={i}
            className={`${colors[i % colors.length]} h-full`}
            style={{ width: `${Math.min((f.weight / maxScore) * 100, 100)}%` }}
            title={`${f.label} (${f.weight})`}
          />
        ))}
      </div>
      <span className="text-xs font-mono text-muted-foreground w-8 text-right">{total}</span>
    </div>
  );
}

// --- Severity badge ---------------------------------------------------------

function SeverityBadge({ severity }: { severity: string }) {
  const s = severity.toLowerCase();
  const styles =
    s === "blocking" || s === "high"
      ? "bg-red-500/15 text-red-400 border-red-500/30"
      : s === "degrading" || s === "medium"
        ? "bg-amber-500/15 text-amber-400 border-amber-500/30"
        : "bg-secondary text-muted-foreground border-border";

  return (
    <span className={`inline-block text-[10px] font-mono px-1.5 py-0.5 rounded border ${styles}`}>
      {severity}
    </span>
  );
}

// --- Feature status badge ---------------------------------------------------

function FeatureStatusBadge({ status }: { status: string }) {
  const styles: Record<string, string> = {
    live: "bg-emerald-500/15 text-emerald-400 border-emerald-500/30",
    "in-progress": "bg-amber-500/15 text-amber-400 border-amber-500/30",
    planned: "bg-blue-500/15 text-blue-400 border-blue-500/30",
    "not-deployed": "bg-secondary text-muted-foreground border-border",
  };
  const labels: Record<string, string> = {
    live: "Live",
    "in-progress": "In Progress",
    planned: "Planned",
    "not-deployed": "\u2014",
  };

  return (
    <span
      className={`inline-block text-[10px] font-mono px-1.5 py-0.5 rounded border ${
        styles[status] || styles["not-deployed"]
      }`}
    >
      {labels[status] || status}
    </span>
  );
}

// --- Override Priority inline form ------------------------------------------

function OverridePriorityForm({
  client,
  onSubmit,
  onCancel,
}: {
  client: PriorityClient;
  onSubmit: (reason: string, priority?: string) => void;
  onCancel: () => void;
}) {
  const [reason, setReason] = useState("");
  const [priority, setPriority] = useState("");

  return (
    <div className="mt-3 rounded-md border border-primary/30 bg-primary/5 p-3 space-y-3">
      <div className="flex items-center gap-2 text-xs font-semibold text-foreground">
        <PenLine className="h-3 w-3" />
        Override priority for {client.name}
      </div>
      <div className="space-y-2">
        <Select value={priority} onValueChange={setPriority}>
          <SelectTrigger className="h-8 text-xs">
            <SelectValue placeholder="Priority level (optional)" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="critical">Critical</SelectItem>
            <SelectItem value="high">High</SelectItem>
            <SelectItem value="medium">Medium</SelectItem>
            <SelectItem value="low">Low</SelectItem>
          </SelectContent>
        </Select>
        <textarea
          className="w-full rounded-md border border-border bg-background px-3 py-2 text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary resize-none"
          rows={2}
          placeholder="Reason for override..."
          value={reason}
          onChange={(e) => setReason(e.target.value)}
        />
      </div>
      <div className="flex items-center gap-2">
        <Button
          size="sm"
          className="h-7 text-xs"
          disabled={!reason.trim()}
          onClick={() => onSubmit(reason.trim(), priority || undefined)}
        >
          Save Override
        </Button>
        <Button size="sm" variant="ghost" className="h-7 text-xs" onClick={onCancel}>
          Cancel
        </Button>
      </div>
    </div>
  );
}

// --- Flag Risk form ---------------------------------------------------------

function FlagRiskForm({
  onSubmit,
  onCancel,
  loading,
}: {
  onSubmit: (clientSlug: string, description: string, severity: string) => void;
  onCancel: () => void;
  loading: boolean;
}) {
  const [clientSlug, setClientSlug] = useState("");
  const [description, setDescription] = useState("");
  const [severity, setSeverity] = useState("");

  return (
    <div className="rounded-md border border-amber-500/30 bg-amber-500/5 p-4 space-y-3">
      <div className="flex items-center gap-2 text-xs font-semibold text-foreground">
        <AlertTriangle className="h-3.5 w-3.5 text-amber-400" />
        Flag New Risk
      </div>
      <div className="grid grid-cols-2 gap-3">
        <Select value={clientSlug} onValueChange={setClientSlug}>
          <SelectTrigger className="h-8 text-xs">
            <SelectValue placeholder="Client" />
          </SelectTrigger>
          <SelectContent>
            {KNOWN_CLIENTS.map((c) => (
              <SelectItem key={c.slug} value={c.slug}>{c.name}</SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select value={severity} onValueChange={setSeverity}>
          <SelectTrigger className="h-8 text-xs">
            <SelectValue placeholder="Severity" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="blocking">Blocking</SelectItem>
            <SelectItem value="degrading">Degrading</SelectItem>
            <SelectItem value="monitoring">Monitoring</SelectItem>
          </SelectContent>
        </Select>
      </div>
      <textarea
        className="w-full rounded-md border border-border bg-background px-3 py-2 text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary resize-none"
        rows={2}
        placeholder="Describe the risk..."
        value={description}
        onChange={(e) => setDescription(e.target.value)}
      />
      <div className="flex items-center gap-2">
        <Button
          size="sm"
          className="h-7 text-xs"
          disabled={!clientSlug || !description.trim() || !severity || loading}
          onClick={() => onSubmit(clientSlug, description.trim(), severity)}
        >
          {loading ? (
            <>
              <Loader2 className="h-3 w-3 animate-spin mr-1" />
              Generating...
            </>
          ) : (
            "Flag Risk & Generate Action Plan"
          )}
        </Button>
        <Button size="sm" variant="ghost" className="h-7 text-xs" onClick={onCancel} disabled={loading}>
          Cancel
        </Button>
      </div>
    </div>
  );
}

// --- Action plan display (rendered after AI generation) ---------------------

function ActionPlanDisplay({
  actionPlan,
  clientSlug,
  onDismiss,
}: {
  actionPlan: string;
  clientSlug: string;
  onDismiss: () => void;
}) {
  const channel = SLACK_CHANNELS[clientSlug] || "#deployments";

  return (
    <div className="rounded-md border border-emerald-500/30 bg-emerald-500/5 p-4 space-y-3">
      <div className="flex items-center justify-between">
        <span className="text-xs font-semibold text-foreground flex items-center gap-2">
          <Check className="h-3.5 w-3.5 text-emerald-400" />
          Generated Action Plan
        </span>
        <button onClick={onDismiss} className="text-muted-foreground hover:text-foreground">
          <X className="h-3.5 w-3.5" />
        </button>
      </div>
      <div className="text-xs text-muted-foreground whitespace-pre-wrap leading-relaxed">
        {actionPlan}
      </div>
      <div className="flex items-center gap-2 pt-1">
        <Button
          size="sm"
          variant="outline"
          className="h-7 text-xs gap-1.5"
          onClick={() => toast.success(`Pushed to Slack ${channel}`, { icon: "\u2705" })}
        >
          Push to Slack
          <SlackBadge channel={channel} />
        </Button>
        <Button
          size="sm"
          variant="outline"
          className="h-7 text-xs gap-1.5"
          onClick={() => toast.success("Linear issue created", { icon: "\u2705" })}
        >
          Push to Linear
          <LinearBadge />
        </Button>
      </div>
    </div>
  );
}

// --- Action Plans Section (persistent list below priority queue) ------------

function ActionPlansSection({
  actionPlans,
  onRefresh,
}: {
  actionPlans: ActionPlan[];
  onRefresh: () => void;
}) {
  const { apiPost } = useAuth();
  const [showArchive, setShowArchive] = useState(false);
  const [expandedDates, setExpandedDates] = useState<Set<string>>(new Set());

  // Split into active (Open + In Progress) and archived (Completed)
  const activePlans = actionPlans.filter(p => p.status !== "Completed");
  const archivedPlans = actionPlans.filter(p => p.status === "Completed");

  // Status cycling: Open → In Progress → Completed
  const nextStatus = (current: string) => {
    if (current === "Open") return "In Progress";
    if (current === "In Progress") return "Completed";
    return "Open";
  };

  const handleStatusClick = useCallback(async (plan: ActionPlan) => {
    if (plan.clientSlug === "general") {
      toast.info("General plans are read-only");
      return;
    }
    const newStatus = nextStatus(plan.status);
    const result = await apiPost("/api/deployments/action-plans/status", {
      clientSlug: plan.clientSlug,
      date: plan.date,
      status: newStatus,
    });
    if (result) {
      onRefresh();
    } else {
      toast.error("Failed to update action plan status");
    }
  }, [apiPost, onRefresh]);

  const toggleExpand = (date: string) => {
    setExpandedDates(prev => {
      const next = new Set(prev);
      if (next.has(date)) next.delete(date);
      else next.add(date);
      return next;
    });
  };

  // Deadline urgency coloring
  const deadlineClass = (deadline: string) => {
    if (!deadline) return "text-muted-foreground";
    const now = new Date();
    const dl = new Date(deadline);
    if (isNaN(dl.getTime())) return "text-muted-foreground";
    const daysLeft = Math.ceil((dl.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
    if (daysLeft < 0) return "text-red-400";
    if (daysLeft <= 3) return "text-amber-400";
    return "text-muted-foreground";
  };

  // Format datetime for display
  const formatDate = (date: string) => {
    const d = new Date(date);
    if (isNaN(d.getTime())) return date;
    return d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
  };

  // Status badge styling
  const statusBadge = (status: string, clickable: boolean, onClick?: () => void) => {
    const base = "inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold uppercase tracking-wider transition-colors";
    const styles: Record<string, string> = {
      Open: "bg-blue-500/10 text-blue-400 border border-blue-500/20",
      "In Progress": "bg-amber-500/10 text-amber-400 border border-amber-500/20",
      Completed: "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20",
    };
    const cls = `${base} ${styles[status] || styles.Open} ${clickable ? "cursor-pointer hover:opacity-80" : ""}`;

    return (
      <span className={cls} onClick={onClick}>
        {status === "Completed" && <CheckCircle className="h-3 w-3" />}
        {status === "In Progress" && <Clock className="h-3 w-3" />}
        {status}
      </span>
    );
  };

  const renderCard = (plan: ActionPlan, clickable: boolean) => {
    const isExpanded = expandedDates.has(plan.date);
    const isGeneral = plan.clientSlug === "general";
    const clientDisplay = isGeneral
      ? "General"
      : KNOWN_CLIENTS.find(c => c.slug === plan.clientSlug)?.name || plan.clientName;
    const isFromIntake = plan.body.includes("**Source:** Intake");

    return (
      <div
        key={`${plan.clientSlug}-${plan.date}`}
        className="rounded-md border border-border bg-secondary/30 p-3 space-y-2"
      >
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <span className={`inline-flex items-center px-2 py-0.5 rounded text-[10px] font-semibold border ${
              isGeneral
                ? "bg-amber-500/10 border-amber-500/20 text-amber-400"
                : "bg-foreground/5 border-border text-muted-foreground"
            }`}>
              {clientDisplay}
            </span>
            {isFromIntake && (
              <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[9px] font-semibold bg-violet-500/10 border border-violet-500/20 text-violet-400 uppercase tracking-wider">
                <Sparkles className="h-2.5 w-2.5" />
                From Intake
              </span>
            )}
            <span className="text-[10px] text-muted-foreground">{formatDate(plan.date)}</span>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            {plan.deadline && (
              <span className={`text-[10px] ${deadlineClass(plan.deadline)}`}>
                Due {formatDate(plan.deadline)}
              </span>
            )}
            {statusBadge(plan.status, clickable && !isGeneral, clickable && !isGeneral ? () => handleStatusClick(plan) : undefined)}
          </div>
        </div>
        <button
          className="flex items-center gap-1 text-[11px] text-muted-foreground hover:text-foreground transition-colors"
          onClick={() => toggleExpand(plan.date)}
        >
          {isExpanded ? <ChevronDown className="h-3 w-3" /> : <ChevronRight className="h-3 w-3" />}
          {isExpanded ? "Collapse" : "View plan"}
        </button>
        {isExpanded && (
          <div className="text-xs text-muted-foreground whitespace-pre-wrap leading-relaxed border-t border-border pt-2 mt-1">
            {plan.body}
          </div>
        )}
      </div>
    );
  };

  if (actionPlans.length === 0) return null;

  return (
    <section>
      <div className="flex items-center gap-2 mb-4">
        <h2 className="text-sm font-semibold text-foreground uppercase tracking-wider flex items-center gap-2">
          <Layers className="h-4 w-4" />
          Action Plans
        </h2>
        <span className="inline-flex items-center justify-center h-5 min-w-[20px] px-1.5 rounded-full bg-foreground/10 text-[10px] font-semibold text-muted-foreground">
          {actionPlans.length}
        </span>
      </div>

      {/* Active plans */}
      {activePlans.length > 0 && (
        <div className="space-y-2 mb-4">
          {activePlans.map(plan => renderCard(plan, true))}
        </div>
      )}

      {/* Archive fold */}
      {archivedPlans.length > 0 && (
        <div>
          <button
            className="flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground transition-colors mb-2"
            onClick={() => setShowArchive(!showArchive)}
          >
            <Archive className="h-3.5 w-3.5" />
            {showArchive ? <ChevronDown className="h-3 w-3" /> : <ChevronRight className="h-3 w-3" />}
            Archive ({archivedPlans.length})
          </button>
          {showArchive && (
            <div className="space-y-2">
              {archivedPlans.map(plan => renderCard(plan, false))}
            </div>
          )}
        </div>
      )}
    </section>
  );
}

// --- Phase transition proof gate modal --------------------------------------

function PhaseGateModal({
  open,
  onOpenChange,
  client,
  result,
  loading,
  onAdvance,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  client: PriorityClient | null;
  result: AdvancePhaseResponse | null;
  loading: boolean;
  onAdvance: () => void;
}) {
  if (!client) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle className="text-sm font-semibold flex items-center gap-2">
            <ChevronRight className="h-4 w-4" />
            Advance Phase \u2014 {client.name}
          </DialogTitle>
        </DialogHeader>

        {/* Loading state — same pattern as Inputs translation generation */}
        {loading && (
          <div className="flex items-center gap-3 py-6 justify-center text-muted-foreground">
            <Loader2 className="h-4 w-4 animate-spin" />
            <span className="text-xs">Generating... checking success criteria</span>
          </div>
        )}

        {/* Proof gate results */}
        {result && !result.eligible && (
          <div className="space-y-4">
            <p className="text-xs text-muted-foreground">
              Phase cannot advance until all criteria pass.
            </p>
            <div className="space-y-2">
              {result.gaps.map((gap, i) => (
                <div key={i} className="flex items-center gap-3 rounded-md border border-red-500/30 bg-red-500/5 px-3 py-2">
                  <X className="h-4 w-4 text-red-400 shrink-0" />
                  <div className="flex-1">
                    <span className="text-xs font-medium text-foreground">{gap.criteria}</span>
                    <div className="text-[10px] text-muted-foreground mt-0.5">
                      Current: <span className="text-red-400 font-mono">{gap.current}</span>
                      {" / "}
                      Target: <span className="text-emerald-400 font-mono">{gap.target}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Eligible — show kickoff brief */}
        {result && result.eligible && result.brief && (
          <div className="space-y-4">
            <div className="flex items-center gap-2 text-xs text-emerald-400">
              <Check className="h-4 w-4" />
              All criteria met \u2014 phase transition approved
            </div>
            <div className="rounded-md border border-border bg-secondary/30 p-3">
              <div className="text-[10px] font-mono uppercase tracking-wider text-muted-foreground mb-2">
                Kickoff Brief
              </div>
              <div className="text-xs text-muted-foreground whitespace-pre-wrap leading-relaxed">
                {result.brief}
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <Button
                size="sm"
                variant="outline"
                className="h-7 text-xs gap-1.5"
                onClick={() => {
                  const channel = SLACK_CHANNELS[client.slug] || "#deployments";
                  toast.success(`Pushed to Slack ${channel}`, { icon: "\u2705" });
                }}
              >
                Push to Slack
                <SlackBadge channel={SLACK_CHANNELS[client.slug] || "#deployments"} />
              </Button>
              <Button
                size="sm"
                variant="outline"
                className="h-7 text-xs gap-1.5"
                onClick={() => toast.success("Linear issue created", { icon: "\u2705" })}
              >
                Push to Linear
                <LinearBadge />
              </Button>
              <Button
                size="sm"
                variant="outline"
                className="h-7 text-xs gap-1.5 text-muted-foreground"
                onClick={() => toast("Coming in Part 3 \u2014 Assets")}
              >
                Export
              </Button>
            </div>
          </div>
        )}

        {!loading && !result && (
          <div className="space-y-3">
            <p className="text-xs text-muted-foreground">
              Check whether <strong>{client.name}</strong> meets success criteria to advance from <span className="font-mono">{client.phase}</span>.
            </p>
            <DialogFooter>
              <Button size="sm" className="h-8 text-xs" onClick={onAdvance}>
                Check Criteria & Advance
              </Button>
            </DialogFooter>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}

// --- Deployment Board Tab ---------------------------------------------------

function DeploymentBoard({
  priorityQueue,
  risks,
  actionPlans,
  searchQuery,
  onRefresh,
}: {
  priorityQueue: PriorityClient[];
  risks: Risk[];
  actionPlans: ActionPlan[];
  searchQuery: string;
  onRefresh: () => void;
}) {
  const { apiPost } = useAuth();

  // Override priority state — which client card has the form open
  const [overrideSlug, setOverrideSlug] = useState<string | null>(null);
  const [overriddenSlugs, setOverriddenSlugs] = useState<Set<string>>(new Set());

  // Risk flagging state
  const [showRiskForm, setShowRiskForm] = useState(false);
  const [riskLoading, setRiskLoading] = useState(false);
  const [actionPlanResult, setActionPlanResult] = useState<{
    actionPlan: string;
    clientSlug: string;
  } | null>(null);

  // Phase transition state
  const [phaseClient, setPhaseClient] = useState<PriorityClient | null>(null);
  const [phaseResult, setPhaseResult] = useState<AdvancePhaseResponse | null>(null);
  const [phaseLoading, setPhaseLoading] = useState(false);

  // Priority queue view mode — compact (default) vs expanded
  const [viewMode, setViewMode] = useState<"compact" | "expanded">("compact");
  const [expandedSlugs, setExpandedSlugs] = useState<Set<string>>(new Set());

  // --- Search filtering ---
  const q = searchQuery.toLowerCase().trim();
  const filteredQueue = q
    ? priorityQueue.filter(c => c.name.toLowerCase().includes(q))
    : priorityQueue;
  const filteredRisks = q
    ? risks.filter(r => r.clientName.toLowerCase().includes(q) || r.risk.toLowerCase().includes(q))
    : risks;

  // --- Handlers ---

  const handleOverridePriority = useCallback(async (clientSlug: string, reason: string, priority?: string) => {
    const result = await apiPost("/api/deployments/reprioritize", {
      clientSlug,
      manualPriority: priority,
      reason,
    });
    if (result) {
      toast.success(`Priority override set for ${KNOWN_CLIENTS.find(c => c.slug === clientSlug)?.name || clientSlug}`);
      setOverrideSlug(null);
      setOverriddenSlugs((prev) => new Set(prev).add(clientSlug));
      onRefresh();
    } else {
      toast.error("Failed to set priority override");
    }
  }, [apiPost, onRefresh]);

  const handleFlagRisk = useCallback(async (clientSlug: string, description: string, severity: string) => {
    setRiskLoading(true);
    try {
      const result = await apiPost<FlagRiskResponse>("/api/deployments/flag-risk", {
        clientSlug,
        description,
        severity,
      });
      if (result?.actionPlan) {
        setShowRiskForm(false);
        setActionPlanResult({ actionPlan: result.actionPlan, clientSlug });
        onRefresh();
      } else {
        toast.error("Failed to flag risk");
      }
    } finally {
      setRiskLoading(false);
    }
  }, [apiPost, onRefresh]);

  const handleAdvancePhase = useCallback(async (clientSlug: string) => {
    setPhaseLoading(true);
    setPhaseResult(null);
    try {
      const result = await apiPost<AdvancePhaseResponse>("/api/deployments/advance-phase", {
        clientSlug,
      });
      if (result) {
        setPhaseResult(result);
        if (result.eligible) {
          onRefresh();
        }
      } else {
        toast.error("Failed to check phase criteria");
      }
    } finally {
      setPhaseLoading(false);
    }
  }, [apiPost, onRefresh]);

  return (
    <div className="space-y-8">
      {/* Priority Queue */}
      <section>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-sm font-semibold text-foreground uppercase tracking-wider flex items-center gap-2">
            <ArrowUpRight className="h-4 w-4" />
            Priority Queue
          </h2>
          <div className="flex items-center gap-2">
            <Button
              size="sm"
              variant="ghost"
              className="h-7 text-[10px] font-mono uppercase tracking-wider"
              onClick={() => {
                if (viewMode === "compact") {
                  setViewMode("expanded");
                  setExpandedSlugs(new Set(filteredQueue.map(c => c.slug)));
                } else {
                  setViewMode("compact");
                  setExpandedSlugs(new Set());
                }
              }}
            >
              {viewMode === "compact" ? "Expand all" : "Compact view"}
            </Button>
            <TabGuide tabKey="board" />
          </div>
        </div>
        <div className="space-y-1.5">
          {filteredQueue.map((client, idx) => {
            const isExpanded = expandedSlugs.has(client.slug);
            const toggleExpand = () => {
              setExpandedSlugs(prev => {
                const next = new Set(prev);
                if (next.has(client.slug)) next.delete(client.slug);
                else next.add(client.slug);
                return next;
              });
            };

            return (
              <div key={client.slug} className="rounded-md border border-border bg-card">
                {/* Compact row — always visible, click to expand */}
                <div
                  className="flex items-center gap-3 px-4 py-2.5 cursor-pointer hover:bg-secondary/30 transition-colors"
                  onClick={toggleExpand}
                >
                  <span className="text-xs font-mono text-muted-foreground w-5">
                    #{idx + 1}
                  </span>
                  <HealthDot health={client.health} />
                  <span className="text-sm font-semibold text-foreground min-w-[120px]">
                    {client.name}
                  </span>
                  <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-secondary text-muted-foreground">
                    {client.phase}
                  </span>
                  {overriddenSlugs.has(client.slug) && (
                    <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-primary/15 text-primary border border-primary/30">
                      Override
                    </span>
                  )}
                  <div className="flex-1">
                    <ScoreBar factors={client.factors} compact />
                  </div>
                  {client.actionItems.length > 0 && (
                    <span className="text-[11px] text-muted-foreground truncate max-w-[200px] hidden lg:block">
                      {client.actionItems[0]}
                    </span>
                  )}
                  <div className="flex items-center gap-1 shrink-0" onClick={e => e.stopPropagation()}>
                    <Button
                      size="sm"
                      variant="ghost"
                      className="h-6 w-6 p-0"
                      title="Override Priority"
                      onClick={() => setOverrideSlug(overrideSlug === client.slug ? null : client.slug)}
                    >
                      <PenLine className="h-3 w-3" />
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      className="h-6 w-6 p-0"
                      title="Advance Phase"
                      onClick={() => {
                        setPhaseClient(client);
                        setPhaseResult(null);
                      }}
                    >
                      <ChevronRight className="h-3 w-3" />
                    </Button>
                  </div>
                  <ChevronDown className={`h-3.5 w-3.5 text-muted-foreground transition-transform ${isExpanded ? "rotate-180" : ""}`} />
                </div>

                {/* Expanded content — full card details */}
                {isExpanded && (
                  <div className="px-4 pb-4 pt-1 space-y-3 border-t border-border/50">
                    <ScoreBar factors={client.factors} />

                    {client.factors.length > 0 && (
                      <div className="flex flex-wrap gap-1.5">
                        {client.factors.map((f, i) => (
                          <span
                            key={i}
                            className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-secondary text-muted-foreground"
                          >
                            {f.label}
                          </span>
                        ))}
                      </div>
                    )}

                    <div className="flex items-center gap-3 text-xs text-muted-foreground">
                      {client.adoption !== null && (
                        <span>Adoption: {client.adoption}%</span>
                      )}
                      <span>{client.contract}</span>
                    </div>

                    <div className="space-y-1">
                      {client.actionItems.map((item, i) => (
                        <div
                          key={i}
                          className="text-xs text-muted-foreground flex items-start gap-2"
                        >
                          <span className="text-primary mt-0.5">\u2192</span>
                          <span>{item}</span>
                        </div>
                      ))}
                    </div>

                    <div className="flex items-center gap-2 pt-2 border-t border-border/50">
                      <Button
                        size="sm"
                        className="h-7 text-xs gap-1"
                        onClick={() => setOverrideSlug(overrideSlug === client.slug ? null : client.slug)}
                      >
                        <PenLine className="h-3 w-3" />
                        Override Priority
                      </Button>
                      <Button
                        size="sm"
                        className="h-7 text-xs gap-1"
                        onClick={() => {
                          setPhaseClient(client);
                          setPhaseResult(null);
                        }}
                      >
                        <ChevronRight className="h-3 w-3" />
                        Advance Phase
                      </Button>
                    </div>

                    {overrideSlug === client.slug && (
                      <OverridePriorityForm
                        client={client}
                        onSubmit={(reason, priority) => handleOverridePriority(client.slug, reason, priority)}
                        onCancel={() => setOverrideSlug(null)}
                      />
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Risk Register */}
      <section>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-sm font-semibold text-foreground uppercase tracking-wider flex items-center gap-2">
            <Shield className="h-4 w-4" />
            Risk Register
          </h2>
          <div className="flex items-center gap-2">
            <Button
              size="sm"
              className="h-7 text-xs gap-1"
              onClick={() => {
                setShowRiskForm(!showRiskForm);
                setActionPlanResult(null);
              }}
            >
              <Plus className="h-3 w-3" />
              Flag New Risk
            </Button>
          </div>
        </div>

        {/* Flag risk form */}
        {showRiskForm && (
          <div className="mb-4">
            <FlagRiskForm
              onSubmit={handleFlagRisk}
              onCancel={() => setShowRiskForm(false)}
              loading={riskLoading}
            />
          </div>
        )}

        {/* Action plan result */}
        {actionPlanResult && (
          <div className="mb-4">
            <ActionPlanDisplay
              actionPlan={actionPlanResult.actionPlan}
              clientSlug={actionPlanResult.clientSlug}
              onDismiss={() => setActionPlanResult(null)}
            />
          </div>
        )}

        {filteredRisks.length === 0 ? (
          <p className="text-sm text-muted-foreground">No active risks.</p>
        ) : (
          <div className="rounded-md border border-border overflow-hidden">
            <table className="w-full text-xs">
              <thead>
                <tr className="border-b border-border bg-secondary/50">
                  <th className="text-left py-2 px-3 font-mono text-muted-foreground uppercase tracking-wider">
                    Client
                  </th>
                  <th className="text-left py-2 px-3 font-mono text-muted-foreground uppercase tracking-wider">
                    Risk
                  </th>
                  <th className="text-left py-2 px-3 font-mono text-muted-foreground uppercase tracking-wider">
                    Impact
                  </th>
                  <th className="text-left py-2 px-3 font-mono text-muted-foreground uppercase tracking-wider">
                    Status
                  </th>
                  <th className="text-left py-2 px-3 font-mono text-muted-foreground uppercase tracking-wider">
                    Push
                  </th>
                </tr>
              </thead>
              <tbody>
                {filteredRisks.map((risk, i) => (
                  <tr key={i} className="border-b border-border last:border-b-0">
                    <td className="py-2 px-3 text-foreground font-medium">
                      {risk.clientName}
                    </td>
                    <td className="py-2 px-3 text-muted-foreground">
                      {risk.risk}
                    </td>
                    <td className="py-2 px-3">
                      <SeverityBadge severity={risk.impact} />
                    </td>
                    <td className="py-2 px-3 text-muted-foreground">
                      {risk.status}
                    </td>
                    <td className="py-2 px-3">
                      <button
                        className="hover:opacity-80 transition-opacity"
                        onClick={() => {
                          const channel = SLACK_CHANNELS[risk.clientSlug] || "#deployments";
                          toast.success(`Pushed to Slack ${channel}`, { icon: "\u2705" });
                        }}
                      >
                        <SlackBadge channel={SLACK_CHANNELS[risk.clientSlug] || "#deployments"} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Action Plans (persistent list) */}
      <ActionPlansSection actionPlans={actionPlans} onRefresh={onRefresh} />

      {/* Phase Gate Modal */}
      <PhaseGateModal
        open={!!phaseClient}
        onOpenChange={(open) => {
          if (!open) {
            setPhaseClient(null);
            setPhaseResult(null);
          }
        }}
        client={phaseClient}
        result={phaseResult}
        loading={phaseLoading}
        onAdvance={() => phaseClient && handleAdvancePhase(phaseClient.slug)}
      />
    </div>
  );
}

// --- Assign to Client dialog ------------------------------------------------

function AssignFeatureDialog({
  open,
  onOpenChange,
  feature,
  clients,
  onAssign,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  feature: Feature | null;
  clients: ClientTimeline[];
  onAssign: (featureId: string, clientSlug: string, targetPhase: string) => void;
}) {
  const [clientSlug, setClientSlug] = useState("");
  const [targetPhase, setTargetPhase] = useState("");
  const [warning, setWarning] = useState<string | null>(null);

  // Reset on open/close
  useEffect(() => {
    if (!open) {
      setClientSlug("");
      setTargetPhase("");
      setWarning(null);
    }
  }, [open]);

  // Compatibility check when client changes
  useEffect(() => {
    if (!feature || !clientSlug) {
      setWarning(null);
      return;
    }

    const featureDisciplines = FEATURE_DISCIPLINES[feature.id] || [];
    const clientDisciplines = CLIENT_DISCIPLINES[clientSlug] || [];

    // Check if already deployed
    const currentStatus = feature.clientStatuses[clientSlug];
    if (currentStatus === "live" || currentStatus === "in-progress") {
      setWarning(`Already ${currentStatus === "live" ? "live" : "in progress"} at this client`);
      return;
    }

    // Check discipline compatibility (skip if feature supports "All")
    if (!featureDisciplines.includes("All")) {
      const overlap = clientDisciplines.some(d => featureDisciplines.includes(d));
      if (!overlap) {
        setWarning(
          `Discipline mismatch — ${feature.name} supports ${featureDisciplines.join(", ")} but ${KNOWN_CLIENTS.find(c => c.slug === clientSlug)?.name} is ${clientDisciplines.join(", ")}`
        );
        return;
      }
    }

    setWarning(null);
  }, [feature, clientSlug]);

  if (!feature) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="text-sm font-semibold flex items-center gap-2">
            <Target className="h-4 w-4" />
            Assign {feature.name} to Client
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          {/* Discipline tags */}
          <div className="flex flex-wrap gap-1.5">
            {(FEATURE_DISCIPLINES[feature.id] || []).map(d => (
              <span key={d} className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-secondary text-muted-foreground">
                {d}
              </span>
            ))}
          </div>

          {/* Client select */}
          <Select value={clientSlug} onValueChange={setClientSlug}>
            <SelectTrigger className="h-8 text-xs">
              <SelectValue placeholder="Select client..." />
            </SelectTrigger>
            <SelectContent>
              {KNOWN_CLIENTS.map(c => (
                <SelectItem key={c.slug} value={c.slug}>
                  {c.name}
                  {feature.clientStatuses[c.slug] === "live" && " (live)"}
                  {feature.clientStatuses[c.slug] === "in-progress" && " (in progress)"}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          {/* Target phase */}
          <Select value={targetPhase} onValueChange={setTargetPhase}>
            <SelectTrigger className="h-8 text-xs">
              <SelectValue placeholder="Target phase..." />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="Phase 1">Phase 1</SelectItem>
              <SelectItem value="Phase 2">Phase 2</SelectItem>
              <SelectItem value="Phase 3">Phase 3</SelectItem>
            </SelectContent>
          </Select>

          {/* Compatibility warning */}
          {warning && (
            <div className="flex items-start gap-2 rounded-md border border-amber-500/30 bg-amber-500/5 px-3 py-2">
              <AlertTriangle className="h-3.5 w-3.5 text-amber-400 shrink-0 mt-0.5" />
              <span className="text-xs text-amber-400">{warning}</span>
            </div>
          )}

          <DialogFooter>
            <Button
              size="sm"
              className="h-8 text-xs"
              disabled={!clientSlug || !targetPhase}
              onClick={() => onAssign(feature.id, clientSlug, targetPhase)}
            >
              Assign Feature
            </Button>
          </DialogFooter>
        </div>
      </DialogContent>
    </Dialog>
  );
}

// --- Cell detail popover for deployment matrix ------------------------------

function CellDetail({
  feature,
  client,
  status,
  onClose,
}: {
  feature: Feature;
  client: ClientTimeline;
  status: string;
  onClose: () => void;
}) {
  const labels: Record<string, string> = {
    live: "Live — actively used in production",
    "in-progress": "In Progress — being configured or piloted",
    planned: "Planned — scheduled for a future phase",
    "not-deployed": "Not Deployed — not applicable or not yet scoped",
  };

  return (
    <div className="absolute z-10 top-full mt-1 left-1/2 -translate-x-1/2 w-56 rounded-md border border-border bg-card shadow-lg p-3 space-y-2">
      <div className="flex items-center justify-between">
        <span className="text-xs font-semibold text-foreground">{feature.name}</span>
        <button onClick={onClose} className="text-muted-foreground hover:text-foreground">
          <X className="h-3 w-3" />
        </button>
      </div>
      <div className="text-[10px] text-muted-foreground">
        <strong>{client.name}</strong>: {labels[status] || status}
      </div>
      <div className="text-[10px] text-muted-foreground">
        Client phase: <span className="font-mono">{client.phase}</span>
      </div>
    </div>
  );
}

// --- Request queue item (from translations) ---------------------------------

interface RequestQueueItem {
  text: string;
  type: string;
  clientSlug: string;
  clientName: string;
  date: string;
  count: number; // cross-client demand count
  linkedFeature?: string; // feature ID if already linked
}

/**
 * Parse translations into request queue items.
 * Groups Feature-type items by text similarity, counts cross-client demand.
 */
function buildRequestQueue(translations: Translation[]): RequestQueueItem[] {
  const items: RequestQueueItem[] = [];

  for (const t of translations) {
    for (const item of t.items) {
      if (item.type === "Feature") {
        items.push({
          text: item.text,
          type: item.type,
          clientSlug: t.client,
          clientName: t.clientName,
          date: t.date,
          count: 1,
        });
      }
    }
  }

  // Sort by date descending
  items.sort((a, b) => b.date.localeCompare(a.date));
  return items;
}

// --- Feature Tracker Tab ----------------------------------------------------

function FeatureTracker({
  features,
  clients,
  translations,
  searchQuery,
  onRefresh,
  onNotify,
}: {
  features: Feature[];
  clients: ClientTimeline[];
  translations: Translation[];
  searchQuery: string;
  onRefresh: () => void;
  onNotify: (notification: Notification) => void;
}) {
  const { apiPost } = useAuth();

  // Assign dialog state
  const [assignFeature, setAssignFeature] = useState<Feature | null>(null);

  // Cell detail state (for deployment matrix click)
  const [cellDetail, setCellDetail] = useState<{
    featureId: string;
    clientSlug: string;
  } | null>(null);

  // Mark-ready loading state
  const [markingReady, setMarkingReady] = useState<string | null>(null);

  // Expanded feature rows (table view)
  const [expandedFeatureIds, setExpandedFeatureIds] = useState<Set<string>>(new Set());

  // Request queue
  const requestQueue = buildRequestQueue(translations);

  // Link-to-feature state
  const [linkingRequest, setLinkingRequest] = useState<number | null>(null);
  const [linkFeatureId, setLinkFeatureId] = useState("");

  // --- Search filtering ---
  const ftq = searchQuery.toLowerCase().trim();
  const filteredFeatures = ftq
    ? features.filter(f => f.name.toLowerCase().includes(ftq))
    : features;
  const filteredRequestQueue = ftq
    ? requestQueue.filter(r =>
        r.clientName.toLowerCase().includes(ftq) || r.text.toLowerCase().includes(ftq)
      )
    : requestQueue;

  // --- Handlers ---

  const handleAssign = useCallback(async (featureId: string, clientSlug: string, targetPhase: string) => {
    const result = await apiPost("/api/deployments/assign-feature", {
      featureId,
      clientSlug,
      targetPhase,
    });
    if (result) {
      const feature = features.find(f => f.id === featureId);
      const client = KNOWN_CLIENTS.find(c => c.slug === clientSlug);
      toast.success(`${feature?.name} assigned to ${client?.name} in ${targetPhase}`);
      setAssignFeature(null);
      onRefresh();
    } else {
      toast.error("Failed to assign feature");
    }
  }, [apiPost, features, onRefresh]);

  const handleMarkReady = useCallback(async (featureId: string) => {
    setMarkingReady(featureId);
    try {
      const result = await apiPost<{ success: boolean; message: string; notification: Notification }>(
        "/api/deployments/mark-ready",
        { featureId }
      );
      if (result?.success) {
        toast.success(result.message);
        onRefresh();
        // Fire cross-tab notification
        if (result.notification) {
          onNotify(result.notification);
        }
      } else {
        toast.error("Failed to mark feature as ready");
      }
    } finally {
      setMarkingReady(null);
    }
  }, [apiPost, onRefresh, onNotify]);

  const handleLinkToFeature = useCallback(async (requestIdx: number, featureId: string) => {
    // In a full implementation this would write back to the translation markdown.
    // For now, show success toast — the link action is the key UX.
    const feature = features.find(f => f.id === featureId);
    const request = requestQueue[requestIdx];
    if (feature && request) {
      toast.success(`Linked "${request.text.slice(0, 40)}..." to ${feature.name}`);
    }
    setLinkingRequest(null);
    setLinkFeatureId("");
  }, [features, requestQueue]);

  return (
    <div className="space-y-8">
      {/* Feature Cards */}
      <section>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-sm font-semibold text-foreground uppercase tracking-wider flex items-center gap-2">
            <Package className="h-4 w-4" />
            Features
          </h2>
          <TabGuide tabKey="tracker" />
        </div>
        <div className="rounded-md border border-border overflow-hidden">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b border-border bg-secondary/50">
                <th className="text-left py-2 px-3 font-mono text-muted-foreground uppercase tracking-wider">
                  Feature
                </th>
                <th className="text-left py-2 px-3 font-mono text-muted-foreground uppercase tracking-wider">
                  Status
                </th>
                <th className="text-left py-2 px-3 font-mono text-muted-foreground uppercase tracking-wider">
                  Deployed
                </th>
                <th className="text-left py-2 px-3 font-mono text-muted-foreground uppercase tracking-wider">
                  Disciplines
                </th>
                <th className="text-center py-2 px-3 font-mono text-muted-foreground uppercase tracking-wider w-10">
                </th>
              </tr>
            </thead>
            <tbody>
              {filteredFeatures.map((feature) => {
                const readinessGaps = FEATURE_READINESS[feature.id] || [];
                const isReady = readinessGaps.length === 0;
                const isMarkingThis = markingReady === feature.id;
                const isExpanded = expandedFeatureIds.has(feature.id);
                const toggleFeature = () => {
                  setExpandedFeatureIds(prev => {
                    const next = new Set(prev);
                    if (next.has(feature.id)) next.delete(feature.id);
                    else next.add(feature.id);
                    return next;
                  });
                };

                return (
                  <tr
                    key={feature.id}
                    className="border-b border-border last:border-b-0 group"
                  >
                    <td colSpan={5} className="p-0">
                      {/* Collapsed row */}
                      <div
                        className="flex items-center cursor-pointer hover:bg-secondary/30 transition-colors"
                        onClick={toggleFeature}
                      >
                        <div className="flex-1 py-2 px-3 text-foreground font-medium">
                          {feature.name}
                        </div>
                        <div className="py-2 px-3 w-24">
                          <FeatureStatusBadge status={feature.productStatus.toLowerCase()} />
                        </div>
                        <div className="py-2 px-3 w-20 font-mono text-muted-foreground">
                          {feature.liveCount}/{feature.totalClients}
                          {feature.inProgressCount > 0 && (
                            <span className="text-amber-400 ml-1">+{feature.inProgressCount}</span>
                          )}
                        </div>
                        <div className="py-2 px-3 flex-1">
                          <div className="flex flex-wrap gap-1">
                            {(FEATURE_DISCIPLINES[feature.id] || []).map(d => (
                              <span key={d} className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-secondary text-muted-foreground">
                                {d}
                              </span>
                            ))}
                          </div>
                        </div>
                        <div className="py-2 px-3 w-10 text-center">
                          <ChevronDown className={`h-3.5 w-3.5 text-muted-foreground transition-transform inline-block ${isExpanded ? "rotate-180" : ""}`} />
                        </div>
                      </div>

                      {/* Expanded content */}
                      {isExpanded && (
                        <div className="px-4 pb-4 pt-2 space-y-3 border-t border-border/50 bg-card">
                          {/* Readiness assessment */}
                          <div className="space-y-1.5">
                            <div className="text-[10px] font-mono uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
                              <Sparkles className="h-3 w-3" />
                              Readiness
                            </div>
                            {isReady ? (
                              <div className="flex items-center gap-1.5 text-xs text-emerald-400">
                                <Check className="h-3 w-3" />
                                Ready to pilot at next client
                              </div>
                            ) : (
                              <div className="space-y-1">
                                {readinessGaps.map((gap, i) => (
                                  <div key={i} className="flex items-start gap-1.5 text-[11px] text-muted-foreground">
                                    <span className="text-amber-400 mt-0.5 shrink-0">•</span>
                                    <span>{gap}</span>
                                  </div>
                                ))}
                              </div>
                            )}
                          </div>

                          {/* Per-client status */}
                          <div className="space-y-1.5">
                            <div className="text-[10px] font-mono uppercase tracking-wider text-muted-foreground">
                              Per-client status
                            </div>
                            <div className="flex flex-wrap gap-2">
                              {clients.map(c => {
                                const status = feature.clientStatuses[c.slug] || "not-deployed";
                                return (
                                  <div key={c.slug} className="flex items-center gap-1.5 text-[11px]">
                                    <span className="text-muted-foreground">{c.name}:</span>
                                    <FeatureStatusBadge status={status} />
                                  </div>
                                );
                              })}
                            </div>
                          </div>

                          {/* Action buttons */}
                          <div className="flex items-center gap-2 pt-2 border-t border-border/50">
                            <Button
                              size="sm"
                              className="h-7 text-xs gap-1"
                              onClick={(e) => { e.stopPropagation(); setAssignFeature(feature); }}
                            >
                              <Target className="h-3 w-3" />
                              Assign to Client
                            </Button>
                            {!isReady && feature.productStatus.toLowerCase() !== "planned" && (
                              <Button
                                size="sm"
                                className="h-7 text-xs gap-1"
                                disabled={isMarkingThis}
                                onClick={(e) => { e.stopPropagation(); handleMarkReady(feature.id); }}
                              >
                                {isMarkingThis ? (
                                  <>
                                    <Loader2 className="h-3 w-3 animate-spin" />
                                    Generating...
                                  </>
                                ) : (
                                  <>
                                    <Check className="h-3 w-3" />
                                    Mark Ready to Pilot
                                  </>
                                )}
                              </Button>
                            )}
                          </div>
                        </div>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* Deployment Matrix */}
      <section>
        <h2 className="text-sm font-semibold text-foreground mb-4 uppercase tracking-wider flex items-center gap-2">
          <Layers className="h-4 w-4" />
          Deployment Matrix
        </h2>
        <div className="rounded-md border border-border overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b border-border bg-secondary/50">
                <th className="text-left py-2 px-3 font-mono text-muted-foreground uppercase tracking-wider sticky left-0 bg-secondary/50">
                  Feature
                </th>
                {clients.map((c) => (
                  <th
                    key={c.slug}
                    className="text-center py-2 px-3 font-mono text-muted-foreground uppercase tracking-wider"
                  >
                    {c.name}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filteredFeatures.map((feature) => (
                <tr
                  key={feature.id}
                  className="border-b border-border last:border-b-0"
                >
                  <td className="py-2 px-3 text-foreground font-medium sticky left-0 bg-card">
                    {feature.name}
                  </td>
                  {clients.map((c) => {
                    const status = feature.clientStatuses[c.slug] || "not-deployed";
                    const isOpen = cellDetail?.featureId === feature.id && cellDetail?.clientSlug === c.slug;

                    return (
                      <td key={c.slug} className="py-2 px-3 text-center relative">
                        <button
                          className="cursor-pointer hover:ring-1 hover:ring-primary/50 rounded transition-all"
                          onClick={() =>
                            setCellDetail(isOpen ? null : { featureId: feature.id, clientSlug: c.slug })
                          }
                        >
                          <FeatureStatusBadge status={status} />
                        </button>
                        {isOpen && (
                          <CellDetail
                            feature={feature}
                            client={c}
                            status={status}
                            onClose={() => setCellDetail(null)}
                          />
                        )}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Request Queue — from input translations */}
      <section>
        <h2 className="text-sm font-semibold text-foreground mb-4 uppercase tracking-wider flex items-center gap-2">
          <MessageSquare className="h-4 w-4" />
          Feature Requests from Clients
        </h2>
        {filteredRequestQueue.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            No feature requests in translations yet.
          </p>
        ) : (
          <div className="rounded-md border border-border overflow-hidden">
            <table className="w-full text-xs">
              <thead>
                <tr className="border-b border-border bg-secondary/50">
                  <th className="text-left py-2 px-3 font-mono text-muted-foreground uppercase tracking-wider">
                    Client
                  </th>
                  <th className="text-left py-2 px-3 font-mono text-muted-foreground uppercase tracking-wider">
                    Request
                  </th>
                  <th className="text-left py-2 px-3 font-mono text-muted-foreground uppercase tracking-wider">
                    Date
                  </th>
                  <th className="text-left py-2 px-3 font-mono text-muted-foreground uppercase tracking-wider">
                    Action
                  </th>
                </tr>
              </thead>
              <tbody>
                {filteredRequestQueue.map((req, idx) => (
                  <tr key={idx} className="border-b border-border last:border-b-0">
                    <td className="py-2 px-3 text-foreground font-medium whitespace-nowrap">
                      {req.clientName}
                    </td>
                    <td className="py-2 px-3 text-muted-foreground max-w-md">
                      {req.text}
                    </td>
                    <td className="py-2 px-3 text-muted-foreground whitespace-nowrap font-mono">
                      {req.date}
                    </td>
                    <td className="py-2 px-3">
                      {linkingRequest === idx ? (
                        <div className="flex items-center gap-1.5">
                          <Select value={linkFeatureId} onValueChange={setLinkFeatureId}>
                            <SelectTrigger className="h-6 text-[10px] w-36">
                              <SelectValue placeholder="Feature..." />
                            </SelectTrigger>
                            <SelectContent>
                              {features.map(f => (
                                <SelectItem key={f.id} value={f.id}>{f.name}</SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          <Button
                            size="sm"
                            variant="outline"
                            className="h-6 text-[10px] px-2"
                            disabled={!linkFeatureId}
                            onClick={() => handleLinkToFeature(idx, linkFeatureId)}
                          >
                            Link
                          </Button>
                          <button
                            className="text-muted-foreground hover:text-foreground"
                            onClick={() => { setLinkingRequest(null); setLinkFeatureId(""); }}
                          >
                            <X className="h-3 w-3" />
                          </button>
                        </div>
                      ) : (
                        <Button
                          size="sm"
                          variant="ghost"
                          className="h-6 text-[10px] gap-1 px-2"
                          onClick={() => setLinkingRequest(idx)}
                        >
                          <Link2 className="h-3 w-3" />
                          Link to Feature
                        </Button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Assign Feature dialog */}
      <AssignFeatureDialog
        open={!!assignFeature}
        onOpenChange={(open) => { if (!open) setAssignFeature(null); }}
        feature={assignFeature}
        clients={clients}
        onAssign={handleAssign}
      />
    </div>
  );
}

// --- Main Page --------------------------------------------------------------

export default function Deployments() {
  const queryClient = useQueryClient();
  const { apiFetch, apiPost, apiDownload } = useAuth();
  const { data, loading } = useApiData<DeploymentsData>(
    "/api/deployments",
    FALLBACK_DEPLOYMENTS
  );

  const [activeTab, setActiveTab] = useState<"board" | "tracker">("board");
  const [searchQuery, setSearchQuery] = useState("");

  // Cross-tab notification banner (feature marked ready → shown on Deployment Board)
  const [notification, setNotification] = useState<Notification | null>(null);

  // Translations data for the request queue (fetched once, refreshed on demand)
  const [translations, setTranslations] = useState<Translation[]>([]);

  // Weekly brief generation
  const [briefStyle, setBriefStyle] = useState("A");
  const [briefGenerating, setBriefGenerating] = useState(false);

  const handleGenerateBrief = useCallback(async () => {
    setBriefGenerating(true);
    try {
      const result = await apiPost<{ id: string; pdfUrl: string }>("/api/assets/generate-brief", { style: briefStyle });
      if (result?.pdfUrl) {
        const styleLabels: Record<string, string> = { A: "Dashboard", B: "Narrative", C: "Action", D: "Full" };
        const filename = `weekly-brief-${styleLabels[briefStyle]?.toLowerCase() || briefStyle}-${new Date().toISOString().slice(0, 10)}.pdf`;
        await apiDownload(result.pdfUrl, filename);
        toast.success("Weekly Deployment Brief generated");
      } else {
        toast.error("Brief generation failed");
      }
    } catch {
      toast.error("Brief generation failed");
    } finally {
      setBriefGenerating(false);
    }
  }, [briefStyle, apiPost, apiDownload]);

  // Fetch translations when Feature Tracker tab is active
  useEffect(() => {
    if (activeTab === "tracker") {
      apiFetch<{ translations: Translation[] }>("/api/inputs/translations")
        .then(result => {
          if (result?.translations) setTranslations(result.translations);
        })
        .catch(() => { /* silent — request queue will show empty */ });
    }
  }, [activeTab, apiFetch]);

  const tabs = [
    { key: "board" as const, label: "Deployment Board" },
    { key: "tracker" as const, label: "Feature Tracker" },
  ];

  // Trigger data refresh after any write-back action
  const handleRefresh = useCallback(() => {
    queryClient.invalidateQueries({ queryKey: ["/api/deployments"] });
  }, [queryClient]);

  // Handle cross-tab notification from Feature Tracker → Deployment Board
  const handleNotify = useCallback((notif: Notification) => {
    setNotification(notif);
  }, []);

  // Dismiss notification
  const dismissNotification = useCallback(() => {
    setNotification(null);
  }, []);

  return (
    <Layout>
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Page header */}
        <div>
          <h1 className="text-2xl font-semibold text-foreground flex items-center gap-2">
            <Rocket className="h-6 w-6" />
            Deployments
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Prioritize, sequence, assign, unblock.
          </p>
        </div>

        {/* Tab bar — full-width, matching Inputs layer tab pattern */}
        <div className="flex w-full border-b border-border">
          {tabs.map(({ key, label }) => (
            <button
              key={key}
              onClick={() => setActiveTab(key)}
              className={`flex-1 text-center py-3 text-xs font-mono uppercase tracking-widest transition-colors border-b-2 -mb-px ${
                activeTab === key
                  ? "border-primary text-foreground font-medium"
                  : "border-transparent text-muted-foreground hover:text-foreground"
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {/* Toolbar — search + weekly brief button */}
        <div className="flex items-center gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground/60" />
            <input
              type="text"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              placeholder="Search deployments…"
              className="w-full rounded-md border border-border bg-secondary/30 pl-9 pr-3 py-2 text-xs font-mono text-foreground placeholder:text-muted-foreground/60 focus:outline-none focus:ring-1 focus:ring-primary/40 transition-colors"
            />
          </div>
          {activeTab === "board" && (
            <div className="flex items-center gap-2 shrink-0">
              <Select value={briefStyle} onValueChange={setBriefStyle}>
                <SelectTrigger className="h-9 w-[130px] text-xs">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="A">Dashboard</SelectItem>
                  <SelectItem value="B">Narrative</SelectItem>
                  <SelectItem value="C">Action</SelectItem>
                  <SelectItem value="D">Full</SelectItem>
                </SelectContent>
              </Select>
              <Button
                variant="outline"
                className="h-9 text-xs gap-2"
                onClick={handleGenerateBrief}
                disabled={briefGenerating}
              >
                {briefGenerating ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <FileDown className="h-4 w-4" />
                )}
                {briefGenerating ? "Generating…" : "Generate Weekly Brief"}
              </Button>
            </div>
          )}
        </div>

        {/* Cross-tab notification banner */}
        {notification && activeTab === "board" && (
          <div className="flex items-center justify-between rounded-md border border-emerald-500/30 bg-emerald-500/5 px-4 py-3 animate-in slide-in-from-top-2">
            <div className="flex items-center gap-3">
              <Sparkles className="h-4 w-4 text-emerald-400" />
              <span className="text-sm text-foreground">
                <strong>{notification.featureName}</strong> is now ready to pilot
              </span>
              <Button
                size="sm"
                variant="outline"
                className="h-7 text-xs gap-1 ml-2"
                onClick={() => {
                  setActiveTab("tracker");
                  dismissNotification();
                }}
              >
                <Target className="h-3 w-3" />
                Assign to a Client
              </Button>
            </div>
            <button onClick={dismissNotification} className="text-muted-foreground hover:text-foreground">
              <X className="h-4 w-4" />
            </button>
          </div>
        )}

        {/* Loading skeleton */}
        {loading && !data && (
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className="h-24 rounded-md bg-secondary animate-pulse"
              />
            ))}
          </div>
        )}

        {/* Tab content */}
        {data && activeTab === "board" && (
          <DeploymentBoard
            priorityQueue={data.priorityQueue}
            risks={data.risks}
            actionPlans={data.actionPlans || []}
            searchQuery={searchQuery}
            onRefresh={handleRefresh}
          />
        )}
        {data && activeTab === "tracker" && (
          <FeatureTracker
            features={data.features}
            clients={data.clients}
            translations={translations}
            searchQuery={searchQuery}
            onRefresh={handleRefresh}
            onNotify={handleNotify}
          />
        )}
      </div>
    </Layout>
  );
}
