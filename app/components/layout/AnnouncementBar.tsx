import { useSection } from "../../lib/content";

export function AnnouncementBar() {
  const bar = useSection("announcement");
  if (!bar.active || !bar.text) return null;
  return (
    <section aria-label="Announcement" className="flex items-center justify-center gap-1.5 bg-frost px-4 py-[7px] text-center text-xs leading-snug font-medium min-[1024px]:gap-2 min-[1024px]:py-3 min-[1024px]:text-base tracking-[0.02em] text-ink">
      <span>{bar.text}</span>
      {bar.linkLabel && bar.linkHref && (
        <a href={bar.linkHref} className="whitespace-nowrap font-semibold text-ink underline underline-offset-[3px]">
          {bar.linkLabel}
        </a>
      )}
    </section>
  );
}
