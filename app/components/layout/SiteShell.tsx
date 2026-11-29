import { useEffect, useState, type ReactNode } from "react";
import { PREVIEW_KEY, usePreviewing } from "../../lib/content";
import { AnnouncementBar } from "./AnnouncementBar";
import { CartPanel } from "./CartPanel";
import { SiteFooter } from "./SiteFooter";
import { SiteHeader } from "./SiteHeader";
import { WhatsAppFab } from "./WhatsAppFab";

// Scroll position as a 0–1 share of the page. Drives the thin line along the top of solid-header pages.
function useScrollProgress(enabled: boolean) {
  const [progress, setProgress] = useState(0);
  useEffect(() => {
    if (!enabled) return;
    const onScroll = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      setProgress(max > 0 ? Math.min(1, window.scrollY / max) : 0);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [enabled]);
  return progress;
}

type SiteShellProps = {
  children: ReactNode;
  // "hero" overlays the header on a full-bleed hero. "solid" keeps the header in flow on every scroll position.
  variant?: "hero" | "solid";
  active?: string;
};

export function SiteShell({ children, variant = "hero", active }: SiteShellProps) {
  const progress = useScrollProgress(variant === "solid");
  const previewing = usePreviewing();

  return (
    <div className="min-h-screen overflow-x-clip bg-[linear-gradient(180deg,#ffffff_0%,#f1f6fc_22%,#e3edf8_60%,#d3e2f2_100%)] text-ink">
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-[70] opacity-[0.06] mix-blend-multiply"
        style={{ backgroundImage: "url(/assets/grain.svg)" }}
      />
      {variant === "solid" && (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed top-0 left-0 z-[60] h-0.5 w-full origin-left bg-ink"
          style={{ transform: `scaleX(${progress})` }}
        />
      )}
      <AnnouncementBar />
      <SiteHeader variant={variant} active={active} />
      <main>
        {children}
        <WhatsAppFab />
      </main>
      <SiteFooter />
      <CartPanel />
      {previewing && (
        <div className="fixed bottom-5 left-5 z-[90] flex items-center gap-3 rounded-full bg-[#8a5300] py-2 pr-2 pl-4 text-[13px] font-semibold text-white shadow-lg">
          Previewing unpublished drafts
          <button
            type="button"
            onClick={() => {
              try {
                sessionStorage.removeItem(PREVIEW_KEY);
              } catch {
                // Storage blocked: preview was never on.
              }
              window.location.reload();
            }}
            className="cursor-pointer rounded-full border-0 bg-white px-3 py-1 text-[12px] font-semibold text-[#8a5300]"
          >
            Exit preview
          </button>
        </div>
      )}
    </div>
  );
}
