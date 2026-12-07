// The product page, ported from the vytae-product-page design export (Product.dc.html). Copy comes from product.pdp,
// which is edited per product in the admin. Prices come from Shopify. Phones (≤560px) get their own top section.
import { Fragment, useEffect, useRef, useState, type ReactNode, type TouchEvent } from "react";
import { Link } from "react-router";
import { COMMON_FAQS, type BenefitIcon } from "../../content/productPage";
import { inr, type Product } from "../../content/products";
import type { Post } from "../../content/science";
import { useSavedCartStore } from "../../lib/cart";
import { addToBag } from "../../lib/cartPanel";
import { useCheckout } from "../../lib/checkout";
import { Reveal } from "../../lib/motion";
import { sizedImage, sizedSrcSet } from "../../lib/shopify/image";
import { whatsappUrl } from "../../lib/whatsapp";

const WRAP = "mx-auto max-w-[1320px] px-[clamp(20px,3vw,40px)]";
const H2 = "m-0 text-[clamp(32px,3.4vw,48px)] leading-[1.08] font-normal tracking-[-0.025em] text-balance max-[560px]:text-[24px] max-[560px]:leading-[1.15]";
const SECTION_PAD = "scroll-mt-20 pb-[clamp(56px,7vw,96px)] max-[560px]:pb-11";
const CARD = "rounded-[20px] border border-line bg-white shadow-[0_30px_60px_-44px_rgba(27,54,93,0.4)] max-[560px]:shadow-[0_1px_3px_rgba(27,54,93,0.08)]";
const PRIMARY_LINK =
  "flex items-center justify-center rounded-full bg-[linear-gradient(180deg,#24497a_0%,#26497a_100%)] text-sm font-semibold whitespace-nowrap text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.2),0_12px_24px_-14px_rgba(30,62,106,0.7)] hover:bg-none hover:bg-ink-hover hover:text-white";
const STARS = <span aria-hidden="true" className="text-sm tracking-[1px] text-ink">★★★★★</span>;

function Eyebrow({ children, light = false }: { children: ReactNode; light?: boolean }) {
  return (
    <div className={`flex items-center gap-2.5 text-xs font-semibold tracking-[0.14em] uppercase ${light ? "text-white/90" : "text-[#4f6b8f]"}`}>
      <span className={`h-[7px] w-[7px] rounded-full ${light ? "bg-white" : "bg-ink"}`} />
      {children}
    </div>
  );
}

const Tick = ({ size = 14, className = "" }: { size?: number; className?: string }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={className}>
    <path d="M5 12.5l4.5 4.5L19 7" />
  </svg>
);

// **bold** in admin text.
function Rich({ text }: { text: string }) {
  return (
    <>
      {text.split(/\*\*(.+?)\*\*/g).map((part, i) =>
        i % 2 ? (
          <strong key={i} className="text-ink">
            {part}
          </strong>
        ) : (
          <Fragment key={i}>{part}</Fragment>
        ),
      )}
    </>
  );
}

const Reviews = ({ className = "" }: { className?: string }) => (
  <a href="#reviews" className={`flex items-center gap-2 self-start text-sm text-ink-body ${className}`}>
    {STARS}
    <span>
      <strong className="font-bold text-ink">[4.8]</strong> <span className="border-b border-[#9fb3cc]">([000] reviews)</span>
    </span>
  </a>
);

function PriceBox({ price }: { price: number }) {
  return (
    <div className="flex flex-col gap-[3px]">
      <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-1">
        <span className="text-[13px] font-bold tracking-[0.06em] text-ink-muted">MRP</span>
        <span className="text-[26px] font-bold tracking-[-0.01em] text-ink tabular-nums">{inr(price)}</span>
      </div>
      <span className="text-[12.5px] text-ink-muted">Inclusive of all taxes</span>
    </div>
  );
}

// Splits "60 capsules" into a figure and a label for the phone facts box.
const metaStat = (chip: string) => {
  const m = /^(\S+(?: mg)?)\s+(.*)$/.exec(chip);
  return m ? { v: m[1], l: m[2] } : { v: chip, l: "" };
};

function Gallery({ product }: { product: Product }) {
  const [img, setImg] = useState(0);
  const start = useRef<number | null>(null);
  const n = product.images.length;
  const go = (d: number) => setImg((i) => (i + d + n) % n);
  const onEnd = (e: TouchEvent) => {
    const t = e.changedTouches[0];
    if (start.current === null || !t) return;
    const dx = t.clientX - start.current;
    start.current = null;
    if (Math.abs(dx) >= 40) go(dx < 0 ? 1 : -1);
  };
  const arrow = "absolute top-1/2 -mt-5 flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border-0 bg-white/90 text-ink max-[560px]:hidden";
  return (
    <div className="sticky top-20 flex min-w-0 flex-col gap-3 max-[960px]:static max-[560px]:gap-0">
      <div
        onTouchStart={(e) => (start.current = e.touches[0]?.clientX ?? null)}
        onTouchEnd={onEnd}
        className="relative aspect-square w-full overflow-hidden rounded-[18px] bg-frost min-[561px]:max-[960px]:aspect-[4/3] max-[560px]:aspect-[6/5]"
      >
        {product.images.map((src, i) => (
          <img
            key={src}
            src={sizedImage(src, 1200)}
            srcSet={sizedSrcSet(src, [800, 1200, 1600])}
            sizes="(min-width: 960px) 640px, 100vw"
            alt={i === img ? product.name : ""}
            fetchPriority={i === 0 ? "high" : undefined}
            loading={i === 0 ? undefined : "lazy"}
            className="absolute inset-0 h-full w-full object-cover transition-opacity duration-[600ms]"
            style={{ opacity: i === img ? 1 : 0 }}
          />
        ))}
        {n > 1 && (
          <>
            <button type="button" onClick={() => go(-1)} aria-label="Previous image" className={`${arrow} left-3`}>
              <svg width={16} height={16} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" aria-hidden="true">
                <path d="M15 5l-7 7 7 7" />
              </svg>
            </button>
            <button type="button" onClick={() => go(1)} aria-label="Next image" className={`${arrow} right-3`}>
              <svg width={16} height={16} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" aria-hidden="true">
                <path d="M9 5l7 7-7 7" />
              </svg>
            </button>
            <span className="absolute inset-x-0 bottom-3 hidden justify-center gap-1.5 max-[560px]:flex">
              {product.images.map((src, i) => (
                <button
                  key={src}
                  type="button"
                  onClick={() => setImg(i)}
                  aria-label={`View image ${i + 1}`}
                  className="h-[7px] cursor-pointer rounded-full border-0 p-0 transition-[width,background] duration-300"
                  style={{ width: i === img ? 18 : 7, background: i === img ? "#26497a" : "rgba(38,73,122,0.3)" }}
                />
              ))}
            </span>
          </>
        )}
      </div>
      <div className="grid grid-cols-4 gap-2.5 max-[960px]:grid-cols-[repeat(4,minmax(0,96px))] max-[560px]:hidden">
        {product.images.map((src, i) => (
          <button
            key={src}
            type="button"
            onClick={() => setImg(i)}
            aria-label={`View image ${i + 1}`}
            aria-pressed={i === img}
            className="relative aspect-square min-w-0 cursor-pointer overflow-hidden rounded-xl border-0 bg-frost p-0 transition-[opacity,box-shadow] duration-300"
            style={{ boxShadow: i === img ? "0 0 0 2px #26497a" : "none", opacity: i === img ? 1 : 0.62 }}
          >
            <img src={sizedImage(src, 240)} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover" />
          </button>
        ))}
      </div>
    </div>
  );
}

function Plans({ product }: { product: Product }) {
  const { pdp } = product;
  const tiles = [
    { k: "once", t: "One-time", price: inr(product.price), per: "", head: "", tag: "" },
    { k: "s3", t: "3 months", price: pdp.sub3, per: "/mo", head: "Most popular", tag: "Save 15%" },
    { k: "s6", t: "6 months", price: pdp.sub6, per: "/mo", head: "Best value", tag: "Save 20%" },
  ];
  return (
    <div className="flex flex-col gap-3 pt-1.5 max-[560px]:gap-3 max-[560px]:pt-[18px]">
      <span id="plan-label" className="text-[15px] font-semibold">
        Select your plan:
      </span>
      <div role="radiogroup" aria-labelledby="plan-label" className="grid grid-cols-3 gap-2.5 pt-2 max-[560px]:gap-2">
        {tiles.map((o) => {
          const on = o.k === "once";
          return (
            <button
              key={o.k}
              type="button"
              role="radio"
              aria-checked={on}
              aria-disabled={!on}
              title={on ? undefined : "Subscriptions are coming soon"}
              className={`relative flex min-w-0 flex-col items-center justify-center gap-[5px] rounded-[14px] px-1.5 pt-5 pb-3.5 text-center text-ink max-[560px]:px-1 max-[560px]:pt-[18px] max-[560px]:pb-3 ${
                on ? "cursor-default border-2 border-ink bg-white" : "cursor-not-allowed border border-[#d6e1ee] bg-white/60"
              }`}
            >
              {o.head && (
                <span className="absolute -top-2.5 left-1/2 -translate-x-1/2 rounded-full bg-ink px-[9px] py-[3px] text-[10px] leading-[1.4] font-bold tracking-[0.07em] whitespace-nowrap text-white uppercase max-[560px]:px-[7px] max-[560px]:py-0.5 max-[560px]:text-[8.5px] max-[560px]:tracking-[0.05em]">
                  {o.head}
                </span>
              )}
              <span className="text-sm font-semibold">{o.t}</span>
              <span className="flex items-baseline gap-0.5 whitespace-nowrap">
                <span className="text-xl font-bold tabular-nums">{o.price}</span>
                <span className="text-xs text-ink-muted">{o.per}</span>
              </span>
              {on ? (
                <span className="py-0.5 text-[11px] font-semibold whitespace-nowrap text-ink-muted">Pay once</span>
              ) : (
                <span className="rounded-full bg-frost px-2 py-0.5 text-[11px] font-bold whitespace-nowrap text-ink-muted">Coming soon</span>
              )}
            </button>
          );
        })}
      </div>
      <div className="flex flex-col gap-1.5 rounded-xl border border-[#e3eaf3] bg-white px-4 py-3.5">
        <div className="flex items-baseline justify-between gap-3">
          <span className="text-[15px] font-semibold">One-time purchase</span>
          <span className="text-[15px] font-bold tabular-nums">{inr(product.price)}</span>
        </div>
        <span className="text-[13px] text-ink-muted">{pdp.perDay ? `One bottle · ${pdp.perDay}` : "One pack · pay once"}</span>
        <ul className="m-0 mt-0.5 flex flex-col gap-0.5 pl-[18px] text-[13px] leading-[1.5] text-ink-body">
          <li>Pay once, no commitment</li>
          <li>Dispatched within 24 hours</li>
        </ul>
      </div>
    </div>
  );
}

const TRUST_ICON = "flex h-[34px] w-[34px] items-center justify-center rounded-full bg-[#eef3f9] text-ink max-[560px]:h-[30px] max-[560px]:w-[30px] max-[560px]:rounded-[10px]";
const TRUST_COL = "flex min-w-0 flex-1 flex-col items-center gap-[5px] px-2.5 py-1 text-center max-[560px]:px-1.5 max-[560px]:py-3";

function Trust() {
  return (
    <div className="flex items-stretch pt-1 pb-1.5 max-[560px]:rounded-[14px] max-[560px]:border max-[560px]:border-[#dde6f0] max-[560px]:bg-white max-[560px]:p-0">
      <div className={TRUST_COL}>
        <span aria-hidden="true" className={TRUST_ICON}>
          <svg width={17} height={17} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round">
            <path d="M3 7h11v9H3zM14 10h4l3 3v3h-7" />
            <circle cx="7" cy="17.5" r="1.6" />
            <circle cx="17" cy="17.5" r="1.6" />
          </svg>
        </span>
        <span className="text-[13px] leading-[1.3] font-semibold">
          <span className="max-[560px]:hidden">Dispatched within 24 hours</span>
          <span className="hidden max-[560px]:inline">Dispatched in 24 hours</span>
        </span>
        <span className="text-xs leading-[1.45] text-ink-muted">Tracking shared after dispatch.</span>
      </div>
      <div className={`${TRUST_COL} border-l border-[#e3eaf3]`}>
        <span aria-hidden="true" className={TRUST_ICON}>
          <svg width={17} height={17} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round">
            <rect x="5" y="10" width="14" height="10" rx="2" />
            <path d="M8 10V7a4 4 0 0 1 8 0v3" />
          </svg>
        </span>
        <span className="text-[13px] leading-[1.3] font-semibold">Secure payment</span>
        <span className="text-xs leading-[1.45] text-ink-muted">UPI · Visa · Mastercard · RuPay</span>
      </div>
      <Link to="/batch" className={`${TRUST_COL} border-l border-[#e3eaf3] text-ink`}>
        <span aria-hidden="true" className={TRUST_ICON}>
          <svg width={17} height={17} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round">
            <path d="M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h2v2h-2zM18 18h2v2h-2zM14 18h2M18 14h2" />
          </svg>
        </span>
        <span className="text-[13px] leading-[1.3] font-semibold">
          <span className="max-[560px]:hidden">Every batch third-party tested</span>
          <span className="hidden max-[560px]:inline">Third-party tested</span>
        </span>
        <span className="text-xs leading-[1.45] text-ink-muted max-[560px]:hidden">Scan your bottle’s QR to see your batch report.</span>
        <span className="text-xs leading-[1.4] font-semibold whitespace-nowrap underline underline-offset-2">
          <span className="max-[560px]:hidden">See a sample report →</span>
          <span className="hidden max-[560px]:inline">Sample report →</span>
        </span>
      </Link>
    </div>
  );
}

function Details({ product, open, setOpen }: { product: Product; open: number; setOpen: (i: number) => void }) {
  const items = [
    ["Ingredients", product.pdp.ingredients],
    ["How to take", product.pdp.how],
    ["Storage", product.pdp.store],
  ].filter(([, body]) => body);
  return (
    <div id="details" className="flex scroll-mt-20 flex-col border-t border-line">
      {items.map(([t, body], i) => {
        const on = open === i;
        return (
          <div key={t} className="border-b border-line">
            <button
              type="button"
              onClick={() => setOpen(on ? -1 : i)}
              aria-expanded={on}
              className="flex w-full cursor-pointer items-center justify-between gap-4 border-0 bg-transparent py-[18px] text-left text-[17px] font-medium text-ink max-[560px]:text-[15px]"
            >
              <span>{t}</span>
              <span aria-hidden="true" className="relative h-4 w-4 flex-none">
                <span className="absolute inset-x-0 top-[7px] h-[1.6px] bg-ink" />
                <span className="absolute inset-y-0 left-[7px] w-[1.6px] bg-ink transition-transform duration-[400ms] ease-soft" style={{ transform: on ? "rotate(90deg)" : "none" }} />
              </span>
            </button>
            <div className="grid transition-[grid-template-rows] duration-[450ms] ease-soft" style={{ gridTemplateRows: on ? "1fr" : "0fr" }}>
              <div className="min-h-0 overflow-hidden">
                <p className="m-0 pb-[18px] text-[15px] leading-[1.6] text-pretty text-ink-body transition-opacity duration-[400ms]" style={{ opacity: on ? 1 : 0 }}>
                  {body}
                </p>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

function BuyBox({ product, catalog, onAdd, added }: { product: Product; catalog: Product[]; onAdd: () => void; added: boolean }) {
  const { pdp } = product;
  const checkout = useCheckout();
  const cart = useSavedCartStore();
  const [open, setOpen] = useState(0);
  const [pairAdded, setPairAdded] = useState<Record<string, boolean>>({});
  const pairs = pdp.pairs.flatMap((h) => catalog.find((p) => p.handle === h) ?? []);
  const free = (
    <>
      {pdp.freeLine.slice(0, 4).map((f) => (
        <span key={f} className="flex min-w-0 items-center gap-1.5 whitespace-nowrap max-[560px]:whitespace-normal">
          <Tick className="flex-none text-[#15803d]" />
          {f}
        </span>
      ))}
    </>
  );

  return (
    <section id="buy" data-screen-label="Product" className={`${WRAP} scroll-mt-20 pt-5 pb-[clamp(56px,7vw,96px)] max-[560px]:pt-0 max-[560px]:pb-10`}>
      <nav aria-label="Breadcrumb" className="mb-5 flex gap-2 text-[13px] text-ink-muted max-[960px]:hidden">
        <Link to="/shop" className="text-ink-muted">
          Shop
        </Link>
        <span aria-hidden="true">/</span>
        <span aria-current="page" className="text-ink">
          {product.name}
        </span>
      </nav>
      <div className="grid grid-cols-[minmax(0,1.08fr)_minmax(0,1fr)] items-start gap-[clamp(32px,4.5vw,72px)] max-[960px]:grid-cols-1 max-[560px]:gap-[18px]">
        {/* Phones: name above the picture. */}
        <div className="hidden flex-col gap-2.5 pt-3.5 pb-3 max-[560px]:flex">
          {pdp.form && <span className="inline-flex self-start rounded-lg bg-[#e4eaf8] px-3 py-1.5 text-[13px] leading-[1.3] font-semibold">{pdp.form}</span>}
          <h1 className="m-0 text-[32px] leading-[1.05] font-medium tracking-[-0.02em]">{product.name}</h1>
          <Reviews />
        </div>

        <Gallery product={product} />

        <div className="flex min-w-0 flex-col gap-[18px]">
          <div className="hidden pt-1 max-[560px]:block">
            <PriceBox price={product.price} />
          </div>
          <div className="flex flex-col gap-3 max-[560px]:hidden">
            {pdp.form && <span className="inline-flex self-start rounded-lg bg-[#e4eaf8] px-3 py-1.5 text-[13px] leading-[1.3] font-semibold">{pdp.form}</span>}
            <h1 className="m-0 text-[clamp(40px,4.4vw,60px)] leading-[1.02] font-medium tracking-[-0.025em]">{product.name}</h1>
            <Reviews />
            <div className="pt-0.5">
              <PriceBox price={product.price} />
            </div>
          </div>

          <div className="flex flex-col gap-3 max-[560px]:gap-2.5">
            {pdp.promise && <p className="m-0 max-w-[540px] text-lg leading-[1.4] font-bold text-pretty max-[560px]:text-[16.5px]">{pdp.promise}</p>}
            {pdp.promise2 && <p className="m-0 max-w-[540px] text-base leading-[1.55] text-pretty text-ink-body max-[560px]:text-[15px]">{pdp.promise2}</p>}
            {pdp.metaChips.length > 0 && (
              <p className="m-0 mt-1 flex flex-wrap items-center text-[15px] text-ink-muted max-[560px]:hidden">
                {pdp.metaChips.map((c, i) => (
                  <span key={c} className="whitespace-nowrap">
                    {i > 0 && <span className="mx-[9px] text-[#9fb3cc]">·</span>}
                    {c}
                  </span>
                ))}
              </p>
            )}
            <div className="grid grid-cols-[repeat(2,max-content)] gap-x-7 gap-y-1.5 text-sm text-ink-body max-[560px]:hidden">{free}</div>
            {/* Phones: the pack facts and free-from ticks in one box. */}
            <div className="mt-1 hidden flex-col overflow-hidden rounded-2xl border border-[#dde6f0] bg-white max-[560px]:flex">
              <div className="flex">
                {pdp.metaChips.map((c, i) => {
                  const s = metaStat(c);
                  return (
                    <div key={c} className={`flex min-w-0 flex-1 flex-col items-center justify-center gap-0.5 px-1.5 py-3 text-center ${i ? "border-l border-[#e3eaf3]" : ""}`}>
                      <span className="text-[17px] font-bold whitespace-nowrap">{s.v}</span>
                      <span className="text-[11.5px] leading-[1.3] text-ink-muted">{s.l}</span>
                    </div>
                  );
                })}
              </div>
              <div className="grid grid-cols-2 gap-x-3 gap-y-2 border-t border-[#e3eaf3] bg-[#f8fbf9] px-3.5 py-3 text-[12.5px] text-ink-body max-[400px]:px-3 max-[400px]:text-[11.5px]">{free}</div>
            </div>
            <a
              href="#details"
              onClick={() => setOpen(0)}
              className="mt-0.5 flex items-center gap-1.5 self-start text-[15px] font-semibold underline underline-offset-[3px]"
            >
              See ingredients
              <svg width={13} height={13} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" aria-hidden="true">
                <path d="M7 17L17 7M9 7h8v8" />
              </svg>
            </a>
          </div>

          <Plans product={product} />

          <div id="buy-cta" className="flex flex-col gap-2.5">
            <button
              type="button"
              onClick={onAdd}
              className="flex h-14 w-full cursor-pointer items-center justify-center gap-3.5 rounded-full border-0 bg-ink text-base font-bold tracking-[0.05em] whitespace-nowrap text-white uppercase transition-colors hover:bg-ink-hover max-[560px]:h-[52px] max-[560px]:text-[15px]"
            >
              <span>{added ? "Added ✓" : "Add to Bag"}</span>
              <span aria-hidden="true" className="h-[22px] w-[1.5px] bg-white/60" />
              <span className="tabular-nums">{inr(product.price)}</span>
            </button>
            <button
              type="button"
              onClick={() => checkout.buyNow(product.handle, 1)}
              className="flex h-[50px] w-full cursor-pointer items-center justify-center rounded-full border-[1.5px] border-ink bg-transparent text-[15px] font-semibold whitespace-nowrap text-ink transition-colors hover:bg-frost max-[560px]:h-[46px]"
            >
              Buy now
            </button>
            <span className="self-center text-xs text-ink-muted">All prices inclusive of all taxes.</span>
          </div>

          <Trust />
          <Details product={product} open={open} setOpen={setOpen} />

          {pairs.length > 0 && (
            <div className="flex flex-col gap-4 rounded-[18px] bg-[#e9eff7] px-5 py-[22px] max-[560px]:-mx-5 max-[560px]:rounded-none max-[560px]:px-5 max-[560px]:py-6">
              <div className="flex flex-col gap-1">
                <span className="text-[22px] font-semibold tracking-[-0.01em]">Better together</span>
                <span className="text-[15px] leading-[1.45] text-ink-body">{pdp.pairLede}</span>
              </div>
              {pairs.map((o) => {
                const done = pairAdded[o.handle];
                return (
                  <div key={o.handle} className="grid grid-cols-[96px_minmax(0,1fr)] items-stretch gap-4 max-[560px]:grid-cols-[84px_minmax(0,1fr)]">
                    <Link to={`/products/${o.handle}`} aria-label={o.name} className="relative block h-24 w-24 overflow-hidden rounded-xl bg-white max-[560px]:h-[84px] max-[560px]:w-[84px]">
                      <img src={sizedImage(o.images[0], 240)} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover" />
                    </Link>
                    <div className="flex min-w-0 flex-col gap-[3px]">
                      <Link to={`/products/${o.handle}`} className="text-[17px] font-bold">
                        {o.name}
                      </Link>
                      <span className="text-sm leading-[1.4] text-ink-body">{o.pdp.pairRole}</span>
                      <div className="mt-auto flex items-center justify-between gap-3 pt-1">
                        <span className="text-base tabular-nums">{inr(o.price)}</span>
                        <button
                          type="button"
                          onClick={() => {
                            void addToBag(cart, o.handle, 1);
                            setPairAdded((s) => ({ ...s, [o.handle]: true }));
                          }}
                          aria-label={`Add ${o.name} to bag`}
                          className="h-[34px] cursor-pointer rounded-full border-0 px-5 text-sm font-bold whitespace-nowrap transition-colors"
                          style={done ? { background: "#dcfce7", color: "#166534" } : { background: "#26497a", color: "#ffffff" }}
                        >
                          {done ? "Added ✓" : "Add"}
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
          <span className="text-xs leading-[1.55] text-ink-muted">Food supplement for adults. Not a medicine. Individual results vary.</span>
        </div>
      </div>
    </section>
  );
}

function FreeFrom({ words }: { words: string[] }) {
  if (words.length === 0) return null;
  let row = [...words];
  while (row.length < 12) row = row.concat(words);
  return (
    <div data-screen-label="Free from" aria-label="What it’s free from" className="overflow-hidden border-y border-line bg-[linear-gradient(90deg,#e3edf8_0%,#d3e2f2_100%)]">
      <div className="pdp-marquee flex w-max">
        {[...row, ...row].map((w, i) => (
          <span
            key={i}
            aria-hidden={i >= row.length || undefined}
            className="flex items-center gap-[clamp(24px,3vw,40px)] py-[18px] pl-[clamp(24px,3vw,40px)] text-base font-semibold tracking-[0.06em] whitespace-nowrap uppercase"
          >
            <span className="pdp-struck">
              <span className="sr-only">No </span>
              {w}
            </span>
            <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-[#9fb3cc]" />
          </span>
        ))}
      </div>
    </div>
  );
}

// Phones: a sideways row. Wider: a grid.
const ROW_SCROLL =
  "max-[960px]:-mx-[clamp(20px,3vw,40px)] max-[960px]:flex max-[960px]:snap-x max-[960px]:snap-mandatory max-[960px]:overflow-x-auto max-[960px]:px-[clamp(20px,3vw,40px)] max-[960px]:pt-1 max-[960px]:pb-3 no-scrollbar";
const ROW_ITEM = "max-[960px]:flex-[0_0_min(80vw,320px)] max-[960px]:snap-start";

function ReviewsSection({ product }: { product: Product }) {
  const reviews = product.pdp.reviews;
  if (reviews.length === 0) return null;
  return (
    <section id="reviews" data-screen-label="Reviews" className={`${WRAP} scroll-mt-20 py-[clamp(56px,7vw,96px)] max-[560px]:py-11`}>
      <div className="mb-[clamp(28px,3vw,40px)] flex flex-col items-center gap-3 text-center max-[560px]:mb-5">
        <div className="flex items-center gap-2 text-[13px] text-ink-body">
          {STARS}
          <span>
            <strong className="font-semibold text-ink">[4.8]/5</strong> · [000] verified reviews
          </span>
        </div>
        <Reveal as="h2" className={`${H2} max-w-[720px]`}>
          Better nights, in our customers’ words.
        </Reveal>
      </div>
      <div className={`grid grid-cols-3 gap-4 ${ROW_SCROLL}`}>
        {reviews.map((r, i) => (
          <Reveal key={i} as="figure" className={`m-0 flex flex-col gap-3.5 p-[clamp(22px,2.4vw,28px)] ${CARD} ${ROW_ITEM}`}>
            <span aria-hidden="true" className="font-[Georgia,serif] text-[32px] leading-[0.6] text-[#9fb3cc]">
              “
            </span>
            <span className="text-lg font-semibold tracking-[-0.01em] max-[560px]:text-base">{r.t}</span>
            <blockquote className="m-0 flex-1 text-[15px] leading-[1.6] text-pretty text-[#3d5a80] max-[560px]:text-sm">“{r.q}”</blockquote>
            <figcaption className="flex items-center justify-between gap-3 border-t border-[#e3eaf3] pt-3.5">
              <span className="flex flex-col gap-0.5">
                <span className="text-sm font-semibold">{r.name}</span>
                <span className="flex items-center gap-[5px] text-xs font-semibold text-sage">
                  <svg width={11} height={11} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.8} aria-hidden="true">
                    <path d="M5 12l5 5 9-10" />
                  </svg>
                  Verified buyer
                </span>
              </span>
              <span aria-hidden="true" className="text-[13px] tracking-[1px]">
                ★★★★★
              </span>
            </figcaption>
          </Reveal>
        ))}
      </div>
      <div className="mt-7 flex flex-wrap justify-center gap-2.5 max-[560px]:[&>*]:flex-[1_1_100%]">
        <a href="#buy" className={`${PRIMARY_LINK} px-6 py-[13px]`}>
          Try {product.name} tonight →
        </a>
        <Link to="/contact" className="flex items-center justify-center rounded-full border border-ink bg-white px-[22px] py-3 text-sm font-semibold whitespace-nowrap text-ink hover:bg-frost">
          Write a review
        </Link>
      </div>
    </section>
  );
}

function DidYouKnow({ product }: { product: Product }) {
  const dyk = product.pdp.dyk;
  if (!dyk) return null;
  return (
    <section id="did-you-know" data-screen-label="Did you know" className="scroll-mt-20 px-[clamp(12px,1.5vw,16px)] pb-[clamp(56px,7vw,96px)] max-[560px]:px-5 max-[560px]:pb-11">
      <div className="relative mx-auto max-w-[1320px] overflow-hidden rounded-[28px] bg-[#c9dbef] px-[clamp(16px,5vw,72px)] py-[clamp(40px,7vw,96px)] max-[560px]:rounded-[20px]">
        <img src="/assets/science-molecules-c.webp" alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover" />
        <Reveal className="relative mx-auto flex max-w-[880px] flex-col items-center gap-4 rounded-[22px] bg-white/94 px-[clamp(20px,4vw,56px)] py-[clamp(28px,4vw,52px)] text-center shadow-[0_40px_80px_-48px_rgba(10,25,50,0.55)] max-[560px]:gap-3 max-[560px]:px-[18px] max-[560px]:py-6">
          <h2 className="m-0 text-[clamp(34px,3.8vw,54px)] leading-[1.04] font-normal tracking-[-0.03em] max-[560px]:text-[26px]">Did you know?</h2>
          <p className="m-0 max-w-[680px] text-[clamp(16px,1.4vw,18px)] leading-[1.6] text-pretty text-[#3d5a80] max-[560px]:text-[15px]">
            <Rich text={dyk.p1} />
          </p>
          {dyk.p2 && <p className="m-0 max-w-[680px] text-[clamp(15px,1.3vw,17px)] leading-[1.6] text-pretty text-ink-body max-[560px]:text-[15px]">{dyk.p2}</p>}
        </Reveal>
      </div>
    </section>
  );
}

const ICON_PATHS: Record<BenefitIcon, ReactNode> = {
  leaf: (
    <>
      <path d="M5 19c0-8 6-14 14-14 0 8-6 14-14 14z" />
      <path d="M5 19l8-8" />
    </>
  ),
  moon: <path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z" />,
  pulse: <path d="M3 12h4l3-7 4 14 3-7h4" />,
};

function Benefits({ product }: { product: Product }) {
  const b = product.pdp.benefits;
  if (!b || b.cards.length === 0) return null;
  return (
    <section id="why" data-screen-label="Why bisglycinate" className={`${WRAP} ${SECTION_PAD}`}>
      <div className="mb-[clamp(24px,3vw,40px)] flex flex-col items-center gap-2.5 text-center max-[560px]:mb-5">
        <Eyebrow>{b.eyebrow}</Eyebrow>
        <Reveal as="h2" className={H2}>
          {b.title}
        </Reveal>
      </div>
      <div className="pdp-why grid grid-cols-[repeat(auto-fit,minmax(min(100%,280px),1fr))] gap-4">
        {b.cards.map((c, i) => (
          <Reveal key={i} className={`pdp-why-card flex flex-col gap-3.5 p-[clamp(22px,2.4vw,28px)] ${CARD}`}>
            <span aria-hidden="true" className="pdp-why-icon flex h-11 w-11 items-center justify-center rounded-xl bg-[#e3edf8] text-ink">
              <svg width={22} height={22} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round">
                {ICON_PATHS[c.icon] ?? ICON_PATHS.leaf}
              </svg>
            </span>
            <span className="text-[19px] leading-[1.25] font-semibold tracking-[-0.01em] max-[960px]:text-[17px]">{c.t}</span>
            <span className="text-[15px] leading-[1.6] text-pretty text-ink-body max-[560px]:text-sm">{c.d}</span>
          </Reveal>
        ))}
      </div>
      <div aria-hidden="true" className="mt-1.5 hidden text-xs font-semibold text-ink-muted max-[560px]:block">
        Swipe for more →
      </div>
    </section>
  );
}

function Articles({ product, posts }: { product: Product; posts: Post[] }) {
  const list = product.pdp.articles.flatMap((slug) => posts.find((p) => p.slug === slug) ?? []);
  if (list.length === 0) return null;
  return (
    <section id="science" data-screen-label="Science" className={`${WRAP} ${SECTION_PAD}`}>
      <div className="mb-7 flex flex-wrap items-end justify-between gap-4 max-[560px]:mb-5">
        <div className="flex flex-col gap-3">
          <Eyebrow>Understanding the science</Eyebrow>
          <Reveal as="h2" className={H2}>
            Know what you’re taking, and why.
          </Reveal>
        </div>
        <Link to="/science" className="border-b border-ink pb-0.5 text-sm font-semibold">
          All articles →
        </Link>
      </div>
      <div className={`grid grid-cols-4 gap-4 ${ROW_SCROLL}`}>
        {list.map((a) => (
          <Reveal
            key={a.slug}
            as={Link}
            to={`/science/${a.slug}`}
            className={`flex flex-col overflow-hidden rounded-[20px] border border-line bg-white text-ink shadow-[0_24px_48px_-36px_rgba(27,54,93,0.35)] hover:border-ink max-[560px]:shadow-[0_1px_3px_rgba(27,54,93,0.08)] ${ROW_ITEM}`}
          >
            <span className="relative block aspect-[4/3] overflow-hidden bg-frost">
              <img src={sizedImage(a.image, 640)} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover" />
            </span>
            <span className="flex flex-1 flex-col gap-2.5 px-5 pt-[18px] pb-[22px]">
              <span className="flex gap-2 text-[11px] font-bold tracking-[0.12em] text-ink-body uppercase">
                <span>{a.category}</span>
                <span aria-hidden="true">·</span>
                <span>{a.minutes}</span>
              </span>
              <span className="text-[19px] leading-[1.25] tracking-[-0.01em] text-balance max-[560px]:text-base">{a.title}</span>
              <span className="mt-auto pt-1.5 text-[13px] font-semibold">Read article →</span>
            </span>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

function Compare({ product }: { product: Product }) {
  const c = product.pdp.compare;
  if (c.rows.length === 0) return null;
  const sp = c.other.lastIndexOf(" ");
  const otherHead = sp > 0 ? `${c.other.slice(0, sp)}\n${c.other.slice(sp + 1)}` : c.other;
  return (
    <section id="compare" data-screen-label="Compare" className={`${WRAP} ${SECTION_PAD}`}>
      <div className="relative mx-auto max-w-[1140px] rounded-[28px] border border-line bg-white px-[clamp(16px,4.5vw,64px)] pt-[clamp(28px,4.5vw,64px)] pb-[clamp(24px,3.5vw,48px)] shadow-[0_2px_0_rgba(27,54,93,0.04),0_60px_120px_-64px_rgba(27,54,93,0.6)] max-[560px]:rounded-[22px] max-[560px]:px-[18px] max-[560px]:pt-[26px] max-[560px]:pb-[22px] max-[560px]:shadow-[0_1px_3px_rgba(27,54,93,0.08)]">
        <div className="mb-[clamp(28px,3.4vw,44px)] flex flex-col items-center gap-3 text-center max-[560px]:mb-5">
          <span className="flex items-center gap-2 rounded-full bg-[#e3edf8] px-3.5 py-1.5 text-xs font-bold tracking-[0.14em] uppercase">Why VYTAE</span>
          <Reveal as="h2" className="m-0 text-[clamp(36px,4.2vw,60px)] leading-[1.02] font-normal tracking-[-0.03em] max-[560px]:text-[24px] max-[560px]:leading-[1.15]">
            Better than the rest
          </Reveal>
          {c.lede && <p className="m-0 max-w-[600px] text-base leading-[1.6] text-pretty text-ink-body max-[560px]:text-[14.5px]">{c.lede}</p>}
        </div>
        <div role="table" aria-label={`How ${product.name} compares`}>
          <div role="row" className="pdp-cmp">
            <span role="columnheader">
              <span className="sr-only">Feature</span>
            </span>
            <span role="columnheader" className="pdp-cmp-us flex flex-col items-center gap-1.5 self-end px-1.5 pb-4 text-center">
              <span className="pdp-cmp-word text-[clamp(18px,2.4vw,30px)] leading-none font-bold tracking-[0.28em] pl-[0.28em]">VYTAE</span>
              <span className="text-xs font-semibold text-ink-muted max-[560px]:hidden">{product.name}</span>
            </span>
            <span role="columnheader" className="pdp-cmp-them self-end px-1 pb-4 text-center text-[13px] leading-[1.3] font-semibold whitespace-pre-line text-ink-muted">
              {otherHead}
            </span>
          </div>
          {c.rows.map((r, i) => (
            <div role="row" key={i} className="pdp-cmp">
              <span role="rowheader" className="pdp-cmp-l flex items-center self-stretch border-b border-[#e3eaf3] py-[18px] pr-3.5 text-[clamp(14px,1.3vw,16px)] leading-[1.4] font-medium">
                {r.t}
              </span>
              <span role="cell" className="flex items-center justify-center self-stretch border-b border-[#e3eaf3] px-1.5 py-3 text-center text-[15px] font-bold">
                {r.yes ? (
                  r.yes
                ) : (
                  <span role="img" aria-label="Yes" className="flex h-7 w-7 items-center justify-center rounded-full bg-ink text-white shadow-[0_6px_14px_-6px_rgba(30,62,106,0.7)] max-[560px]:h-6 max-[560px]:w-6 max-[560px]:shadow-none">
                    <Tick className="" size={14} />
                  </span>
                )}
              </span>
              <span role="cell" className="flex items-center justify-center self-stretch border-b border-[#e3eaf3] px-1 py-3 text-center text-sm text-ink-muted">
                {r.alt ? (
                  r.alt
                ) : (
                  <span role="img" aria-label="No" className="flex h-[22px] w-[22px] items-center justify-center rounded-full border border-line-soft bg-[#f1f4f8] text-[#7a8fa9] max-[560px]:h-5 max-[560px]:w-5">
                    <svg width={8} height={8} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={4} strokeLinecap="round" aria-hidden="true">
                      <path d="M6 6l12 12M18 6L6 18" />
                    </svg>
                  </span>
                )}
              </span>
            </div>
          ))}
        </div>
        <div className="mt-[clamp(24px,3vw,36px)] flex flex-wrap items-center justify-between gap-4">
          <p className="m-0 max-w-[520px] text-xs leading-[1.5] text-ink-muted italic">{c.note}</p>
          <a href="#buy" className={`${PRIMARY_LINK} gap-2 px-6 py-3.5 max-[560px]:flex-[1_1_100%]`}>
            Choose your plan →
          </a>
        </div>
      </div>
    </section>
  );
}

// The sample QR drawn in the design.
const QR_PATH =
  "M0 0h1v1h-1zM1 0h1v1h-1zM2 0h1v1h-1zM3 0h1v1h-1zM4 0h1v1h-1zM5 0h1v1h-1zM6 0h1v1h-1zM8 0h1v1h-1zM9 0h1v1h-1zM11 0h1v1h-1zM14 0h1v1h-1zM15 0h1v1h-1zM16 0h1v1h-1zM17 0h1v1h-1zM18 0h1v1h-1zM19 0h1v1h-1zM20 0h1v1h-1zM0 1h1v1h-1zM6 1h1v1h-1zM8 1h1v1h-1zM9 1h1v1h-1zM11 1h1v1h-1zM12 1h1v1h-1zM14 1h1v1h-1zM20 1h1v1h-1zM0 2h1v1h-1zM2 2h1v1h-1zM3 2h1v1h-1zM4 2h1v1h-1zM6 2h1v1h-1zM8 2h1v1h-1zM9 2h1v1h-1zM10 2h1v1h-1zM12 2h1v1h-1zM14 2h1v1h-1zM16 2h1v1h-1zM17 2h1v1h-1zM18 2h1v1h-1zM20 2h1v1h-1zM0 3h1v1h-1zM2 3h1v1h-1zM3 3h1v1h-1zM4 3h1v1h-1zM6 3h1v1h-1zM8 3h1v1h-1zM12 3h1v1h-1zM14 3h1v1h-1zM16 3h1v1h-1zM17 3h1v1h-1zM18 3h1v1h-1zM20 3h1v1h-1zM0 4h1v1h-1zM2 4h1v1h-1zM3 4h1v1h-1zM4 4h1v1h-1zM6 4h1v1h-1zM9 4h1v1h-1zM11 4h1v1h-1zM12 4h1v1h-1zM14 4h1v1h-1zM16 4h1v1h-1zM17 4h1v1h-1zM18 4h1v1h-1zM20 4h1v1h-1zM0 5h1v1h-1zM6 5h1v1h-1zM8 5h1v1h-1zM9 5h1v1h-1zM11 5h1v1h-1zM14 5h1v1h-1zM20 5h1v1h-1zM0 6h1v1h-1zM1 6h1v1h-1zM2 6h1v1h-1zM3 6h1v1h-1zM4 6h1v1h-1zM5 6h1v1h-1zM6 6h1v1h-1zM9 6h1v1h-1zM11 6h1v1h-1zM12 6h1v1h-1zM14 6h1v1h-1zM15 6h1v1h-1zM16 6h1v1h-1zM17 6h1v1h-1zM18 6h1v1h-1zM19 6h1v1h-1zM20 6h1v1h-1zM8 7h1v1h-1zM10 7h1v1h-1zM11 7h1v1h-1zM0 8h1v1h-1zM1 8h1v1h-1zM4 8h1v1h-1zM9 8h1v1h-1zM11 8h1v1h-1zM12 8h1v1h-1zM14 8h1v1h-1zM16 8h1v1h-1zM0 9h1v1h-1zM4 9h1v1h-1zM7 9h1v1h-1zM9 9h1v1h-1zM14 9h1v1h-1zM15 9h1v1h-1zM17 9h1v1h-1zM18 9h1v1h-1zM19 9h1v1h-1zM20 9h1v1h-1zM0 10h1v1h-1zM2 10h1v1h-1zM3 10h1v1h-1zM4 10h1v1h-1zM6 10h1v1h-1zM7 10h1v1h-1zM12 10h1v1h-1zM13 10h1v1h-1zM14 10h1v1h-1zM17 10h1v1h-1zM18 10h1v1h-1zM19 10h1v1h-1zM20 10h1v1h-1zM2 11h1v1h-1zM3 11h1v1h-1zM4 11h1v1h-1zM5 11h1v1h-1zM12 11h1v1h-1zM17 11h1v1h-1zM18 11h1v1h-1zM19 11h1v1h-1zM0 12h1v1h-1zM1 12h1v1h-1zM2 12h1v1h-1zM3 12h1v1h-1zM4 12h1v1h-1zM5 12h1v1h-1zM6 12h1v1h-1zM7 12h1v1h-1zM8 12h1v1h-1zM9 12h1v1h-1zM10 12h1v1h-1zM13 12h1v1h-1zM14 12h1v1h-1zM15 12h1v1h-1zM16 12h1v1h-1zM17 12h1v1h-1zM20 12h1v1h-1zM9 13h1v1h-1zM10 13h1v1h-1zM11 13h1v1h-1zM12 13h1v1h-1zM14 13h1v1h-1zM15 13h1v1h-1zM18 13h1v1h-1zM20 13h1v1h-1zM0 14h1v1h-1zM1 14h1v1h-1zM2 14h1v1h-1zM3 14h1v1h-1zM4 14h1v1h-1zM5 14h1v1h-1zM6 14h1v1h-1zM12 14h1v1h-1zM13 14h1v1h-1zM14 14h1v1h-1zM18 14h1v1h-1zM19 14h1v1h-1zM0 15h1v1h-1zM6 15h1v1h-1zM13 15h1v1h-1zM15 15h1v1h-1zM16 15h1v1h-1zM17 15h1v1h-1zM18 15h1v1h-1zM19 15h1v1h-1zM0 16h1v1h-1zM2 16h1v1h-1zM3 16h1v1h-1zM4 16h1v1h-1zM6 16h1v1h-1zM9 16h1v1h-1zM13 16h1v1h-1zM14 16h1v1h-1zM15 16h1v1h-1zM16 16h1v1h-1zM17 16h1v1h-1zM0 17h1v1h-1zM2 17h1v1h-1zM3 17h1v1h-1zM4 17h1v1h-1zM6 17h1v1h-1zM8 17h1v1h-1zM11 17h1v1h-1zM16 17h1v1h-1zM17 17h1v1h-1zM19 17h1v1h-1zM0 18h1v1h-1zM2 18h1v1h-1zM3 18h1v1h-1zM4 18h1v1h-1zM6 18h1v1h-1zM9 18h1v1h-1zM10 18h1v1h-1zM13 18h1v1h-1zM14 18h1v1h-1zM15 18h1v1h-1zM18 18h1v1h-1zM0 19h1v1h-1zM6 19h1v1h-1zM9 19h1v1h-1zM11 19h1v1h-1zM12 19h1v1h-1zM17 19h1v1h-1zM20 19h1v1h-1zM0 20h1v1h-1zM1 20h1v1h-1zM2 20h1v1h-1zM3 20h1v1h-1zM4 20h1v1h-1zM5 20h1v1h-1zM6 20h1v1h-1zM8 20h1v1h-1zM9 20h1v1h-1zM10 20h1v1h-1zM12 20h1v1h-1zM13 20h1v1h-1zM14 20h1v1h-1zM16 20h1v1h-1zM17 20h1v1h-1zM20 20h1v1h-1z";

function Journey({ product }: { product: Product }) {
  const { pdp } = product;
  const stages = [
    {
      label: "Stage 1",
      t: "Sourcing & identity testing",
      d: `${pdp.source} sourced by VYTAE at global purity standards and rigorously tested for identity, purity and safety through third-party labs.`,
      tags: pdp.srcTags,
      note: "Any ingredient that does not meet these tests is rejected at Stage 1.",
    },
    { label: "Stage 2", t: "Certified manufacturing", d: "Manufactured in an FDA-registered facility, certified for GMP, WHO-GMP and FSSAI.", tags: ["FDA registered", "GMP", "WHO-GMP", "FSSAI"], note: "" },
    {
      label: "Stage 3",
      t: "Independent lab testing",
      d: "The end product then moves to a NABL-accredited third-party lab, where dosage accuracy, heavy metal and microbial tests are performed.",
      tags: ["NABL accredited", "Dosage accuracy", "Heavy metals", "Microbial"],
      note: "",
    },
  ];
  return (
    <section id="journey" data-screen-label="Journey" className="scroll-mt-20 px-[clamp(12px,1.5vw,16px)] pb-[clamp(56px,7vw,96px)] max-[560px]:px-5 max-[560px]:pb-11">
      <div className="relative mx-auto max-w-[1320px] overflow-hidden rounded-3xl bg-[linear-gradient(160deg,#1d3a66_0%,#26497a_48%,#3a6aa3_100%)] px-[clamp(18px,3.5vw,44px)] py-[clamp(24px,3.5vw,44px)] text-white max-[560px]:rounded-[20px] max-[560px]:px-[18px] max-[560px]:py-6">
        <div className="pdp-jx">
          <div className="pdp-jx-h flex flex-col gap-4">
            <Eyebrow light>The journey</Eyebrow>
            <Reveal as="h2" className={`${H2} leading-[1.06]`}>
              Three gates. Every batch.
            </Reveal>
            <p className="m-0 text-base leading-[1.6] text-pretty text-white/88 max-[560px]:text-[14.5px]">
              Every batch of {product.name} takes this journey. <strong className="font-semibold text-white">Only batches that pass every gate ship.</strong>
            </p>
          </div>
          <ol className="pdp-tl m-0 flex list-none flex-col gap-3.5 p-0">
            {stages.map((s, i) => (
              <li key={s.label} className="pdp-tl-i">
                <span aria-hidden="true" className="pdp-tl-n">
                  {i + 1}
                </span>
                <div className="flex flex-col gap-2.5 rounded-[18px] border border-white/16 bg-white/8 px-[clamp(16px,2vw,22px)] py-[clamp(16px,1.8vw,20px)]">
                  <span className="flex flex-col gap-0.5">
                    <span className="text-xs font-bold tracking-[0.12em] text-white/72 uppercase">{s.label}</span>
                    <span className="text-[clamp(18px,1.6vw,21px)] font-semibold tracking-[-0.01em] max-[560px]:text-base">{s.t}</span>
                  </span>
                  <p className="m-0 text-sm leading-[1.6] text-pretty text-white/86 max-[560px]:text-[13px]">{s.d}</p>
                  <div className="flex flex-wrap gap-x-2 gap-y-1.5">
                    {s.tags.map((tg) => (
                      <span key={tg} className="flex items-center gap-1.5 rounded-full bg-white/12 py-[5px] pr-[11px] pl-2 text-xs font-semibold whitespace-nowrap">
                        <Tick size={12} className="text-[#4ade80]" />
                        {tg}
                      </span>
                    ))}
                  </div>
                  {s.note && (
                    <span className="flex items-start gap-2 rounded-[10px] bg-[rgba(10,25,50,0.28)] px-3 py-[9px] text-[13px] leading-[1.45] text-white/92">
                      <svg width={14} height={14} viewBox="0 0 24 24" fill="none" stroke="#fca5a5" strokeWidth={2.6} strokeLinecap="round" aria-hidden="true" className="mt-0.5 flex-none">
                        <path d="M6 6l12 12M18 6L6 18" />
                      </svg>
                      {s.note}
                    </span>
                  )}
                </div>
              </li>
            ))}
          </ol>
          <div className="pdp-jx-p flex flex-col gap-3.5 rounded-[20px] bg-white p-[clamp(18px,2vw,24px)] text-ink shadow-[0_30px_60px_-36px_rgba(10,25,50,0.6)]">
            <div className="flex items-center gap-3.5">
              <span className="flex h-[60px] w-[60px] flex-none items-center justify-center rounded-xl border border-line bg-[#f6f9fd] p-[7px]">
                <svg viewBox="-1 -1 23 23" width="100%" height="100%" aria-hidden="true" shapeRendering="crispEdges">
                  <path fill="#26497a" d={QR_PATH} />
                </svg>
              </span>
              <span className="flex flex-col gap-[3px]">
                <span className="text-xs font-bold tracking-[0.12em] text-sage uppercase">Passed all three ✓</span>
                <span className="text-[19px] font-semibold tracking-[-0.01em] max-[560px]:text-base">The Batch Passport</span>
              </span>
            </div>
            <p className="m-0 text-sm leading-[1.6] text-pretty text-ink-body max-[560px]:text-[13px]">
              Only a batch that passes all three earns its Batch Passport before it ships to you: a scannable QR on your bottle that holds the entire journey, from sourcing to finished product.
            </p>
            <div className="flex flex-wrap items-center justify-between gap-2.5 border-t border-[#e3eaf3] pt-3">
              <span className="text-sm font-bold">All lab reports shared. Nothing hidden.</span>
              <Link to="/batch" className="border-b border-ink text-[13px] font-semibold whitespace-nowrap">
                See a sample report →
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function Faq({ product }: { product: Product }) {
  const faqs = [...product.faqs, ...COMMON_FAQS];
  const [open, setOpen] = useState(0);
  const [all, setAll] = useState(false);
  const wa = whatsappUrl(`Hi VYTAE, I have a question about ${product.name}.`);
  return (
    <section id="faq" data-screen-label="FAQ" className="mx-auto max-w-[1320px] scroll-mt-20 px-[clamp(20px,3vw,40px)] pb-[clamp(56px,6vw,88px)] max-[560px]:pb-11">
      <div className="mb-[clamp(36px,4vw,56px)] flex flex-col items-center gap-4 text-center max-[560px]:mb-5">
        <Eyebrow>FAQ</Eyebrow>
        <Reveal as="h2" className="m-0 text-[clamp(36px,3.6vw,52px)] leading-[1.06] font-normal tracking-[-0.025em] text-balance max-[560px]:text-[24px] max-[560px]:leading-[1.15]">
          Questions, answered with care.
        </Reveal>
      </div>
      <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,360px),1fr))] items-stretch gap-[clamp(20px,3vw,40px)]">
        <Reveal className="relative min-h-[clamp(360px,34vw,480px)] overflow-hidden rounded-[28px] bg-frost max-[560px]:order-2 max-[560px]:min-h-0 max-[560px]:overflow-visible max-[560px]:bg-transparent">
          <img src="/assets/hands-capsules.webp" alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover max-[560px]:hidden" />
          <div className="absolute inset-x-4 bottom-4 flex flex-col gap-4 rounded-[22px] bg-white/94 px-6 py-[22px] shadow-[0_24px_48px_-28px_rgba(30,62,106,0.55)] backdrop-blur-[10px] max-[560px]:static max-[560px]:shadow-[0_1px_3px_rgba(27,54,93,0.08)]">
            <div className="flex items-center gap-3.5">
              <span className="flex">
                {[
                  ["[A]", "#26497a", "#ffffff"],
                  ["[N]", "#2f5a8f", "#ffffff"],
                  ["[R]", "#9fc3e6", "#26497a"],
                ].map(([t, bg, ink], i) => (
                  <span key={t} className={`flex h-[38px] w-[38px] items-center justify-center rounded-full text-[13px] font-semibold shadow-[0_0_0_3px_#ffffff] ${i ? "-ml-2.5" : ""}`} style={{ background: bg, color: ink }}>
                    {t}
                  </span>
                ))}
              </span>
              <span className="flex flex-col gap-0.5">
                <span className="text-base font-semibold">Talk to our care team</span>
                <span className="flex items-center gap-1.5 text-[13px] font-semibold text-sage">
                  <span className="h-[7px] w-[7px] rounded-full bg-sage" />
                  Real people · [Mon–Sat, 10am–7pm]
                </span>
              </span>
            </div>
            <a
              href={wa ?? "/contact#whatsapp"}
              target={wa ? "_blank" : undefined}
              rel="noopener noreferrer"
              className="flex items-center justify-center gap-2.5 rounded-full bg-ink px-[22px] py-3.5 text-sm font-semibold text-white hover:bg-ink-hover hover:text-white"
            >
              Ask us on WhatsApp
            </a>
          </div>
        </Reveal>
        <div className="flex flex-col gap-3">
          {faqs.map((f, i) => {
            const on = open === i;
            return (
              <div
                key={i}
                className={`rounded-[22px] border border-line transition-[background,box-shadow] duration-[400ms] ${!all && i >= 4 ? "max-[560px]:hidden" : ""}`}
                style={{ background: on ? "#ffffff" : "#f3f6fa", boxShadow: on ? "0 1px 0 rgba(27,54,93,0.05),0 30px 60px -40px rgba(27,54,93,0.4)" : "none" }}
              >
                <button
                  type="button"
                  onClick={() => setOpen(on ? -1 : i)}
                  aria-expanded={on}
                  className="grid w-full cursor-pointer grid-cols-[minmax(0,1fr)_36px] items-center gap-4 border-0 bg-transparent px-[clamp(20px,2.4vw,28px)] py-[clamp(20px,2.2vw,26px)] text-left text-[clamp(17px,1.4vw,19px)] leading-[1.35] font-medium text-ink max-[560px]:text-[15px]"
                >
                  <span className="text-pretty">{f.q}</span>
                  <span
                    className="flex h-9 w-9 items-center justify-center rounded-full transition-[transform,background,color] duration-500 ease-soft"
                    style={{ background: on ? "#26497a" : "#ffffff", color: on ? "#ffffff" : "#26497a", transform: on ? "rotate(45deg)" : "none" }}
                  >
                    <svg width={12} height={12} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.4} strokeLinecap="round" aria-hidden="true">
                      <path d="M12 5v14M5 12h14" />
                    </svg>
                  </span>
                </button>
                <div className="grid transition-[grid-template-rows] duration-500 ease-soft" style={{ gridTemplateRows: on ? "1fr" : "0fr" }}>
                  <div className="min-h-0 overflow-hidden">
                    <div className="flex flex-col gap-3.5 px-[clamp(20px,2.4vw,28px)] pb-[clamp(22px,2.4vw,28px)] transition-opacity duration-500" style={{ opacity: on ? 1 : 0 }}>
                      <p className="m-0 max-w-[600px] text-base leading-[1.65] text-pretty text-ink-body max-[560px]:text-[14.5px]">{f.a}</p>
                      <span className="flex items-center gap-2 text-[13px] font-semibold text-[#6d87a8]">
                        <span className="flex h-[22px] w-[22px] items-center justify-center rounded-full bg-ink text-[9px] font-bold tracking-[0.06em] text-white">V</span>
                        Answered by VYTAE Care
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
          {!all && faqs.length > 4 && (
            <button
              type="button"
              onClick={() => setAll(true)}
              className="hidden cursor-pointer self-start rounded-full border border-ink bg-white px-[18px] py-2.5 text-sm font-semibold text-ink max-[560px]:inline-flex"
            >
              Show all {faqs.length} questions
            </button>
          )}
        </div>
      </div>
    </section>
  );
}

function Range({ product, catalog }: { product: Product; catalog: Product[] }) {
  const cart = useSavedCartStore();
  const [done, setDone] = useState<Record<string, boolean>>({});
  const others = catalog.filter((p) => p.handle !== product.handle);
  if (others.length === 0) return null;
  return (
    <section id="range" data-screen-label="Explore the range" className={`${WRAP} ${SECTION_PAD}`}>
      <div className="mb-7 flex flex-wrap items-end justify-between gap-4 max-[560px]:mb-5">
        <div className="flex flex-col gap-3">
          <Eyebrow>The VYTAE range</Eyebrow>
          <Reveal as="h2" className={H2}>
            Explore the rest of our range
          </Reveal>
        </div>
        <Link to="/shop" className="border-b border-ink pb-0.5 text-sm font-semibold">
          Shop all →
        </Link>
      </div>
      <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,420px),1fr))] gap-4 max-[560px]:gap-3">
        {others.map((o) => {
          const added = done[o.handle];
          const href = `/products/${o.handle}`;
          return (
            <Reveal key={o.handle} className="grid grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] overflow-hidden rounded-[22px] border border-line bg-white shadow-[0_30px_60px_-44px_rgba(27,54,93,0.45)] max-[560px]:grid-cols-[112px_minmax(0,1fr)] max-[560px]:shadow-[0_1px_3px_rgba(27,54,93,0.08)]">
              <Link to={href} aria-label={o.name} className="relative block min-h-full bg-frost max-[560px]:aspect-auto">
                <img src={sizedImage(o.images[0], 640)} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover" />
              </Link>
              <div className="flex flex-col gap-2.5 p-[clamp(20px,2.4vw,28px)] max-[560px]:gap-1.5 max-[560px]:p-4">
                <span className="text-xs font-bold tracking-[0.1em] text-[#4f6b8f] uppercase max-[560px]:text-[10px]">{o.sub}</span>
                <Link to={href} className="text-[clamp(22px,2vw,28px)] leading-[1.1] tracking-[-0.02em] max-[560px]:text-xl">
                  {o.name}
                </Link>
                <span className="text-[15px] leading-[1.55] text-pretty text-ink-body max-[560px]:text-[13px]">{o.pdp.tagline}</span>
                <span className="mt-auto pt-2 text-lg font-bold tabular-nums">{inr(o.price)}</span>
                <span className="flex flex-wrap gap-2">
                  <Link to={href} className={`${PRIMARY_LINK} h-11 flex-auto px-[18px] max-[560px]:h-[38px] max-[560px]:px-3 max-[560px]:text-[13px]`}>
                    View product
                  </Link>
                  <button
                    type="button"
                    onClick={() => {
                      void addToBag(cart, o.handle, 1);
                      setDone((s) => ({ ...s, [o.handle]: true }));
                    }}
                    aria-label={`Add ${o.name} to bag`}
                    className="h-11 flex-none cursor-pointer rounded-full border-[1.5px] px-4 text-[13px] font-bold whitespace-nowrap max-[560px]:h-[38px] max-[560px]:px-3"
                    style={added ? { background: "#dcfce7", color: "#166534", borderColor: "#86efac" } : { background: "#ffffff", color: "#26497a", borderColor: "#26497a" }}
                  >
                    {added ? "Added ✓" : "+ Add"}
                  </button>
                </span>
              </div>
            </Reveal>
          );
        })}
      </div>
    </section>
  );
}

// Slides up once the buy box's buttons scroll away, and gets out of the way at the footer.
function StickyBar({ product, onAdd, added }: { product: Product; onAdd: () => void; added: boolean }) {
  const checkout = useCheckout();
  const [show, setShow] = useState(false);
  useEffect(() => {
    const update = () => {
      const cta = document.getElementById("buy-cta");
      const footer = document.querySelector("footer");
      const past = cta !== null && cta.getBoundingClientRect().bottom < 0;
      const atFooter = footer !== null && footer.getBoundingClientRect().top < window.innerHeight;
      setShow(past && !atFooter);
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, []);
  return (
    <div
      role="region"
      aria-label="Buy this product"
      data-buybar={show ? "on" : "off"}
      inert={!show}
      className="fixed inset-x-0 bottom-0 z-[45] bg-white/96 pb-[env(safe-area-inset-bottom)] shadow-[0_-1px_0_#dde7f2,0_-16px_32px_-24px_rgba(27,54,93,0.35)] backdrop-blur-[12px] transition-[transform,opacity] duration-[450ms] ease-soft"
      style={{ transform: show ? "none" : "translateY(100%)", opacity: show ? 1 : 0 }}
    >
      <div className={`${WRAP} flex h-[72px] items-center justify-between gap-4 max-[560px]:gap-2.5`}>
        <span className="flex min-w-0 items-center gap-3">
          <span className="relative h-11 w-11 flex-none overflow-hidden rounded-[10px] bg-frost max-[720px]:hidden">
            <img src={sizedImage(product.images[0], 120)} alt="" className="absolute inset-0 h-full w-full object-cover" />
          </span>
          <span className="flex min-w-0 flex-col gap-0.5">
            <span className="truncate text-base font-semibold max-[560px]:text-[15px]">{product.name}</span>
            <span className="flex items-center gap-1.5 text-xs whitespace-nowrap text-ink-body">
              <span aria-hidden="true" className="tracking-[1px] text-ink max-[400px]:hidden">
                ★★★★★
              </span>
              <span className="max-[560px]:hidden">One-time purchase</span>
              <span className="hidden font-bold text-ink tabular-nums max-[560px]:inline">{inr(product.price)}</span>
            </span>
          </span>
        </span>
        <span className="flex flex-none items-center gap-3.5 max-[560px]:gap-2">
          <span className="text-[17px] font-bold tabular-nums max-[560px]:hidden">{inr(product.price)}</span>
          <button
            type="button"
            onClick={onAdd}
            className="h-[46px] cursor-pointer rounded-full border-[1.5px] border-ink bg-white px-[clamp(14px,2vw,24px)] text-sm font-semibold whitespace-nowrap text-ink transition-colors hover:bg-frost max-[560px]:h-11"
          >
            {added ? "Added ✓" : "Add to Bag"}
          </button>
          <button
            type="button"
            onClick={() => checkout.buyNow(product.handle, 1)}
            className="h-[46px] cursor-pointer rounded-full border-0 bg-[linear-gradient(180deg,#24497a_0%,#26497a_100%)] px-[clamp(14px,2.4vw,32px)] text-sm font-semibold whitespace-nowrap text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.2),0_12px_24px_-14px_rgba(30,62,106,0.7)] hover:bg-none hover:bg-ink-hover max-[560px]:h-11"
          >
            Buy now
          </button>
        </span>
      </div>
    </div>
  );
}

export function ProductPage({ product, catalog, posts }: { product: Product; catalog: Product[]; posts: Post[] }) {
  const cart = useSavedCartStore();
  const [added, setAdded] = useState(false);
  const add = () => {
    void addToBag(cart, product.handle, 1);
    setAdded(true);
  };
  return (
    <>
      <BuyBox product={product} catalog={catalog} onAdd={add} added={added} />
      <FreeFrom words={product.pdp.freeFrom} />
      <ReviewsSection product={product} />
      <DidYouKnow product={product} />
      <Benefits product={product} />
      <Articles product={product} posts={posts} />
      <Compare product={product} />
      <Journey product={product} />
      <Faq product={product} />
      <Range product={product} catalog={catalog} />
      <StickyBar product={product} onAdd={add} added={added} />
    </>
  );
}
