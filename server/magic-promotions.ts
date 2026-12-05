import { failure, json } from "./lib/http.ts";
import { requireMagic } from "./lib/magic.ts";

// The coupons Magic Checkout lists. None are advertised; shoppers can still type a code.
export default async function handler(request: Request): Promise<Response> {
  if (request.method !== "POST" && request.method !== "GET") return json({ error: "Method not allowed." }, 405);
  try {
    requireMagic();
    return json({ promotions: [] });
  } catch (error) {
    return failure(error);
  }
}
