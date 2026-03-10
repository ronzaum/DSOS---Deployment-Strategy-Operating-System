import { useState, useRef, useEffect } from "react";
import { Radio, X } from "lucide-react";
import { useApiData } from "@/hooks/useApiData";
import { FALLBACK_OVERVIEW } from "@/data/fallbacks";

/** Map signal icon names from API to emoji for display */
const signalIcons: Record<string, string> = {
  activity: "📊",
  alert: "⚠️",
  email: "📧",
  check: "✅",
  issue: "🔴",
  renewal: "🔄",
  expansion: "📈",
  commercial: "💰",
  call: "📞",
  milestone: "🏁",
  chart: "📉",
  plan: "📋",
  search: "🔍",
  feature: "⚙️",
  inbox: "📥",
  plus: "➕",
};

type Signal = { time: string; icon: string; text: string; client?: string };

/**
 * Signal Feed button + dropdown popup.
 * Designed to sit inline in the header bar next to other action buttons.
 */
export function SignalFeed() {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const { data } = useApiData<typeof FALLBACK_OVERVIEW>("/api/overview", FALLBACK_OVERVIEW);
  const signals: Signal[] = data.signalFeed || [];

  // Close on outside click
  useEffect(() => {
    if (!open) return;
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [open]);

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen(!open)}
        aria-label="Signal Feed"
        className="relative p-2 rounded-md text-muted-foreground hover:text-foreground hover:bg-accent transition-colors"
      >
        <Radio size={18} />
        {signals.length > 0 && (
          <span className="absolute top-0.5 right-0.5 h-3.5 w-3.5 rounded-full bg-destructive text-[8px] font-mono font-bold text-white flex items-center justify-center">
            {signals.length > 9 ? "9+" : signals.length}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute top-full right-0 mt-2 w-80 max-h-96 rounded-lg border border-border bg-popover shadow-xl overflow-hidden z-50">
          <div className="px-4 py-3 border-b border-border flex items-center justify-between">
            <h3 className="text-xs font-semibold text-foreground">Signal Feed</h3>
            <button onClick={() => setOpen(false)} className="text-muted-foreground hover:text-foreground transition-colors">
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
          <div className="divide-y divide-border overflow-y-auto max-h-80">
            {signals.length === 0 && (
              <div className="px-4 py-6 text-center text-[11px] text-muted-foreground">No signals yet</div>
            )}
            {signals.slice(0, 20).map((s, i) => (
              <div key={`${s.time}-${s.text}-${i}`} className="px-4 py-2.5 flex gap-2.5">
                <span className="text-sm shrink-0 mt-0.5">{signalIcons[s.icon] || "📋"}</span>
                <div className="min-w-0">
                  <p className="text-[11px] text-foreground leading-snug">{s.text}</p>
                  <span className="text-[9px] font-mono text-muted-foreground mt-0.5 block">{s.time}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
