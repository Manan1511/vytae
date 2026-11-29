// Browser calls to the admin functions. Every call is same-origin, so the HttpOnly session cookie goes along.
export type Kind = "section" | "batch" | "product" | "article" | "policy";
export type Status = "live" | "draft" | "unpublished";
export type Item = { kind: Kind; id: string; title: string; group: string; status: Status; draft: unknown; live: unknown; version: string };

export class ApiError extends Error {
  readonly status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

async function call<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(path, {
    ...init,
    credentials: "same-origin",
    headers: init?.body ? { "Content-Type": "application/json" } : undefined,
  });
  const body = (await res.json().catch(() => ({}))) as { error?: string };
  if (!res.ok) throw new ApiError(res.status, body.error ?? (res.status === 404 ? "The admin functions are not running." : "Something went wrong. Try again."));
  return body as T;
}

const post = <T>(path: string, body: unknown) => call<T>(path, { method: "POST", body: JSON.stringify(body) });

export const api = {
  session: () => call<{ signedIn: boolean }>("/api/admin/session"),
  signIn: (password: string) => post<{ signedIn: boolean }>("/api/admin/session", { password }),
  signOut: () => call<{ signedIn: boolean }>("/api/admin/session", { method: "DELETE" }),
  list: () => call<{ items: Item[] }>("/api/admin/content"),
  save: (item: Item, data: unknown) => post<{ version: string }>("/api/admin/content", { action: "save", kind: item.kind, id: item.id, data, version: item.version }),
  publish: (item: Item) => post<{ ok: true }>("/api/admin/content", { action: "publish", kind: item.kind, id: item.id }),
  discard: (item: Item) => post<{ ok: true }>("/api/admin/content", { action: "discard", kind: item.kind, id: item.id }),
  createBatch: (id: string, copyFrom?: string) => post<{ ok: true }>("/api/admin/content", { action: "create-batch", id, copyFrom }),
  deleteBatch: (id: string) => post<{ ok: true }>("/api/admin/content", { action: "delete-batch", id }),
};

type Target = { url: string; resourceUrl: string; parameters: { name: string; value: string }[] };
const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

// Staged upload: the file goes straight to Shopify's storage, then Shopify processes it into a CDN image.
export async function uploadImage(file: File, onStage: (stage: string) => void): Promise<string> {
  onStage("Preparing");
  const target = await post<Target>("/api/admin/upload", { action: "start", filename: file.name, mimeType: file.type, size: file.size });
  const form = new FormData();
  for (const p of target.parameters) form.append(p.name, p.value);
  form.append("file", file);
  onStage("Uploading");
  const sent = await fetch(target.url, { method: "POST", body: form });
  if (!sent.ok) throw new ApiError(sent.status, "The upload to Shopify failed. Try again.");
  const { id } = await post<{ id: string }>("/api/admin/upload", { action: "finish", resourceUrl: target.resourceUrl, alt: file.name.replace(/\.\w+$/, "") });
  onStage("Processing");
  for (let i = 0; i < 40; i++) {
    await sleep(1500);
    const status = await call<{ ready: boolean; url: string | null }>(`/api/admin/upload?id=${encodeURIComponent(id)}`);
    if (status.ready && status.url) return status.url;
  }
  throw new ApiError(504, "Shopify is still processing the image. Try again in a minute.");
}
