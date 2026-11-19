// Search and social metadata. Pages are prerendered, so this metadata is in the HTML that search engines read.
// Canonical links, Open Graph URLs and JSON-LD URLs need the public site address, which is VITE_SITE_URL.
import type { Product } from "../content/products";

const SITE_URL = (import.meta.env.VITE_SITE_URL ?? "").trim().replace(/\/+$/, "");

export function absoluteUrl(path: string): string {
  return `${SITE_URL}${path}`;
}

// Shopify images are already absolute. The design's local assets are made absolute with the site address.
function absoluteImage(src: string): string {
  return /^https?:\/\//.test(src) ? src : absoluteUrl(src);
}

// The VYTAE logo on brand blue, 1200x630. Pages without a picture of their own share it.
const LOGO_IMAGE = "/assets/og-logo.png";
const LOGO_ALT = "VYTAE · Life, Absorbed.";

type MetaInput = {
  title: string;
  description: string;
  path: string;
  image?: string;
  type?: "website" | "product" | "article";
  jsonLd?: object[];
  noindex?: boolean;
};

// Route meta for React Router. Every route returns this, so canonical, Open Graph and JSON-LD stay consistent.
export function seoMeta(input: MetaInput): Record<string, unknown>[] {
  const url = SITE_URL ? absoluteUrl(input.path) : undefined;
  const image = SITE_URL ? absoluteImage(input.image ?? LOGO_IMAGE) : undefined;
  const isLogo = !input.image;
  return [
    { title: input.title },
    { name: "description", content: input.description },
    { property: "og:site_name", content: "VYTAE" },
    { property: "og:locale", content: "en_IN" },
    { property: "og:title", content: input.title },
    { property: "og:description", content: input.description },
    { property: "og:type", content: input.type ?? "website" },
    ...(url ? [{ property: "og:url", content: url }, { tagName: "link", rel: "canonical", href: url }] : []),
    ...(image
      ? [
          { property: "og:image", content: image },
          ...(isLogo
            ? [
                { property: "og:image:width", content: "1200" },
                { property: "og:image:height", content: "630" },
                { property: "og:image:alt", content: LOGO_ALT },
              ]
            : []),
          { name: "twitter:image", content: image },
        ]
      : []),
    { name: "twitter:card", content: image ? "summary_large_image" : "summary" },
    { name: "twitter:title", content: input.title },
    { name: "twitter:description", content: input.description },
    ...(input.noindex ? [{ name: "robots", content: "noindex" }] : []),
    ...(input.jsonLd ?? []).map((data) => ({ "script:ld+json": data })),
  ];
}

const CONTEXT = "https://schema.org";

export function organizationLd() {
  return {
    "@context": CONTEXT,
    "@type": "Organization",
    name: "VYTAE",
    ...(SITE_URL ? { url: SITE_URL, logo: absoluteUrl("/assets/vytae-logo-black.svg") } : {}),
  };
}

export function websiteLd() {
  return { "@context": CONTEXT, "@type": "WebSite", name: "VYTAE", ...(SITE_URL ? { url: SITE_URL } : {}) };
}

export function productLd(product: Product, path: string) {
  return {
    "@context": CONTEXT,
    "@type": "Product",
    name: product.name,
    description: product.sub,
    brand: { "@type": "Brand", name: "VYTAE" },
    image: product.images.map(absoluteImage),
    offers: {
      "@type": "Offer",
      priceCurrency: "INR",
      price: product.price.toFixed(2),
      url: SITE_URL ? absoluteUrl(path) : path,
    },
  };
}

export function faqLd(faqs: { q: string; a: string }[]) {
  return {
    "@context": CONTEXT,
    "@type": "FAQPage",
    mainEntity: faqs.map((faq) => ({
      "@type": "Question",
      name: faq.q,
      acceptedAnswer: { "@type": "Answer", text: faq.a },
    })),
  };
}

export function breadcrumbLd(items: { name: string; path: string }[]) {
  return {
    "@context": CONTEXT,
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: SITE_URL ? absoluteUrl(item.path) : item.path,
    })),
  };
}

export function articleLd(post: { title: string; desc: string; image: string }, path: string) {
  return {
    "@context": CONTEXT,
    "@type": "Article",
    headline: post.title,
    description: post.desc,
    ...(post.image ? { image: absoluteImage(post.image) } : {}),
    author: { "@type": "Organization", name: "VYTAE" },
    publisher: { "@type": "Organization", name: "VYTAE" },
    mainEntityOfPage: SITE_URL ? absoluteUrl(path) : path,
  };
}
