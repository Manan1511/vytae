import { useEffect, useRef, type RefObject } from "react";
import { Link } from "react-router";
import { Reveal } from "../../lib/motion";
import { drawOrb, ORB, type Palette } from "../../lib/orb";
import { useSection } from "../../lib/content";
import { Eyebrow } from "../ui/Eyebrow";

const ORB_SEQUENCE: Palette[] = [ORB.lilac, ORB.teal, ORB.coral, ORB.dusk, ORB.rose];
const ORB_PHASE = 9;

// Animated orb: cycles palettes, rotates, and pauses off-screen. Reduced motion draws one static frame.
function useOrbCanvas(canvasRef: RefObject<HTMLCanvasElement | null>, sequence: Palette[], phase: number) {
  useEffect(() => {
    const cv = canvasRef.current;
    if (!cv) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      drawOrb(cv, sequence, 0);
      return;
    }
    let visible = true;
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
    });
    io.observe(cv);
    const t0 = performance.now();
    let raf = 0;
    const loop = (now: number) => {
      if (visible) drawOrb(cv, sequence, (now - t0) / 1000 + phase);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
    };
  }, [canvasRef, sequence, phase]);
}

function StandardItem({
  n,
  title,
  body,
  linkLabel,
  side,
  className,
}: {
  n: string;
  title: string;
  body: string;
  linkLabel?: string;
  side: "left" | "right";
  className?: string;
}) {
  const alignment =
    side === "left"
      ? "items-end text-right max-[759px]:items-start max-[759px]:text-left"
      : "items-start text-left";
  return (
    <Reveal className={`flex flex-col gap-3.5 ${alignment} ${className ?? ""}`}>
      <span className="flex h-11 w-11 items-center justify-center rounded-full bg-frost text-sm font-semibold tabular-nums">
        {n}
      </span>
      <span className="max-w-[320px] text-[clamp(24px,2.2vw,30px)] leading-[1.1] font-medium tracking-[-0.02em] text-balance">
        {title}
      </span>
      <span className="max-w-[340px] text-base leading-[1.6] text-pretty text-ink-soft">{body}</span>
      {linkLabel && (
        <Link to="/batch" className="border-b border-ink pb-0.5 text-[13px] font-semibold">
          {linkLabel}
        </Link>
      )}
    </Reveal>
  );
}

export function Standard() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  useOrbCanvas(canvasRef, ORB_SEQUENCE, ORB_PHASE);
  const content = useSection("home-standard");
  const items = content.items.map((item, i) => ({ ...item, n: String(i + 1).padStart(2, "0") }));
  const left = items.slice(0, 2);
  const right = items.slice(2);

  return (
    <section
      data-screen-label="Standard"
      className="mx-auto max-w-[1320px] px-10 pt-[clamp(56px,6vw,88px)] pb-[clamp(80px,10vw,128px)] min-[1024px]:pt-[clamp(20px,3vh,56px)]"
    >
      <div className="mb-[clamp(40px,5vw,64px)] flex flex-col items-center gap-[18px] min-[1024px]:mb-[clamp(12px,2.5vh,40px)] min-[1024px]:gap-2 text-center">
        <Eyebrow centered>{content.eyebrow}</Eyebrow>
        <Reveal
          as="h2"
          className="m-0 text-[clamp(44px,6vw,88px)] leading-none font-normal tracking-[-0.03em] text-balance min-[1024px]:text-[min(72px,8.5vh/var(--ui-zoom))]"
        >
          {content.heading}
        </Reveal>
      </div>

      <div className="grid grid-cols-[minmax(0,1fr)_minmax(0,1.35fr)_minmax(0,1fr)] items-center gap-[clamp(32px,4vw,56px)] max-[759px]:grid-cols-[minmax(0,1fr)]">
        <div className="flex flex-col gap-[clamp(40px,6vw,80px)] max-[759px]:hidden">
          {left.map((item) => (
            <StandardItem key={item.n} {...item} side="left" />
          ))}
        </div>
        <div className="flex justify-center max-[759px]:-order-1">
          <canvas ref={canvasRef} className="block aspect-square w-full max-w-[440px] min-[1024px]:max-w-[min(440px,52vh/var(--ui-zoom))]" />
        </div>
        <div className="flex flex-col gap-[clamp(40px,6vw,80px)] max-[759px]:hidden">
          {right.map((item) => (
            <StandardItem key={item.n} {...item} side="right" />
          ))}
        </div>

        {/* Phones: the four points in one row that scrolls sideways, like the testimonials. */}
        <div role="region" aria-label={content.heading} tabIndex={0} className="no-scrollbar -mx-10 grid snap-x snap-mandatory grid-flow-col auto-cols-[82%] gap-4 overflow-x-auto scroll-px-10 px-10 pt-1 pb-6 min-[760px]:hidden">
          {items.map((item) => (
            <StandardItem
              key={item.n}
              {...item}
              side="right"
              className="snap-start rounded-3xl border border-line bg-white p-6 shadow-[0_1px_0_rgba(27,54,93,0.05),0_30px_60px_-40px_rgba(27,54,93,0.4)]"
            />
          ))}
        </div>
      </div>
    </section>
  );
}
