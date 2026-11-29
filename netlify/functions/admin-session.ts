import { checkOrigin, checkPassword, clearedCookie, isSignedIn, sessionCookie } from "./lib/admin-auth.ts";
import { failure, json, readJson } from "./lib/http.ts";

export const config = { path: "/api/admin/session" };

// GET: is this browser signed in. POST { password }: sign in. DELETE: sign out.
export default async function handler(request: Request): Promise<Response> {
  try {
    if (request.method === "GET") return json({ signedIn: isSignedIn(request) });
    checkOrigin(request);
    if (request.method === "DELETE") {
      const res = json({ signedIn: false });
      res.headers.set("Set-Cookie", clearedCookie(request));
      return res;
    }
    if (request.method !== "POST") return json({ error: "Method not allowed." }, 405);
    const body = (await readJson(request, 1024)) as { password?: unknown };
    await checkPassword(request, typeof body.password === "string" ? body.password : "");
    const res = json({ signedIn: true });
    res.headers.set("Set-Cookie", sessionCookie(request));
    return res;
  } catch (error) {
    return failure(error);
  }
}
