// Where each kind of admin content lives in Shopify, and how drafts become live.
//   section, batch: site_content_draft (draft) and site_content (live) metaobjects, JSON in `data`.
//   product: vytae.content_draft (draft) and vytae.content (live) product metafields.
//   article: draft in site_content_draft "article-<handle>"; publishing writes the Shopify blog article.
//   policy: draft in site_content_draft "policy-<key>"; publishing writes the Shopify shop policy.
// Every write is checked against the kind's form fields first.
import { createHash } from "node:crypto";
import {
  ARTICLE_FIELDS,
  BATCH_FIELDS,
  POLICY_FIELDS,
  POLICY_KEYS,
  PRODUCT_FIELDS,
  batchFromForm,
  batchToForm,
  productFromForm,
  productToForm,
  type PolicyKey,
} from "../../../app/content/kinds.ts";
import { validate, type Field } from "../../../app/content/schema.ts";
import { SECTION_LIST, findSection } from "../../../app/content/sections.ts";
import { HttpError } from "./http.ts";
import { adminQuery } from "./shopify.ts";

export type Kind = "section" | "batch" | "product" | "article" | "policy";
export type Status = "live" | "draft" | "unpublished";
export type Item = { kind: Kind; id: string; title: string; group: string; status: Status; draft: unknown; live: unknown; version: string };

type UserErrors = { userErrors: { field?: string[]; message: string }[] };
function check(payload: UserErrors | undefined, what: string) {
  const errors = payload?.userErrors ?? [];
  if (errors.length) throw new HttpError(400, `${what}: ${errors.map((e) => e.message).join("; ")}`);
}

const parse = (value: string | null | undefined): unknown => {
  if (!value) return null;
  try {
    return JSON.parse(value);
  } catch {
    return null;
  }
};
// Key order differs between what the form sends and what was seeded, so compare with sorted keys.
function canonical(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(canonical);
  if (value && typeof value === "object") {
    return Object.fromEntries(Object.keys(value).sort().map((k) => [k, canonical((value as Record<string, unknown>)[k])]));
  }
  return value;
}
const same = (a: unknown, b: unknown) => JSON.stringify(canonical(a)) === JSON.stringify(canonical(b));
// A short fingerprint of the stored draft. Saves send it back, so two people editing at once cannot overwrite each other.
const versionOf = (draft: unknown) => createHash("sha256").update(JSON.stringify(draft ?? null)).digest("hex").slice(0, 16);
const statusOf = (draft: unknown, live: unknown): Status => (live === null || live === undefined ? "unpublished" : same(draft, live) ? "live" : "draft");

// ---- metaobject entries ----

type Entry = { handle: string; data: { value: string } | null };
const ENTRIES = `query($type: String!, $after: String) {
  metaobjects(type: $type, first: 250, after: $after) { nodes { handle data: field(key: "data") { value } } pageInfo { hasNextPage endCursor } }
}`;

async function allEntries(type: string): Promise<Map<string, unknown>> {
  const out = new Map<string, unknown>();
  let after: string | null = null;
  for (;;) {
    const res: { metaobjects: { nodes: Entry[]; pageInfo: { hasNextPage: boolean; endCursor: string } } } = await adminQuery(ENTRIES, { type, after });
    for (const n of res.metaobjects.nodes) out.set(n.handle, parse(n.data?.value));
    if (!res.metaobjects.pageInfo.hasNextPage) return out;
    after = res.metaobjects.pageInfo.endCursor;
  }
}

async function readEntry(type: string, handle: string): Promise<unknown> {
  const res = await adminQuery<{ metaobjectByHandle: { data: { value: string } | null } | null }>(
    `query($h: MetaobjectHandleInput!) { metaobjectByHandle(handle: $h) { data: field(key: "data") { value } } }`,
    { h: { type, handle } },
  );
  return parse(res.metaobjectByHandle?.data?.value);
}

async function writeEntry(type: string, handle: string, value: unknown): Promise<void> {
  const res = await adminQuery<{ metaobjectUpsert: UserErrors }>(
    `mutation($h: MetaobjectHandleInput!, $m: MetaobjectUpsertInput!) {
       metaobjectUpsert(handle: $h, metaobject: $m) { metaobject { id } userErrors { field message } }
     }`,
    { h: { type, handle }, m: { fields: [{ key: "data", value: JSON.stringify(value) }] } },
  );
  check(res.metaobjectUpsert, "Saving failed");
}

async function deleteEntry(type: string, handle: string): Promise<void> {
  const found = await adminQuery<{ metaobjectByHandle: { id: string } | null }>(
    `query($h: MetaobjectHandleInput!) { metaobjectByHandle(handle: $h) { id } }`,
    { h: { type, handle } },
  );
  if (!found.metaobjectByHandle) return;
  const res = await adminQuery<{ metaobjectDelete: UserErrors }>(
    `mutation($id: ID!) { metaobjectDelete(id: $id) { deletedId userErrors { field message } } }`,
    { id: found.metaobjectByHandle.id },
  );
  check(res.metaobjectDelete, "Deleting failed");
}

const DRAFT = "site_content_draft";
const LIVE = "site_content";
const BATCH_CODE = /^[a-z0-9]{4,24}$/;

// ---- products ----

type ProductNode = {
  id: string;
  handle: string;
  title: string;
  live: { value: string } | null;
  draft: { value: string } | null;
};
const PRODUCTS = `{ products(first: 100, sortKey: TITLE) { nodes { id handle title
  live: metafield(namespace: "vytae", key: "content") { value }
  draft: metafield(namespace: "vytae", key: "content_draft") { value } } } }`;

async function productNodes(): Promise<ProductNode[]> {
  return (await adminQuery<{ products: { nodes: ProductNode[] } }>(PRODUCTS)).products.nodes;
}

async function setProductContent(id: string, key: "content" | "content_draft", value: unknown): Promise<void> {
  const res = await adminQuery<{ metafieldsSet: UserErrors }>(
    `mutation($m: [MetafieldsSetInput!]!) { metafieldsSet(metafields: $m) { metafields { id } userErrors { field message } } }`,
    { m: [{ ownerId: id, namespace: "vytae", key, type: "json", value: JSON.stringify(value) }] },
  );
  check(res.metafieldsSet, "Saving failed");
}

// ---- articles ----

type ArticleNode = {
  id: string;
  handle: string;
  title: string;
  summary: string | null;
  body: string;
  tags: string[];
  isPublished: boolean;
  image: { url: string } | null;
  readTime: { value: string } | null;
};
const ARTICLES = `{ blogs(first: 5, query: "handle:science") { nodes { id articles(first: 100) { nodes {
  id handle title summary body tags isPublished image { url } readTime: metafield(namespace: "vytae", key: "read_time") { value } } } } } }`;

async function articleNodes(): Promise<ArticleNode[]> {
  const res = await adminQuery<{ blogs: { nodes: { articles: { nodes: ArticleNode[] } }[] } }>(ARTICLES);
  return res.blogs.nodes[0]?.articles.nodes ?? [];
}

const articleForm = (a: ArticleNode) => ({
  title: a.title,
  summary: a.summary ?? "",
  category: a.tags[0] ?? "",
  readTime: a.readTime?.value ?? "",
  image: a.image?.url ?? "",
  body: a.body,
});

// ---- policies ----

const POLICY_TITLES: Record<PolicyKey, string> = { privacy: "Privacy policy", refund: "Refund policy", terms: "Terms of service" };
const POLICY_QUERY = `{ shop { shopPolicies { type body } } }`;

async function livePolicies(): Promise<Record<string, string>> {
  const res = await adminQuery<{ shop: { shopPolicies: { type: string; body: string }[] } }>(POLICY_QUERY);
  return Object.fromEntries(res.shop.shopPolicies.map((p) => [p.type, p.body]));
}

// ---- listing ----

export async function listItems(): Promise<Item[]> {
  const [drafts, lives, products, articles, policies] = await Promise.all([
    allEntries(DRAFT),
    allEntries(LIVE),
    productNodes(),
    articleNodes(),
    livePolicies(),
  ]);
  const items: Item[] = [];
  for (const s of SECTION_LIST) {
    const live = lives.get(s.key) ?? null;
    const draft = drafts.get(s.key) ?? live ?? s.defaults;
    items.push({ kind: "section", id: s.key, title: s.title, group: s.group, status: statusOf(draft, live), draft, live, version: versionOf(drafts.get(s.key) ?? null) });
  }
  const batchHandles = new Set([...drafts.keys(), ...lives.keys()].filter((h) => h.startsWith("batch-")));
  for (const handle of [...batchHandles].sort()) {
    const live = lives.get(handle) ?? null;
    const draft = drafts.get(handle) ?? live;
    items.push({
      kind: "batch",
      id: handle.slice(6),
      title: handle.slice(6).toUpperCase(),
      group: "Batch passports",
      status: statusOf(draft, live),
      draft: draft ? batchToForm(draft as Record<string, unknown>) : null,
      live: live ? batchToForm(live as Record<string, unknown>) : null,
      version: versionOf(drafts.get(handle) ?? null),
    });
  }
  for (const p of products) {
    const liveRaw = parse(p.live?.value);
    const draftRaw = parse(p.draft?.value) ?? liveRaw;
    // Compared as forms, which fill in fields an older product may not have.
    const live = liveRaw ? productToForm(liveRaw as Record<string, unknown>) : null;
    const draft = draftRaw ? productToForm(draftRaw as Record<string, unknown>) : null;
    items.push({
      kind: "product",
      id: p.handle,
      title: p.title,
      group: "Products",
      status: statusOf(draft, live),
      draft,
      live,
      version: versionOf(parse(p.draft?.value)),
    });
  }
  for (const a of articles) {
    const live = a.isPublished ? articleForm(a) : null;
    const stored = drafts.get(`article-${a.handle}`);
    const draft = stored ?? articleForm(a);
    items.push({ kind: "article", id: a.handle, title: a.title, group: "Articles", status: statusOf(draft, live), draft, live, version: versionOf(stored ?? null) });
  }
  for (const key of Object.keys(POLICY_KEYS) as PolicyKey[]) {
    const body = policies[POLICY_KEYS[key]];
    const live = body ? { body } : null;
    const stored = drafts.get(`policy-${key}`);
    const draft = stored ?? live ?? { body: "" };
    items.push({ kind: "policy", id: key, title: POLICY_TITLES[key], group: "Policies", status: statusOf(draft, live), draft, live, version: versionOf(stored ?? null) });
  }
  return items;
}

// ---- writes ----

export function fieldsFor(kind: Kind, id: string): Field[] {
  switch (kind) {
    case "section": {
      const section = findSection(id);
      if (!section) throw new HttpError(404, "That section does not exist.");
      return section.fields;
    }
    case "batch":
      return BATCH_FIELDS;
    case "product":
      return PRODUCT_FIELDS;
    case "article":
      return ARTICLE_FIELDS;
    case "policy":
      if (!(id in POLICY_KEYS)) throw new HttpError(404, "That policy does not exist.");
      return POLICY_FIELDS;
  }
}

async function currentDraftRaw(kind: Kind, id: string): Promise<unknown> {
  switch (kind) {
    case "section":
      return readEntry(DRAFT, id);
    case "batch":
      return readEntry(DRAFT, `batch-${id}`);
    case "article":
      return readEntry(DRAFT, `article-${id}`);
    case "policy":
      return readEntry(DRAFT, `policy-${id}`);
    case "product": {
      const p = (await productNodes()).find((n) => n.handle === id);
      if (!p) throw new HttpError(404, "That product does not exist.");
      return parse(p.draft?.value);
    }
  }
}

function assertId(kind: Kind, id: string) {
  if (typeof id !== "string" || !/^[a-z0-9-]{1,80}$/.test(id)) throw new HttpError(400, "Unknown item.");
  if (kind === "batch" && !BATCH_CODE.test(id)) throw new HttpError(400, "Batch codes use letters and numbers only (4 to 24).");
}

export async function saveDraft(kind: Kind, id: string, form: unknown, version: string): Promise<string> {
  assertId(kind, id);
  const clean = validate(fieldsFor(kind, id), form);
  const stored = await currentDraftRaw(kind, id);
  if (versionOf(stored) !== version) throw new HttpError(409, "This was changed somewhere else since you opened it. Reload to see the latest, then make your edits again.");
  switch (kind) {
    case "section":
      await writeEntry(DRAFT, id, clean);
      break;
    case "batch":
      await writeEntry(DRAFT, `batch-${id}`, batchFromForm(clean));
      break;
    case "article":
      await writeEntry(DRAFT, `article-${id}`, clean);
      break;
    case "policy":
      await writeEntry(DRAFT, `policy-${id}`, clean);
      break;
    case "product": {
      const p = (await productNodes()).find((n) => n.handle === id)!;
      await setProductContent(p.id, "content_draft", productFromForm(clean));
      break;
    }
  }
  return versionOf(await currentDraftRaw(kind, id));
}

export async function publish(kind: Kind, id: string): Promise<void> {
  assertId(kind, id);
  switch (kind) {
    case "section":
    case "batch": {
      const handle = kind === "batch" ? `batch-${id}` : id;
      const draft = await readEntry(DRAFT, handle);
      if (!draft) throw new HttpError(400, "There is no draft to publish.");
      validate(fieldsFor(kind, id), kind === "batch" ? batchToForm(draft as Record<string, unknown>) : draft);
      await writeEntry(LIVE, handle, draft);
      return;
    }
    case "product": {
      const p = (await productNodes()).find((n) => n.handle === id);
      if (!p) throw new HttpError(404, "That product does not exist.");
      const draft = parse(p.draft?.value);
      if (!draft) throw new HttpError(400, "There is no draft to publish.");
      await setProductContent(p.id, "content", draft);
      return;
    }
    case "article": {
      const a = (await articleNodes()).find((n) => n.handle === id);
      if (!a) throw new HttpError(404, "That article does not exist.");
      const draft = ((await readEntry(DRAFT, `article-${id}`)) as Record<string, string> | null) ?? articleForm(a);
      const res = await adminQuery<{ articleUpdate: UserErrors }>(
        `mutation($id: ID!, $a: ArticleUpdateInput!) { articleUpdate(id: $id, article: $a) { article { id } userErrors { field message } } }`,
        {
          id: a.id,
          a: {
            title: draft.title,
            summary: draft.summary,
            body: draft.body,
            tags: draft.category ? [draft.category, ...a.tags.slice(1)] : a.tags.slice(1),
            isPublished: true,
            ...(draft.image && draft.image !== a.image?.url ? { image: { url: draft.image, altText: draft.title } } : {}),
            metafields: [{ namespace: "vytae", key: "read_time", type: "single_line_text_field", value: draft.readTime || "1 min" }],
          },
        },
      );
      check(res.articleUpdate, "Publishing failed");
      await writeEntry(DRAFT, `article-${id}`, draft);
      return;
    }
    case "policy": {
      const draft = (await readEntry(DRAFT, `policy-${id}`)) as { body: string } | null;
      if (!draft) throw new HttpError(400, "There is no draft to publish.");
      const res = await adminQuery<{ shopPolicyUpdate: UserErrors }>(
        `mutation($p: ShopPolicyInput!) { shopPolicyUpdate(shopPolicy: $p) { shopPolicy { id } userErrors { field message } } }`,
        { p: { type: POLICY_KEYS[id as PolicyKey], body: draft.body } },
      );
      check(res.shopPolicyUpdate, "Publishing failed");
      return;
    }
  }
}

// Throws the draft away so it matches what is live again.
export async function discard(kind: Kind, id: string): Promise<void> {
  assertId(kind, id);
  switch (kind) {
    case "section":
    case "batch": {
      const handle = kind === "batch" ? `batch-${id}` : id;
      const live = await readEntry(LIVE, handle);
      if (live) await writeEntry(DRAFT, handle, live);
      else if (kind === "section") await writeEntry(DRAFT, handle, findSection(id)!.defaults);
      return;
    }
    case "product": {
      const p = (await productNodes()).find((n) => n.handle === id);
      if (!p) throw new HttpError(404, "That product does not exist.");
      const live = parse(p.live?.value);
      if (live) await setProductContent(p.id, "content_draft", live);
      return;
    }
    case "article":
      await deleteEntry(DRAFT, `article-${id}`);
      return;
    case "policy":
      await deleteEntry(DRAFT, `policy-${id}`);
      return;
  }
}

// Batch passports can be added and removed. Removing takes the passport off the site straight away.
export async function createBatch(code: string, copyFrom?: string): Promise<void> {
  const id = code.toLowerCase();
  assertId("batch", id);
  if ((await readEntry(DRAFT, `batch-${id}`)) || (await readEntry(LIVE, `batch-${id}`))) throw new HttpError(409, "That batch already exists.");
  const source = copyFrom ? ((await readEntry(DRAFT, `batch-${copyFrom.toLowerCase()}`)) as Record<string, unknown> | null) : null;
  const base = source ?? { key: "rest-well", product: "Rest Well", sub: "", rmid: "", fields: [], stage1: { stats: [], rows: [] }, stage3: { stats: [], rows: [] }, certs: [] };
  const record = { ...base, fields: [["BATCH", code.toUpperCase()], ...((base.fields as [string, string][]) ?? []).filter(([k]) => k !== "BATCH")] };
  await writeEntry(DRAFT, `batch-${id}`, record);
}

export async function deleteBatch(code: string): Promise<void> {
  const id = code.toLowerCase();
  assertId("batch", id);
  await deleteEntry(LIVE, `batch-${id}`);
  await deleteEntry(DRAFT, `batch-${id}`);
}

// Every draft, for previewing the site as it will look once published.
export async function previewData(): Promise<{ drafts: Record<string, unknown>; products: Record<string, unknown> }> {
  const [drafts, products] = await Promise.all([allEntries(DRAFT), productNodes()]);
  const sections = Object.fromEntries([...drafts].filter(([h]) => findSection(h) || h.startsWith("batch-")));
  const productDrafts = Object.fromEntries(products.flatMap((p) => (p.draft?.value ? [[p.handle, parse(p.draft.value)]] : [])));
  return { drafts: sections, products: productDrafts };
}
