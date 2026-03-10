import { useState, useEffect, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import * as Icons from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { Search, ExternalLink } from "lucide-react";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import {
  Accordion,
  AccordionItem,
  AccordionTrigger,
  AccordionContent,
} from "@/components/ui/accordion";
import { useApiData } from "@/hooks/useApiData";
import { FALLBACK_KNOWLEDGE } from "@/data/fallbacks";

interface KnowledgePanelProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

interface KnowledgeSection {
  id: string;
  title: string;
  icon: string;
  description: string;
  data: Record<string, unknown>;
}

/** Resolve a Lucide icon name string to the actual component */
function resolveIcon(name: string): LucideIcon {
  const icon = (Icons as Record<string, LucideIcon>)[name];
  return icon || Icons.HelpCircle;
}

interface PanelItem {
  id: string;
  name: string;
  detail?: string;
  /** Optional process flow steps for QA/QC workflow items */
  flowSteps?: { label: string }[];
}

/** Extract first sentence from a string (up to first period or ~120 chars) */
function firstSentence(text: string, maxLen = 120): string {
  if (!text) return "";
  const dotIdx = text.indexOf(".");
  if (dotIdx > 0 && dotIdx < maxLen) return text.slice(0, dotIdx + 1);
  return text.length > maxLen ? text.slice(0, maxLen) + "…" : text;
}

/** Extract displayable item names from section data for the compact list */
function getItems(section: KnowledgeSection): PanelItem[] {
  const { id: sectionId, data } = section;
  if (!data) return [];

  // Structured Product — capabilities array nested in data object
  if (sectionId === "structured-product" && data.capabilities && Array.isArray(data.capabilities)) {
    return data.capabilities.map((c: Record<string, unknown>, i: number) => ({
      id: String(c.slug || `cap-${i}`),
      name: String(c.name),
      detail: (c.features as string[])?.[0] || "",
    }));
  }

  // AEC Domain — concise type name preview instead of "n types"
  if (sectionId === "aec-domain" && data.categories && Array.isArray(data.categories)) {
    return data.categories.map((cat: Record<string, unknown>, i: number) => {
      const types = (cat.types as Record<string, unknown>[]) || [];
      const typeNames = types.slice(0, 3).map((t: Record<string, unknown>) => String(t.name)).join(", ");
      const suffix = types.length > 3 ? "…" : "";
      return {
        id: toSlug(String(cat.name)) || `cat-${i}`,
        name: String(cat.name),
        detail: typeNames ? typeNames + suffix : "",
      };
    });
  }

  // Deployment Questions — first question as preview instead of "n questions"
  if (sectionId === "deployment-questions" && Array.isArray(data)) {
    return data.map((item: Record<string, unknown>, i: number) => {
      const preview = (item.questions as string[])?.[0] || "";
      return {
        id: String(item.id || `item-${i}`),
        name: String(item.name || item.category || `Group ${i + 1}`),
        detail: preview.length > 80 ? preview.slice(0, 80) + "…" : preview,
      };
    });
  }

  // QA/QC Workflows — value sentence + process flow steps
  if (sectionId === "qaqc-workflows" && Array.isArray(data)) {
    return data.map((item: Record<string, unknown>, i: number) => ({
      id: String(item.slug || `item-${i}`),
      name: String(item.name || `Workflow ${i + 1}`),
      detail: firstSentence(String(item.description || "")),
      flowSteps: ((item.processFlow as Record<string, unknown>[]) || []).map((s: Record<string, unknown>) => ({ label: String(s.label) })),
    }));
  }

  // Building codes — use governs as primary detail (concise sentence)
  if (sectionId === "building-codes" && Array.isArray(data)) {
    return data.map((item: Record<string, unknown>, i: number) => ({
      id: String(item.slug || `item-${i}`),
      name: String(item.name || `Item ${i + 1}`),
      detail: String(item.governs || item.subtitle || item.fullName || ""),
    }));
  }

  // Generic array sections (stakeholder personas, etc.)
  if (Array.isArray(data)) {
    return data.map((item: Record<string, unknown>, i: number) => ({
      id: String(item.id || item.slug || `item-${i}`),
      name: String(item.name || item.heading || item.title || item.role || item.category || `Item ${i + 1}`),
      detail: String(item.oneLiner || item.fullName || item.description || item.governs || item.subtitle || item.intro || item.focus || ""),
    }));
  }

  return [];
}

/** Helper to generate a slug from text */
function toSlug(text: string): string {
  return text.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}

/** Check if a section or its items match a search query */
function filterItems(items: PanelItem[], query: string): PanelItem[] {
  if (!query) return items;
  const q = query.toLowerCase();
  return items.filter(
    (item) =>
      item.name.toLowerCase().includes(q) ||
      (item.detail && item.detail.toLowerCase().includes(q))
  );
}

export function KnowledgePanel({ open, onOpenChange }: KnowledgePanelProps) {
  const navigate = useNavigate();
  const { data } = useApiData<{ sections: KnowledgeSection[] }>("/api/knowledge", FALLBACK_KNOWLEDGE);

  const [searchInput, setSearchInput] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");
  const [selectedItem, setSelectedItem] = useState<string | null>(null);

  // Debounce search by 300ms
  useEffect(() => {
    const timer = setTimeout(() => setDebouncedQuery(searchInput), 300);
    return () => clearTimeout(timer);
  }, [searchInput]);

  // Reset state when panel closes
  useEffect(() => {
    if (!open) {
      setSearchInput("");
      setDebouncedQuery("");
      setSelectedItem(null);
    }
  }, [open]);

  // Pre-compute filtered items per section
  const filteredSections = useMemo(() => {
    const sections = data?.sections || [];
    return sections.map((section: Record<string, unknown>) => ({
      section,
      items: filterItems(getItems(section as { id: string; title: string; icon: string; description: string; data: Record<string, unknown> }), debouncedQuery),
    }));
  }, [data?.sections, debouncedQuery]);

  const handleOpenFullPage = () => {
    onOpenChange(false);
    navigate("/knowledge");
  };

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right" className="w-full sm:w-[400px] sm:max-w-[400px] flex flex-col p-0">
        {/* Header */}
        <SheetHeader className="px-6 pt-6 pb-4 border-b border-border shrink-0">
          <div className="flex items-center justify-between pr-6">
            <SheetTitle className="text-base">AEC Knowledge Base</SheetTitle>
            <button
              onClick={handleOpenFullPage}
              className="text-xs text-muted-foreground hover:text-foreground flex items-center gap-1 transition-colors"
            >
              Open full page
              <ExternalLink size={12} />
            </button>
          </div>

          {/* Search */}
          <div className="relative mt-3">
            <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
            <input
              type="text"
              placeholder="Search..."
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              className="w-full rounded-md border border-border bg-background pl-8 pr-3 py-1.5 text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary/40 focus:border-primary/40 transition-colors"
            />
          </div>
        </SheetHeader>

        {/* Accordion sections */}
        <div className="flex-1 overflow-y-auto px-4 py-2">
          <Accordion type="single" collapsible className="w-full">
            {filteredSections.map(({ section, items }) => {
              const Icon = resolveIcon(section.icon);
              const hasResults = !debouncedQuery || items.length > 0;

              return (
                <AccordionItem
                  key={section.id}
                  value={section.id}
                  className={`border-b border-border/50 ${!hasResults ? "opacity-30" : ""}`}
                >
                  <AccordionTrigger className="py-3 text-xs hover:no-underline gap-2">
                    <div className="flex items-center gap-2 text-left">
                      <Icon size={14} className="shrink-0 text-muted-foreground" />
                      <span className="font-medium text-foreground">{section.title}</span>
                      <span className="text-muted-foreground font-normal">({items.length})</span>
                    </div>
                  </AccordionTrigger>
                  <AccordionContent className="pb-2 pt-0">
                    <ul className="space-y-0.5">
                      {items.map((item) => {
                        const isSelected = selectedItem === `${section.id}:${item.id}`;
                        return (
                          <li key={item.id}>
                            <button
                              onClick={() =>
                                setSelectedItem(
                                  isSelected ? null : `${section.id}:${item.id}`
                                )
                              }
                              className={`w-full text-left px-2 py-1.5 rounded text-xs transition-colors ${
                                isSelected
                                  ? "bg-primary/10 text-foreground"
                                  : "text-muted-foreground hover:text-foreground hover:bg-accent/50"
                              }`}
                            >
                              {item.name}
                            </button>
                            {/* Inline detail when selected */}
                            {isSelected && (item.detail || item.flowSteps) && (
                              <div className="px-2 py-2 ml-2 mb-1 border-l-2 border-primary/20 text-xs text-muted-foreground leading-relaxed">
                                {item.detail && <p>{item.detail}</p>}
                                {/* QA/QC workflow: vertical dot-line flow */}
                                {item.flowSteps && item.flowSteps.length > 0 && (
                                  <div className="mt-1.5 flex flex-col gap-0">
                                    {item.flowSteps.map((step, idx) => (
                                      <div key={idx} className="flex items-start gap-1.5">
                                        <div className="flex flex-col items-center shrink-0">
                                          <span className="w-1.5 h-1.5 rounded-full bg-primary/40 mt-1" />
                                          {idx < item.flowSteps!.length - 1 && (
                                            <span className="w-px h-3 bg-primary/20" />
                                          )}
                                        </div>
                                        <span className="text-[11px]">{step.label}</span>
                                      </div>
                                    ))}
                                  </div>
                                )}
                              </div>
                            )}
                          </li>
                        );
                      })}
                      {items.length === 0 && (
                        <li className="px-2 py-1.5 text-xs text-muted-foreground italic">
                          No matching items
                        </li>
                      )}
                    </ul>
                  </AccordionContent>
                </AccordionItem>
              );
            })}
          </Accordion>
        </div>
      </SheetContent>
    </Sheet>
  );
}
