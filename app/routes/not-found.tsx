import { Link } from "react-router";
import { SiteShell } from "../components/layout/SiteShell";
import { Eyebrow } from "../components/ui/Eyebrow";

export function meta() {
  return [{ title: "Page not found | VYTAE" }, { name: "robots", content: "noindex" }];
}

const LINKS = [
  { label: "Shop all products", note: "Night Onset, Rest Well and The Sleep Ritual", to: "/shop" },
  { label: "Our science", note: "Ingredient notes and the research behind them", to: "/science" },
  { label: "Check a Batch Passport", note: "See what your batch went through", to: "/batch" },
  { label: "Talk to us", note: "Questions about an order or a product", to: "/contact" },
];

export default function NotFound() {
  return (
    <SiteShell variant="solid">
      <section
        data-screen-label="Not found"
        className="mx-auto flex max-w-[1320px] flex-col items-center px-[clamp(20px,3vw,40px)] pt-[clamp(56px,8vw,112px)] pb-[clamp(72px,9vw,128px)] text-center"
      >
        <Eyebrow>Error 404</Eyebrow>
        <span
          aria-hidden="true"
          className="mt-4 bg-[linear-gradient(180deg,#26497a_0%,#a9c2df_100%)] bg-clip-text text-[clamp(120px,22vw,300px)] leading-[0.9] font-normal tracking-[-0.05em] text-transparent select-none"
        >
          404
        </span>
        <h1 className="m-0 mt-2 text-[clamp(32px,4.4vw,60px)] leading-[1.04] font-normal tracking-[-0.03em] text-balance">
          This page is off the shelf.
        </h1>
        <p className="m-0 mt-4 max-w-[460px] text-base leading-[1.6] text-ink-soft text-pretty">
          The page you were looking for doesn’t exist or has moved. Here is where most people are headed.
        </p>
        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <Link to="/" className="rounded-full bg-ink px-7 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-ink-hover">
            Back to home
          </Link>
          <Link
            to="/shop"
            className="rounded-full border border-ink px-7 py-[13px] text-sm font-semibold text-ink transition-colors hover:bg-frost"
          >
            Shop VYTAE
          </Link>
        </div>

        <ul className="m-0 mt-[clamp(40px,5vw,64px)] grid w-full max-w-[920px] list-none grid-cols-[repeat(auto-fit,minmax(min(100%,200px),1fr))] gap-3 p-0 text-left">
          {LINKS.map((item) => (
            <li key={item.to}>
              <Link
                to={item.to}
                className="flex h-full flex-col gap-1.5 rounded-[20px] border border-line bg-white p-5 shadow-[0_24px_48px_-36px_rgba(27,54,93,0.3)] transition-colors hover:bg-frost"
              >
                <span className="text-[15px] font-semibold text-ink">{item.label} →</span>
                <span className="text-[13px] leading-[1.5] text-ink-soft">{item.note}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </SiteShell>
  );
}
