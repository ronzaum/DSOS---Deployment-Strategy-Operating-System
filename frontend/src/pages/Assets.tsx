import { useState, useRef, useEffect } from "react";
import { Layout } from "@/components/Layout";
import { useApiData } from "@/hooks/useApiData";
import { useAuth } from "@/contexts/AuthContext";
import { Card, CardContent } from "@/components/ui/card";
import { FileText, Download, Eye, ChevronDown, X, Clock, Package } from "lucide-react";

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */

interface AssetSummary {
  slug: string;
  title: string;
  assetType: "feature_brief" | "client_presentation" | "product_demo";
  lastUpdated: string;
  hasOutputTypes: { sales: boolean; internal: boolean; deployment: boolean };
  overview: Record<string, unknown>;
}

interface AssetOutput {
  outputType: string;
  format: string;
  generatedAt: string;
  url: string;
}

interface AssetDetail extends AssetSummary {
  outputs?: AssetOutput[];
}

/* ------------------------------------------------------------------ */
/*  Constants                                                          */
/* ------------------------------------------------------------------ */

type TabKey = "feature_brief" | "client_presentation" | "product_demo";

const tabs: { key: TabKey; label: string }[] = [
  { key: "feature_brief", label: "Feature Briefs" },
  { key: "client_presentation", label: "Client Presentations" },
  { key: "product_demo", label: "Product Demos" },
];

const assetTypeBadge: Record<TabKey, { bg: string; text: string; label: string }> = {
  feature_brief: { bg: "bg-primary/15 text-primary border-primary/30", text: "Feature Brief", label: "Feature Brief" },
  client_presentation: { bg: "bg-warning/15 text-warning border-warning/30", text: "Client Presentation", label: "Presentation" },
  product_demo: { bg: "bg-success/15 text-success border-success/30", text: "Product Demo", label: "Demo" },
};

const outputTypeLabels: Record<string, string> = {
  sales: "Sales-Facing",
  internal: "Internal Spec",
  deployment: "Deployment Guide",
};

/* ------------------------------------------------------------------ */
/*  Generate Dropdown                                                  */
/* ------------------------------------------------------------------ */

function GenerateDropdown({ slug, onGenerate }: { slug: string; onGenerate: (slug: string, outputType: string) => void }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  return (
    <div ref={ref} className="relative">
      <button
        onClick={(e) => {
          e.stopPropagation();
          setOpen(!open);
        }}
        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md bg-primary text-primary-foreground hover:bg-primary/90 transition-colors"
      >
        Generate
        <ChevronDown className={`h-3 w-3 transition-transform ${open ? "rotate-180" : ""}`} />
      </button>
      {open && (
        <div className="absolute right-0 top-full mt-1 z-20 w-44 rounded-lg border border-border bg-card shadow-lg py-1">
          {(["sales", "internal", "deployment"] as const).map((type) => (
            <button
              key={type}
              onClick={(e) => {
                e.stopPropagation();
                onGenerate(slug, type);
                setOpen(false);
              }}
              className="w-full text-left px-3 py-2 text-sm text-foreground hover:bg-secondary transition-colors"
            >
              {outputTypeLabels[type]}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Asset Detail Panel                                                 */
/* ------------------------------------------------------------------ */

function AssetDetailPanel({
  slug,
  onClose,
  onGenerate,
}: {
  slug: string;
  onClose: () => void;
  onGenerate: (slug: string, outputType: string) => void;
}) {
  const { data: asset, loading } = useApiData<AssetDetail | null>(`/api/assets/${slug}`, null);
  const { apiDownload, apiFetch } = useAuth();

  const handleDownloadPdf = async (outputType: string) => {
    await apiDownload(`/api/assets/${slug}/generate?outputType=${outputType}&format=pdf`, `${slug}-${outputType}.pdf`);
  };

  const handleViewHtml = async (outputType: string) => {
    const result = await apiFetch<{ html: string }>(`/api/assets/${slug}/generate?outputType=${outputType}&format=html`);
    if (result?.html) {
      const blob = new Blob([result.html], { type: "text/html" });
      const url = URL.createObjectURL(blob);
      window.open(url, "_blank");
      setTimeout(() => URL.revokeObjectURL(url), 5000);
    }
  };

  if (loading) {
    return (
      <div className="animate-pulse space-y-4">
        <div className="h-6 bg-secondary rounded w-48" />
        <div className="h-4 bg-secondary rounded w-32" />
        <div className="h-40 bg-secondary rounded" />
      </div>
    );
  }

  if (!asset) {
    return (
      <div className="text-center py-10 text-muted-foreground">
        <p className="text-sm">Unable to load asset details.</p>
      </div>
    );
  }

  const badge = assetTypeBadge[asset.assetType];
  const overviewEntries = Object.entries(asset.overview || {});
  const outputs = asset.outputs || [];

  return (
    <div>
      {/* Header */}
      <div className="flex items-start justify-between gap-3 mb-4">
        <div className="min-w-0">
          <h2 className="text-lg font-semibold text-foreground truncate">{asset.title}</h2>
          <span className={`inline-block text-[10px] font-mono font-medium px-1.5 py-0.5 rounded border mt-1 ${badge.bg}`}>
            {badge.label}
          </span>
        </div>
        <button onClick={onClose} className="shrink-0 p-1 rounded hover:bg-secondary transition-colors text-muted-foreground hover:text-foreground">
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Last updated */}
      <p className="text-xs text-muted-foreground mb-4 flex items-center gap-1">
        <Clock className="h-3 w-3" />
        Last updated: {new Date(asset.lastUpdated).toLocaleDateString()}
      </p>

      {/* Overview */}
      {overviewEntries.length > 0 && (
        <div className="mb-6">
          <h3 className="text-xs uppercase tracking-wider text-muted-foreground mb-2">Overview</h3>
          <div className="rounded-lg border border-border bg-secondary/30 divide-y divide-border">
            {overviewEntries.map(([key, value]) => (
              <div key={key} className="flex justify-between gap-4 px-3 py-2">
                <span className="text-xs font-medium text-muted-foreground capitalize">{key.replace(/_/g, " ")}</span>
                <span className="text-xs text-foreground text-right">{String(value)}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Output types & actions */}
      <div className="mb-6">
        <h3 className="text-xs uppercase tracking-wider text-muted-foreground mb-2">Output Types</h3>
        <div className="space-y-2">
          {(["sales", "internal", "deployment"] as const).map((type) => {
            const available = asset.hasOutputTypes[type];
            return (
              <div key={type} className="flex items-center justify-between gap-2 rounded-lg border border-border px-3 py-2.5">
                <div className="flex items-center gap-2">
                  <FileText className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm font-medium text-foreground">{outputTypeLabels[type]}</span>
                  {available && (
                    <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-success/15 text-success">Available</span>
                  )}
                </div>
                <div className="flex items-center gap-1.5">
                  {available && (
                    <>
                      <button
                        onClick={() => handleDownloadPdf(type)}
                        className="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-medium rounded bg-secondary hover:bg-secondary/80 text-foreground transition-colors"
                      >
                        <Download className="h-3 w-3" />
                        PDF
                      </button>
                      <button
                        onClick={() => handleViewHtml(type)}
                        className="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-medium rounded bg-secondary hover:bg-secondary/80 text-foreground transition-colors"
                      >
                        <Eye className="h-3 w-3" />
                        HTML
                      </button>
                    </>
                  )}
                  <button
                    onClick={() => onGenerate(slug, type)}
                    className="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-medium rounded bg-primary text-primary-foreground hover:bg-primary/90 transition-colors"
                  >
                    Generate
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Output history */}
      {outputs.length > 0 && (
        <div>
          <h3 className="text-xs uppercase tracking-wider text-muted-foreground mb-2">Generation History</h3>
          <div className="rounded-lg border border-border divide-y divide-border">
            {outputs.map((output, i) => (
              <div key={i} className="flex items-center justify-between gap-2 px-3 py-2">
                <div className="min-w-0">
                  <span className="text-xs font-medium text-foreground">{outputTypeLabels[output.outputType] || output.outputType}</span>
                  <span className="text-[10px] text-muted-foreground ml-2 font-mono uppercase">{output.format}</span>
                </div>
                <span className="text-[10px] text-muted-foreground font-mono shrink-0">
                  {new Date(output.generatedAt).toLocaleDateString()}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Main Page                                                          */
/* ------------------------------------------------------------------ */

export default function Assets() {
  const { data: assets, loading } = useApiData<AssetSummary[]>("/api/assets", []);
  const { apiPost } = useAuth();
  const [activeTab, setActiveTab] = useState<TabKey>("feature_brief");
  const [selectedSlug, setSelectedSlug] = useState<string | null>(null);
  const [generating, setGenerating] = useState<string | null>(null);

  const filtered = assets.filter((a) => a.assetType === activeTab);

  const handleGenerate = async (slug: string, outputType: string) => {
    setGenerating(`${slug}-${outputType}`);
    await apiPost(`/api/assets/${slug}/generate?outputType=${outputType}&format=pdf`);
    setGenerating(null);
  };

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
              <div key={i} className="h-48 bg-secondary rounded-lg" />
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
          {assets.length} deliverable{assets.length !== 1 ? "s" : ""} across all asset types
        </p>
      </div>

      {/* Tabs */}
      <div className="relative mb-6">
        <div className="flex gap-1 border-b border-border overflow-x-auto">
          {tabs.map((tab) => {
            const count = assets.filter((a) => a.assetType === tab.key).length;
            return (
              <button
                key={tab.key}
                onClick={() => {
                  setActiveTab(tab.key);
                  setSelectedSlug(null);
                }}
                className={`px-2.5 sm:px-4 py-2.5 text-sm font-medium whitespace-nowrap transition-colors border-b-2 -mb-px ${
                  activeTab === tab.key
                    ? "border-primary text-foreground"
                    : "border-transparent text-muted-foreground hover:text-foreground"
                }`}
              >
                {tab.label}
                <span className="ml-1.5 text-[10px] font-mono text-muted-foreground">({count})</span>
              </button>
            );
          })}
        </div>
        <div className="absolute right-0 top-0 bottom-0 w-6 bg-gradient-to-l from-background to-transparent pointer-events-none sm:hidden" />
      </div>

      {/* Content: cards + optional detail panel */}
      <div className={`flex gap-4 lg:gap-6 ${selectedSlug ? "flex-col lg:flex-row" : ""}`}>
        {/* Card grid */}
        <div className={selectedSlug ? "w-full lg:w-[45%] shrink-0" : "w-full"}>
          {filtered.length === 0 ? (
            <div className="text-center py-20 text-muted-foreground">
              <Package className="h-10 w-10 mx-auto mb-3 opacity-40" />
              <p className="text-lg font-medium">No assets in this category</p>
              <p className="text-sm mt-1">Assets will appear here once generated.</p>
            </div>
          ) : (
            <div className={`grid gap-4 ${
              selectedSlug
                ? "grid-cols-1"
                : "grid-cols-1 md:grid-cols-2 xl:grid-cols-3"
            }`}>
              {filtered.map((asset) => {
                const badge = assetTypeBadge[asset.assetType];
                const isSelected = selectedSlug === asset.slug;
                const overviewEntries = Object.entries(asset.overview || {}).slice(0, 3);

                return (
                  <Card
                    key={asset.slug}
                    onClick={() => setSelectedSlug(isSelected ? null : asset.slug)}
                    className={`cursor-pointer transition-colors ${
                      isSelected
                        ? "border-primary/60 ring-1 ring-primary/20"
                        : "hover:border-primary/40"
                    }`}
                  >
                    <CardContent className="p-5">
                      {/* Title row */}
                      <div className="flex items-start justify-between gap-2 mb-3">
                        <div className="min-w-0">
                          <h3 className="text-base font-semibold text-foreground truncate">{asset.title}</h3>
                          <span className={`inline-block text-[10px] font-mono font-medium px-1.5 py-0.5 rounded border mt-1 ${badge.bg}`}>
                            {badge.label}
                          </span>
                        </div>
                        <GenerateDropdown slug={asset.slug} onGenerate={handleGenerate} />
                      </div>

                      {/* Overview preview */}
                      {overviewEntries.length > 0 && (
                        <div className="space-y-1 mb-3">
                          {overviewEntries.map(([key, value]) => (
                            <div key={key} className="flex justify-between gap-2">
                              <span className="text-[10px] text-muted-foreground capitalize truncate">{key.replace(/_/g, " ")}</span>
                              <span className="text-[10px] text-foreground text-right truncate max-w-[50%]">{String(value)}</span>
                            </div>
                          ))}
                        </div>
                      )}

                      {/* Footer: last updated + output type indicators */}
                      <div className="flex items-center justify-between pt-3 border-t border-border">
                        <span className="text-[10px] text-muted-foreground font-mono">
                          {new Date(asset.lastUpdated).toLocaleDateString()}
                        </span>
                        <div className="flex items-center gap-1">
                          {(["sales", "internal", "deployment"] as const).map((type) => (
                            <span
                              key={type}
                              className={`h-2 w-2 rounded-full ${
                                asset.hasOutputTypes[type] ? "bg-success" : "bg-secondary"
                              }`}
                              title={`${outputTypeLabels[type]}: ${asset.hasOutputTypes[type] ? "Available" : "Not generated"}`}
                            />
                          ))}
                        </div>
                      </div>

                      {/* Generating indicator */}
                      {generating && generating.startsWith(asset.slug) && (
                        <div className="mt-2 text-[10px] text-primary font-mono animate-pulse">Generating...</div>
                      )}
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          )}
        </div>

        {/* Detail panel */}
        {selectedSlug && (
          <div className="w-full lg:w-[55%] lg:sticky lg:top-4 lg:self-start">
            <div className="rounded-xl border border-border bg-card p-5">
              <AssetDetailPanel
                slug={selectedSlug}
                onClose={() => setSelectedSlug(null)}
                onGenerate={handleGenerate}
              />
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
}
