// Forms for the admin's other content: products, batch passports, articles and policies. Sections are in sections.ts.
// Each kind converts between what is stored in Shopify and what the form edits, when the two differ.
import { emptyProductPage, type ProductPage } from "./productPage.ts";
import type { Field } from "./schema";

const lines = (key: string, label: string, help?: string): Field => ({ type: "strings", key, label, help });

const STAT: Field[] = [
  { type: "text", key: "v", label: "Value" },
  { type: "text", key: "l", label: "Label" },
  { type: "boolean", key: "green", label: "Show in green" },
];
const CHECK: Field[] = [
  { type: "text", key: "p", label: "Test" },
  { type: "text", key: "s", label: "Specification" },
  { type: "text", key: "v", label: "Result" },
];
const stage = (key: string, label: string): Field => ({
  type: "group",
  key,
  label,
  fields: [
    { type: "list", key: "stats", label: "Headline numbers", itemLabel: "v", max: 4, item: STAT },
    { type: "list", key: "rows", label: "Test results", itemLabel: "p", max: 20, item: CHECK },
  ],
});

export const BATCH_FIELDS: Field[] = [
  { type: "select", key: "key", label: "Product", options: ["rest-well", "night-reset", "sleep-ritual"] },
  { type: "text", key: "product", label: "Product name shown" },
  { type: "text", key: "sub", label: "Line under the name" },
  { type: "text", key: "rmid", label: "Raw material ID" },
  {
    type: "list",
    key: "fields",
    label: "Pack details",
    itemLabel: "label",
    max: 8,
    item: [
      { type: "text", key: "label", label: "Label" },
      { type: "text", key: "value", label: "Value" },
    ],
  },
  stage("stage1", "Stage 1: ingredient testing"),
  stage("stage3", "Stage 3: finished product testing"),
  {
    type: "list",
    key: "certs",
    label: "Manufacturing certifications",
    itemLabel: "k",
    max: 10,
    item: [
      { type: "text", key: "k", label: "Short name" },
      { type: "text", key: "t", label: "Title" },
      { type: "textarea", key: "d", label: "Text" },
    ],
  },
];

// Batch records store pack details as [label, value] pairs. The form edits them as rows.
export function batchToForm(record: Record<string, unknown>): Record<string, unknown> {
  const pairs = Array.isArray(record.fields) ? (record.fields as [string, string][]) : [];
  return { ...record, fields: pairs.map(([label, value]) => ({ label, value })) };
}
export function batchFromForm(form: Record<string, unknown>): Record<string, unknown> {
  const rows = (form.fields as { label: string; value: string }[]) ?? [];
  return { ...form, fields: rows.map((r) => [r.label, r.value]) };
}

export const PRODUCT_FIELDS: Field[] = [
  {
    type: "group",
    key: "card",
    label: "Shop card",
    fields: [
      { type: "text", key: "format", label: "Format", help: "e.g. Capsule or Sachet." },
      { type: "text", key: "cardStep", label: "Step label" },
      { type: "textarea", key: "short", label: "Short description" },
      { type: "text", key: "searchTerms", label: "Search words", optional: true, help: "Ingredients and other words shoppers search for." },
    ],
  },
  {
    type: "group",
    key: "home",
    label: "Home page card",
    fields: [
      { type: "text", key: "moment", label: "Badge" },
      { type: "textarea", key: "desc", label: "Text" },
      lines("specs", "Ingredient pills"),
      { type: "text", key: "tag", label: "Format tag" },
      { type: "image", key: "image", label: "Image" },
    ],
  },
  {
    type: "group",
    key: "page",
    label: "Subtitle",
    fields: [{ type: "text", key: "sub", label: "Subtitle", help: "Shown on the range cards and used as the page description for search engines." }],
  },
  {
    type: "group",
    key: "pdp",
    label: "Product page",
    help: "Price, name and photos come from Shopify. Bracketed text like [X] is a placeholder.",
    fields: [
      {
        type: "group",
        key: "top",
        label: "Top of the page",
        fields: [
          { type: "text", key: "form", label: "Pill above the name", optional: true },
          { type: "text", key: "tagline", label: "Tagline", help: "Used when this product is suggested on other pages." },
          { type: "textarea", key: "promise", label: "Bold line under the price" },
          { type: "textarea", key: "promise2", label: "Text under it", optional: true },
          lines("metaChips", "Pack facts", "e.g. 60 capsules, 30 servings. Phones show them as figures."),
          lines("freeLine", "Ticks (up to four)"),
          { type: "text", key: "perDay", label: "Cost per day", optional: true, help: "e.g. about ₹37 a day." },
          { type: "text", key: "sub3", label: "3-month plan price per month", optional: true, help: "Plans are shown as coming soon." },
          { type: "text", key: "sub6", label: "6-month plan price per month", optional: true },
        ],
      },
      {
        type: "group",
        key: "details",
        label: "Ingredients, how to take, storage",
        fields: [
          { type: "textarea", key: "ingredients", label: "Ingredients" },
          { type: "textarea", key: "how", label: "How to take" },
          { type: "textarea", key: "store", label: "Storage" },
        ],
      },
      lines("freeFrom", "Free-from strip", "Words shown crossed out, without “No”."),
      {
        type: "list",
        key: "reviews",
        label: "Reviews",
        itemLabel: "t",
        max: 12,
        help: "Use real customer reviews only.",
        item: [
          { type: "text", key: "t", label: "Title" },
          { type: "textarea", key: "q", label: "Quote" },
          { type: "text", key: "name", label: "Name" },
        ],
      },
      {
        type: "group",
        key: "dyk",
        label: "Did you know?",
        optional: true,
        help: "Wrap words in **double stars** to make them bold.",
        fields: [
          { type: "textarea", key: "p1", label: "First paragraph" },
          { type: "textarea", key: "p2", label: "Second paragraph", optional: true },
        ],
      },
      {
        type: "group",
        key: "benefits",
        label: "Benefit cards",
        optional: true,
        fields: [
          { type: "text", key: "eyebrow", label: "Small heading" },
          { type: "text", key: "title", label: "Heading" },
          {
            type: "list",
            key: "cards",
            label: "Cards",
            itemLabel: "t",
            max: 6,
            item: [
              { type: "select", key: "icon", label: "Icon", options: ["leaf", "moon", "pulse"] },
              { type: "text", key: "t", label: "Title" },
              { type: "textarea", key: "d", label: "Text" },
            ],
          },
        ],
      },
      lines("articles", "Science articles", "Article handles, e.g. magnesium-form. Up to four."),
      {
        type: "group",
        key: "compare",
        label: "Comparison table",
        fields: [
          { type: "text", key: "other", label: "Other column heading", help: "e.g. Typical magnesium*" },
          { type: "textarea", key: "lede", label: "Intro", optional: true },
          { type: "textarea", key: "note", label: "Footnote", optional: true },
          {
            type: "list",
            key: "rows",
            label: "Rows",
            itemLabel: "t",
            max: 10,
            item: [
              { type: "text", key: "t", label: "Feature" },
              { type: "text", key: "yes", label: "VYTAE column", optional: true, help: "Leave empty for a tick." },
              { type: "text", key: "alt", label: "Other column", optional: true, help: "Leave empty for a cross." },
            ],
          },
        ],
      },
      {
        type: "group",
        key: "journey",
        label: "Journey, stage 1",
        fields: [
          { type: "text", key: "source", label: "What is sourced", help: "e.g. Magnesium bisglycinate" },
          lines("srcTags", "Tests"),
        ],
      },
      {
        type: "group",
        key: "pairing",
        label: "Better together",
        fields: [
          lines("pairs", "Suggested products", "Product handles, e.g. night-reset. Leave empty to hide the box."),
          { type: "textarea", key: "pairLede", label: "Text in the box", optional: true },
          { type: "text", key: "pairRole", label: "How this product is described when suggested", optional: true },
        ],
      },
    ],
  },
  {
    type: "list",
    key: "faqs",
    label: "FAQs",
    itemLabel: "q",
    max: 20,
    item: [
      { type: "text", key: "q", label: "Question" },
      { type: "textarea", key: "a", label: "Answer" },
    ],
  },
];

// Product content is one flat JSON object on the product, with the page copy under pdp. The form groups both into panels.
const PRODUCT_GROUPS: Record<string, string[]> = {
  card: ["format", "cardStep", "short", "searchTerms"],
  page: ["sub"],
};
const PDP_GROUPS: Record<string, string[]> = {
  top: ["form", "tagline", "promise", "promise2", "metaChips", "freeLine", "perDay", "sub3", "sub6"],
  details: ["ingredients", "how", "store"],
  journey: ["source", "srcTags"],
  pairing: ["pairs", "pairLede", "pairRole"],
};

export function productToForm(content: Record<string, unknown>): Record<string, unknown> {
  const form: Record<string, unknown> = { home: content.home ?? {}, faqs: content.faqs ?? [] };
  for (const [group, keys] of Object.entries(PRODUCT_GROUPS)) {
    form[group] = Object.fromEntries(keys.map((k) => [k, content[k] ?? ""]));
  }
  const pdp = { ...emptyProductPage(), ...(content.pdp as Partial<ProductPage> | undefined) } as unknown as Record<string, unknown>;
  const formPdp: Record<string, unknown> = {};
  const grouped = new Set(Object.values(PDP_GROUPS).flat());
  for (const [group, keys] of Object.entries(PDP_GROUPS)) formPdp[group] = Object.fromEntries(keys.map((k) => [k, pdp[k]]));
  for (const [k, v] of Object.entries(pdp)) if (!grouped.has(k)) formPdp[k] = v;
  form.pdp = formPdp;
  return form;
}
export function productFromForm(form: Record<string, unknown>): Record<string, unknown> {
  const out: Record<string, unknown> = { home: form.home, faqs: form.faqs };
  for (const group of Object.keys(PRODUCT_GROUPS)) Object.assign(out, form[group] as Record<string, unknown>);
  const formPdp = { ...(form.pdp as Record<string, unknown>) };
  const pdp: Record<string, unknown> = {};
  for (const group of Object.keys(PDP_GROUPS)) {
    Object.assign(pdp, formPdp[group] as Record<string, unknown>);
    delete formPdp[group];
  }
  out.pdp = { ...pdp, ...formPdp };
  return out;
}

export const ARTICLE_FIELDS: Field[] = [
  { type: "text", key: "title", label: "Title" },
  { type: "textarea", key: "summary", label: "Summary", help: "Shown on article cards." },
  { type: "text", key: "category", label: "Category", help: "e.g. Ingredients, Sleep, Quality." },
  { type: "text", key: "readTime", label: "Read time", help: "e.g. 4 min." },
  { type: "image", key: "image", label: "Cover image" },
  { type: "html", key: "body", label: "Article" },
];

export const POLICY_FIELDS: Field[] = [{ type: "html", key: "body", label: "Policy text" }];

export const POLICY_KEYS = { privacy: "PRIVACY_POLICY", refund: "REFUND_POLICY", terms: "TERMS_OF_SERVICE" } as const;
export type PolicyKey = keyof typeof POLICY_KEYS;
