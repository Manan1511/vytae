import { requireAdmin } from "./lib/admin-auth.ts";
import { previewData } from "./lib/content-store.ts";
import { failure, json } from "./lib/http.ts";

export const config = { path: "/api/admin/preview" };

// Drafts for a signed-in admin who turned on preview. The site lays them over the published copy.
export default async function handler(request: Request): Promise<Response> {
  try {
    requireAdmin(request);
    if (request.method !== "GET") return json({ error: "Method not allowed." }, 405);
    return json(await previewData());
  } catch (error) {
    return failure(error);
  }
}
