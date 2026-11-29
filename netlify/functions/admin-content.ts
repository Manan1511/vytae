import { requireAdmin } from "./lib/admin-auth.ts";
import { createBatch, deleteBatch, discard, listItems, publish, saveDraft, type Kind } from "./lib/content-store.ts";
import { HttpError, failure, json, readJson } from "./lib/http.ts";

export const config = { path: "/api/admin/content" };

const KINDS: Kind[] = ["section", "batch", "product", "article", "policy"];

// GET: every editable item with its draft, live copy and status.
// POST { action, kind, id, ... }: save | publish | discard, plus create-batch and delete-batch.
export default async function handler(request: Request): Promise<Response> {
  try {
    requireAdmin(request);
    if (request.method === "GET") return json({ items: await listItems() });
    if (request.method !== "POST") return json({ error: "Method not allowed." }, 405);

    const body = (await readJson(request, 512 * 1024)) as Record<string, unknown>;
    const action = body.action;
    const id = String(body.id ?? "");
    if (action === "create-batch") {
      await createBatch(id, typeof body.copyFrom === "string" ? body.copyFrom : undefined);
      return json({ ok: true });
    }
    if (action === "delete-batch") {
      await deleteBatch(id);
      return json({ ok: true });
    }
    const kind = body.kind as Kind;
    if (!KINDS.includes(kind)) throw new HttpError(400, "Unknown content type.");
    if (action === "save") return json({ version: await saveDraft(kind, id, body.data, String(body.version ?? "")) });
    if (action === "publish") {
      await publish(kind, id);
      return json({ ok: true });
    }
    if (action === "discard") {
      await discard(kind, id);
      return json({ ok: true });
    }
    throw new HttpError(400, "Unknown action.");
  } catch (error) {
    return failure(error);
  }
}
