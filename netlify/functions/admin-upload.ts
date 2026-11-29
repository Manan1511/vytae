import { requireAdmin } from "./lib/admin-auth.ts";
import { HttpError, failure, json, readJson } from "./lib/http.ts";
import { adminQuery } from "./lib/shopify.ts";

export const config = { path: "/api/admin/upload" };

const TYPES = ["image/jpeg", "image/png", "image/webp"];
const MAX_BYTES = 20 * 1024 * 1024;

type UserErrors = { userErrors: { message: string }[] };
function check(payload: UserErrors | undefined, what: string) {
  if (payload?.userErrors.length) throw new HttpError(400, `${what}: ${payload.userErrors.map((e) => e.message).join("; ")}`);
}

function httpsUrl(value: string): URL | null {
  try {
    const url = new URL(value);
    return url.protocol === "https:" ? url : null;
  } catch {
    return null;
  }
}

// Images go from the browser straight to Shopify's storage, never through this function:
//   POST { action: "start", filename, mimeType, size } → a staged upload target the browser posts the file to.
//   POST { action: "finish", resourceUrl, alt } → registers the file and returns its id.
//   GET ?id= → the file's public URL once Shopify has processed it.
export default async function handler(request: Request): Promise<Response> {
  try {
    requireAdmin(request);
    if (request.method === "GET") {
      const id = new URL(request.url).searchParams.get("id") ?? "";
      if (!/^gid:\/\/shopify\/MediaImage\/\d+$/.test(id)) throw new HttpError(400, "Unknown file.");
      const res = await adminQuery<{ node: { fileStatus?: string; image?: { url: string } | null } | null }>(
        `query($id: ID!) { node(id: $id) { ... on MediaImage { fileStatus image { url } } } }`,
        { id },
      );
      const node = res.node;
      if (!node) throw new HttpError(404, "Unknown file.");
      if (node.fileStatus === "FAILED") throw new HttpError(422, "Shopify could not process that image.");
      return json({ ready: node.fileStatus === "READY" && Boolean(node.image?.url), url: node.image?.url ?? null });
    }
    if (request.method !== "POST") return json({ error: "Method not allowed." }, 405);
    const body = (await readJson(request, 4096)) as Record<string, unknown>;

    if (body.action === "start") {
      const filename = String(body.filename ?? "").replace(/[^\w.\- ]+/g, "").slice(0, 120) || "image";
      const mimeType = String(body.mimeType ?? "");
      const size = Number(body.size);
      if (!TYPES.includes(mimeType)) throw new HttpError(400, "Use a JPG, PNG or WebP image.");
      if (!Number.isFinite(size) || size <= 0 || size > MAX_BYTES) throw new HttpError(400, "Images can be up to 20 MB.");
      const res = await adminQuery<{
        stagedUploadsCreate: UserErrors & { stagedTargets: { url: string; resourceUrl: string; parameters: { name: string; value: string }[] }[] };
      }>(
        `mutation($input: [StagedUploadInput!]!) {
           stagedUploadsCreate(input: $input) { stagedTargets { url resourceUrl parameters { name value } } userErrors { message } }
         }`,
        { input: [{ filename, mimeType, fileSize: String(size), resource: "IMAGE", httpMethod: "POST" }] },
      );
      check(res.stagedUploadsCreate, "Upload failed");
      return json(res.stagedUploadsCreate.stagedTargets[0]);
    }

    if (body.action === "finish") {
      const resourceUrl = String(body.resourceUrl ?? "");
      const url = httpsUrl(resourceUrl);
      if (!url || !url.hostname.endsWith(".googleapis.com")) throw new HttpError(400, "Upload failed.");
      const alt = String(body.alt ?? "").slice(0, 200);
      const res = await adminQuery<{ fileCreate: UserErrors & { files: { id: string }[] } }>(
        `mutation($files: [FileCreateInput!]!) { fileCreate(files: $files) { files { id } userErrors { message } } }`,
        { files: [{ originalSource: resourceUrl, contentType: "IMAGE", alt }] },
      );
      check(res.fileCreate, "Upload failed");
      return json({ id: res.fileCreate.files[0].id });
    }
    throw new HttpError(400, "Unknown action.");
  } catch (error) {
    return failure(error);
  }
}
