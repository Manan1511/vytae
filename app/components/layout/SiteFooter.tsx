import { Link } from "react-router";
import { useSection } from "../../lib/content";
import { whatsappUrl } from "../../lib/whatsapp";
import { BRAND_PATHS } from "../ui/brand";
import { Fill, Stroke } from "../ui/icons";

const SOCIAL_LINK_CLASS =
  "flex h-9 w-9 items-center justify-center rounded-full border border-[rgba(255,255,255,0.3)] text-white transition-colors duration-[250ms] hover:border-[rgba(255,255,255,0.6)] hover:bg-[rgba(255,255,255,0.08)]";

const FOOTER_LINK_CLASS =
  "flex items-center gap-2 text-sm text-[rgba(255,255,255,0.92)] hover:text-white hover:underline hover:underline-offset-4";

type FooterLink = { label: string; to: string; whatsapp?: boolean };

const COLUMNS: { title: string; links: FooterLink[] }[] = [
  {
    title: "Shop",
    links: [
      { label: "All products", to: "/shop" },
      { label: "Night Onset", to: "/products/night-reset" },
      { label: "Rest Well", to: "/products/rest-well" },
      { label: "The Sleep Ritual", to: "/products/sleep-ritual" },
    ],
  },
  {
    title: "Learn",
    links: [
      { label: "Our science", to: "/science" },
      { label: "Articles", to: "/science" },
      { label: "Batch Passport", to: "/batch" },
    ],
  },
  {
    title: "Company",
    links: [
      { label: "About VYTAE", to: "/about" },
      { label: "Contact us", to: "/contact" },
    ],
  },
  {
    title: "Support",
    links: [
      { label: "FAQs", to: "/contact#faq" },
      { label: "Shipping & returns", to: "/policies/refund" },
      { label: "My account", to: "/account" },
      { label: "WhatsApp", to: "/contact#whatsapp", whatsapp: true },
    ],
  },
];

const LEGAL = [
  { label: "Privacy Policy", to: "/policies/privacy" },
  { label: "Terms", to: "/policies/terms" },
  { label: "Refund Policy", to: "/policies/refund" },
];

function FooterItem({ link }: { link: FooterLink }) {
  if (!link.whatsapp) {
    return (
      <Link to={link.to} className={FOOTER_LINK_CLASS}>
        {link.label}
      </Link>
    );
  }
  const href = whatsappUrl("Hi VYTAE, I have a question.");
  const icon = <Fill size={15} d={BRAND_PATHS.whatsapp} className="shrink-0" />;
  if (href) {
    return (
      <a href={href} target="_blank" rel="noopener noreferrer" className={FOOTER_LINK_CLASS}>
        {icon}
        {link.label}
      </a>
    );
  }
  return (
    <Link to={link.to} className={FOOTER_LINK_CLASS}>
      {icon}
      {link.label}
    </Link>
  );
}

export function SiteFooter() {
  const footer = useSection("footer");
  const settings = useSection("settings");
  const social = [
    { label: "Instagram", href: settings.instagram },
    { label: "X", href: settings.x },
    { label: "LinkedIn", href: settings.linkedin },
  ];
  return (
    <footer className="bg-footer text-white">
      <div className="mx-auto max-w-[1160px] px-[clamp(20px,3vw,40px)] pt-[clamp(44px,5vw,60px)]">
        <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,280px),1fr))] gap-x-[clamp(36px,5vw,80px)] gap-y-8">
          <div className="flex max-w-[300px] flex-col gap-[18px]">
            <Link to="/" aria-label="VYTAE home" className="flex self-start">
              <img src="/assets/vytae-logo-white.svg" alt="VYTAE" width={92} height={25} className="h-[34px] w-auto" />
            </Link>
            <p className="m-0 text-[13px] leading-[1.6] text-[rgba(255,255,255,0.78)]">
              {footer.tagline}
            </p>
            <div className="flex gap-2 pt-1">
              <a href={social[0].href || "#"} aria-label="Instagram" target={social[0].href ? "_blank" : undefined} rel="noopener noreferrer" className={SOCIAL_LINK_CLASS}>
                <Stroke size={14} strokeWidth={1.7}>
                  <path d={BRAND_PATHS.instagram} />
                </Stroke>
              </a>
              <a href={social[1].href || "#"} aria-label="X" target={social[1].href ? "_blank" : undefined} rel="noopener noreferrer" className={SOCIAL_LINK_CLASS}>
                <Stroke size={14} strokeWidth={1.7}>
                  <path d="M5 5l14 14M19 5L5 19" />
                </Stroke>
              </a>
              <a href={social[2].href || "#"} aria-label="LinkedIn" target={social[2].href ? "_blank" : undefined} rel="noopener noreferrer" className={SOCIAL_LINK_CLASS}>
                <Stroke size={14} strokeWidth={1.7}>
                  <path d={BRAND_PATHS.linkedin} />
                </Stroke>
              </a>
            </div>
          </div>

          <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,130px),1fr))] gap-x-6 gap-y-8">
            {COLUMNS.map((col) => (
              <div key={col.title} className="flex flex-col gap-[10px]">
                <span className="mb-1.5 text-[10px] font-semibold tracking-[0.22em] text-[#bcd0e8] uppercase">
                  {col.title}
                </span>
                {col.links.map((link) => (
                  <FooterItem key={link.label} link={link} />
                ))}
              </div>
            ))}
          </div>
        </div>

        <p className="mt-[clamp(32px,4vw,44px)] mb-0 max-w-[820px] text-[11px] leading-[1.7] text-[rgba(255,255,255,0.6)] text-pretty">
          {footer.disclaimer}
        </p>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-[rgba(255,255,255,0.12)] pt-4 pb-5 text-xs text-[rgba(255,255,255,0.66)]">
          <span className="whitespace-nowrap">© 2026 VYTAE. All rights reserved.</span>
          <div className="flex flex-wrap gap-x-[22px] gap-y-2">
            {LEGAL.map((l) => (
              <Link key={l.to} to={l.to} className="whitespace-nowrap text-[rgba(255,255,255,0.66)] hover:text-white">
                {l.label}
              </Link>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}
