// Site copy edited in the admin. Published sections live in the `site_content` metaobjects (one per section, JSON in
// its `data` field). The build bakes them into each page, then the browser fetches them again so a publish shows on the
// next page load without a rebuild. A signed-in admin can turn on draft preview, which reads drafts through the admin API.
import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { withDefaults } from "../content/schema";
import { SECTIONS, type SectionData, type SectionKey } from "../content/sections";
import { storefrontEnabled, storefrontQuery } from "./shopify/storefront";
import { setWhatsAppNumber } from "./whatsapp";

export type SiteContent = Record<string, unknown>;

const SITE_CONTENT_QUERY = `{
  metaobjects(type: "site_content", first: 100) { nodes { handle data: field(key: "data") { value } } }
}`;

function parse(value: string | null | undefined): unknown {
  if (!value) return undefined;
  try {
    return JSON.parse(value);
  } catch {
    return undefined;
  }
}

// Every published entry, keyed by handle. Batch passports share the type, under handles starting "batch-".
export async function loadSiteContent(): Promise<SiteContent> {
  if (!storefrontEnabled) return {};
  const data = await storefrontQuery<{ metaobjects: { nodes: { handle: string; data: { value: string } | null }[] } }>(SITE_CONTENT_QUERY);
  return Object.fromEntries(data.metaobjects.nodes.map((n) => [n.handle, parse(n.data?.value)]));
}

export const PREVIEW_KEY = "vytae-admin-preview";

export function previewOn(): boolean {
  try {
    return sessionStorage.getItem(PREVIEW_KEY) === "1";
  } catch {
    return false;
  }
}

async function loadDrafts(): Promise<SiteContent | null> {
  const res = await fetch("/api/admin/preview", { credentials: "same-origin" });
  if (!res.ok) return null;
  return ((await res.json()) as { drafts: SiteContent }).drafts;
}

type ContextValue = { content: SiteContent; previewing: boolean };
const ContentContext = createContext<ContextValue>({ content: {}, previewing: false });

export function SiteContentProvider({ baked, children }: { baked: SiteContent; children: ReactNode }) {
  const [value, setValue] = useState<ContextValue>({ content: baked, previewing: false });

  useEffect(() => {
    let current = true;
    (async () => {
      const live = await loadSiteContent().catch(() => null);
      const drafts = previewOn() ? await loadDrafts().catch(() => null) : null;
      if (!current) return;
      if (live || drafts) setValue({ content: { ...baked, ...live, ...drafts }, previewing: drafts !== null });
    })();
    return () => {
      current = false;
    };
  }, [baked]);

  const settings = withDefaults(SECTIONS.settings.defaults, value.content.settings);
  setWhatsAppNumber(settings.whatsapp);

  return <ContentContext.Provider value={value}>{children}</ContentContext.Provider>;
}

export function useSection<K extends SectionKey>(key: K): SectionData<K> {
  const { content } = useContext(ContentContext);
  return withDefaults(SECTIONS[key].defaults, content[key]) as SectionData<K>;
}

export function usePreviewing(): boolean {
  return useContext(ContentContext).previewing;
}

// Raw entry for content outside the section list, such as batch passports.
export function useContentEntry(handle: string): unknown {
  return useContext(ContentContext).content[handle];
}
