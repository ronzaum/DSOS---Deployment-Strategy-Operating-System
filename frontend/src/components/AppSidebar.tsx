import { useState } from "react";
import { NavLink } from "react-router-dom";
import { LayoutDashboard, Users, BookOpen, Brain, Menu, X, FileBox, FolderInput, Rocket, Bug, Send, Loader2 } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { useTheme } from "@/contexts/ThemeContext";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { toast } from "sonner";

const navSections = [
  {
    items: [
      { title: "Overview", path: "/", icon: LayoutDashboard },
    ],
  },
  {
    label: "Workflow",
    items: [
      { title: "Inputs", path: "/inputs", icon: FolderInput },
      { title: "Deployments", path: "/deployments", icon: Rocket },
      { title: "Assets", path: "/assets", icon: FileBox },
    ],
  },
  {
    label: "Reference",
    items: [
      { title: "Clients", path: "/clients", icon: Users },
      { title: "Playbook", path: "/playbook", icon: BookOpen },
      { title: "Knowledge", path: "/knowledge", icon: Brain },
    ],
  },
];

/** Sidebar content shared between desktop aside and mobile overlay */
function SidebarContent({ connected, theme, onNavClick, onFeedbackOpen }: { connected: boolean; theme: string; onNavClick?: () => void; onFeedbackOpen: () => void }) {
  const logoSrc = theme === "dark" ? "/brand-logo-icon-dark.png" : "/brand-logo-structured.png";

  return (
    <>
      {/* Logo */}
      <div className="flex flex-col px-4 py-5 border-b border-border">
        {/* Collapsed: icon only (md–lg desktop) */}
        <div className="hidden md:flex lg:hidden justify-center">
          <img src={logoSrc} alt="Structured" className="h-8 w-8 rounded" />
        </div>
        {/* Expanded: icon + wordmark (mobile overlay + lg desktop) */}
        <div className="flex md:hidden lg:flex items-center gap-2.5">
          <img src={logoSrc} alt="Structured" className="h-7 w-7 rounded shrink-0" />
          <div className="flex flex-col leading-tight">
            <span className="text-sm font-semibold text-foreground tracking-wider">STRUCTURED</span>
            <span className="text-[10px] font-mono text-muted-foreground tracking-tight">DS-OS</span>
          </div>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 flex flex-col gap-1 px-2 py-4">
        {navSections.map((section, si) => (
          <div key={si} className={si > 0 ? "mt-3" : ""}>
            {section.label && (
              <span className="px-3 mb-1 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground/60 hidden lg:block md:hidden inline">
                {section.label}
              </span>
            )}
            {si > 0 && (
              <div className="h-px bg-border/50 mx-3 mb-2 hidden md:block lg:hidden" />
            )}
            {section.items.map((item) => (
              <NavLink
                key={item.path}
                to={item.path}
                end={item.path === "/"}
                onClick={onNavClick}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors ${
                    isActive
                      ? "border-l-2 border-primary text-foreground bg-secondary"
                      : "text-muted-foreground hover:text-foreground hover:bg-secondary border-l-2 border-transparent"
                  }`
                }
              >
                <item.icon className="h-4 w-4 shrink-0" />
                <span className="inline lg:inline md:hidden">{item.title}</span>
              </NavLink>
            ))}
          </div>
        ))}
      </nav>

      {/* Connection indicator + User + Feedback */}
      <div className="border-t border-border px-3 py-4 space-y-3">
        <div className="flex items-center gap-2 px-1">
          <span className={`inline-block h-2 w-2 rounded-full ${connected ? "bg-success" : "bg-muted-foreground"}`} />
          <span className="text-[10px] font-mono text-muted-foreground inline lg:inline md:hidden">
            {connected ? "Live" : "Offline"}
          </span>
        </div>
        <div className="flex items-center gap-3">
          <div className="h-8 w-8 rounded-full bg-secondary flex items-center justify-center text-xs font-mono text-muted-foreground shrink-0">
            RZ
          </div>
          <div className="block lg:block md:hidden min-w-0 flex-1">
            <p className="text-sm font-medium text-foreground truncate">Ron Zaum</p>
          </div>
          <button
            onClick={onFeedbackOpen}
            className="h-7 w-7 rounded-md flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-secondary transition-colors shrink-0"
            title="Send feedback"
          >
            <Bug className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </>
  );
}

export function AppSidebar() {
  const { connected, apiPost } = useAuth();
  const { theme } = useTheme();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [feedbackOpen, setFeedbackOpen] = useState(false);
  const [feedbackText, setFeedbackText] = useState("");
  const [feedbackSending, setFeedbackSending] = useState(false);

  async function handleFeedbackSubmit() {
    if (!feedbackText.trim()) return;
    setFeedbackSending(true);
    try {
      await apiPost("/api/feedback", { message: feedbackText.trim() });
      toast.success("Feedback sent");
      setFeedbackText("");
      setFeedbackOpen(false);
    } catch {
      toast.error("Failed to send feedback");
    } finally {
      setFeedbackSending(false);
    }
  }

  return (
    <>
      {/* Mobile hamburger button — visible below md */}
      <button
        onClick={() => setMobileOpen(true)}
        className="fixed top-4 left-4 z-50 p-2 rounded-md bg-card border border-border text-foreground md:hidden"
        aria-label="Open menu"
      >
        <Menu className="h-5 w-5" />
      </button>

      {/* Mobile overlay sidebar */}
      {mobileOpen && (
        <>
          {/* Backdrop */}
          <div
            className="fixed inset-0 z-50 bg-black/50 md:hidden"
            onClick={() => setMobileOpen(false)}
          />
          {/* Sidebar panel */}
          <aside className="fixed left-0 top-0 z-50 flex h-screen w-56 flex-col bg-sidebar border-r border-border md:hidden animate-in slide-in-from-left">
            {/* Close button */}
            <button
              onClick={() => setMobileOpen(false)}
              className="absolute top-4 right-3 p-1 text-muted-foreground hover:text-foreground"
              aria-label="Close menu"
            >
              <X className="h-5 w-5" />
            </button>
            <SidebarContent connected={connected} theme={theme} onNavClick={() => setMobileOpen(false)} onFeedbackOpen={() => setFeedbackOpen(true)} />
          </aside>
        </>
      )}

      {/* Desktop sidebar — hidden below md */}
      <aside className="hidden md:flex fixed left-0 top-0 z-40 h-screen w-56 flex-col border-r border-border bg-sidebar lg:w-56 md:w-14">
        <SidebarContent connected={connected} theme={theme} onFeedbackOpen={() => setFeedbackOpen(true)} />
      </aside>

      {/* Feedback dialog */}
      <Dialog open={feedbackOpen} onOpenChange={setFeedbackOpen}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle className="text-sm font-semibold flex items-center gap-2">
              <Bug className="h-4 w-4" />
              Send Feedback
            </DialogTitle>
          </DialogHeader>
          <textarea
            value={feedbackText}
            onChange={(e) => setFeedbackText(e.target.value)}
            placeholder="Bug report, feature request, or improvement..."
            className="w-full h-24 rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary resize-none"
            autoFocus
            onKeyDown={(e) => {
              if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) handleFeedbackSubmit();
            }}
          />
          <div className="flex justify-between items-center">
            <span className="text-[10px] text-muted-foreground">⌘+Enter to send</span>
            <button
              onClick={handleFeedbackSubmit}
              disabled={feedbackSending || !feedbackText.trim()}
              className="inline-flex items-center gap-1.5 rounded-md bg-primary px-3 py-1.5 text-xs font-medium text-primary-foreground hover:bg-primary/90 disabled:opacity-50 disabled:pointer-events-none transition-colors"
            >
              {feedbackSending ? <Loader2 className="h-3 w-3 animate-spin" /> : <Send className="h-3 w-3" />}
              Send
            </button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
