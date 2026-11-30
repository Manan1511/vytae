// Forms for the admin's other content: products, batch passports, articles and policies. Sections are in sections.ts.
// Each kind converts between what is stored in Shopify and what the form edits, when the two differ.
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

const STUDY: Field[] = [
  { type: "text", key: "who", label: "Who was studied" },
  lines("tags", "Tags"),
  { type: "textarea", key: "d", label: "Finding" },
];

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
    label: "Product page: top",
    fields: [
      { type: "text", key: "step", label: "Step label" },
      { type: "text", key: "eyebrow", label: "Small heading" },
      { type: "text", key: "sub", label: "Subtitle" },
      { type: "textarea", key: "verify", label: "Verification line" },
      lines("meta", "Pack facts", "e.g. 60 capsules, 30 servings."),
      { type: "text", key: "supply", label: "Supply line" },
      lines("points", "Ticks under the buttons"),
      lines("benefits", "Benefit tiles under the gallery"),
      { type: "text", key: "exploreLabel", label: "Explore link label" },
      { type: "text", key: "exploreHref", label: "Explore link target", help: "#why, #science or #proof." },
    ],
  },
  {
    type: "group",
    key: "whySection",
    label: "Why section",
    fields: [
      { type: "text", key: "whyTitle", label: "Heading" },
      { type: "textarea", key: "whyLede", label: "Intro" },
      {
        type: "list",
        key: "why",
        label: "Reasons",
        itemLabel: "t",
        max: 8,
        item: [
          { type: "text", key: "t", label: "Title" },
          { type: "textarea", key: "d", label: "Text" },
          { type: "image", key: "img", label: "Image" },
        ],
      },
    ],
  },
  {
    type: "group",
    key: "science",
    label: "Science section",
    optional: true,
    help: "The product page shows the heading and intro, with a button to the science page. The other fields are kept but not shown. Switch off to hide the section.",
    fields: [
      { type: "text", key: "title", label: "Heading" },
      { type: "textarea", key: "lede", label: "Intro" },
      { type: "textarea", key: "take", label: "Our take" },
      { type: "textarea", key: "limit", label: "Limits of the evidence" },
      { type: "textarea", key: "refs", label: "References" },
      { type: "textarea", key: "note", label: "Note" },
      {
        type: "list",
        key: "cards",
        label: "Evidence cards",
        itemLabel: "k",
        max: 8,
        item: [
          { type: "text", key: "k", label: "Ingredient" },
          { type: "text", key: "dose", label: "Dose" },
          { type: "text", key: "t", label: "Title" },
          { type: "list", key: "studies", label: "Studies", itemLabel: "who", max: 8, item: STUDY },
          { type: "textarea", key: "ctx", label: "Context" },
        ],
      },
    ],
  },
  {
    type: "group",
    key: "more",
    label: "Proof, pairs and reviews",
    fields: [
      { type: "textarea", key: "proof", label: "Batch Passport section text" },
      { type: "textarea", key: "pairBody", label: "Pairs well with: text" },
      {
        type: "list",
        key: "testimonials",
        label: "Product reviews",
        itemLabel: "q",
        max: 12,
        item: [
          { type: "textarea", key: "q", label: "Quote" },
          { type: "text", key: "product", label: "Product" },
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

// Product content is one flat JSON object on the product. The form groups it into panels.
const PRODUCT_GROUPS: Record<string, string[]> = {
  card: ["format", "cardStep", "short", "searchTerms"],
  page: ["step", "eyebrow", "sub", "verify", "meta", "supply", "points", "benefits", "exploreLabel", "exploreHref"],
  whySection: ["whyTitle", "whyLede", "why"],
  more: ["proof", "pairBody", "testimonials"],
};

export function productToForm(content: Record<string, unknown>): Record<string, unknown> {
  const form: Record<string, unknown> = { home: content.home ?? {}, science: content.science ?? null, faqs: content.faqs ?? [] };
  for (const [group, keys] of Object.entries(PRODUCT_GROUPS)) {
    form[group] = Object.fromEntries(keys.map((k) => [k, content[k] ?? (["meta", "points", "benefits", "why", "testimonials"].includes(k) ? [] : "")]));
  }
  return form;
}
export function productFromForm(form: Record<string, unknown>): Record<string, unknown> {
  const out: Record<string, unknown> = { home: form.home, science: form.science, faqs: form.faqs };
  for (const group of Object.keys(PRODUCT_GROUPS)) Object.assign(out, form[group] as Record<string, unknown>);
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
