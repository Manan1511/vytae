import { randomUUID } from "node:crypto";
import { failure, json, readJson } from "./lib/http.ts";
import { magicOrderBody, parseLines, requireMagic } from "./lib/magic.ts";
import { priceCart } from "./lib/pricing.ts";
import { createOrderFrom, razorpayKeyId } from "./lib/razorpay.ts";

// Opens a Magic Checkout order. Prices come from Shopify, never from the browser.
export default async function handler(request: Request): Promise<Response> {
  if (request.method !== "POST") return json({ error: "Method not allowed." }, 405);
  try {
    requireMagic();
    const lines = parseLines(await readJson(request, 4 * 1024));
    const priced = await priceCart({ lines, discountCode: null });
    const body = magicOrderBody(priced, `vy_${randomUUID().replace(/-/g, "").slice(0, 24)}`);
    const order = await createOrderFrom(body);
    return json({
      keyId: razorpayKeyId(),
      razorpayOrderId: order.id,
      amountPaise: body.amount,
      lines: priced.lines.map((l) => ({ name: l.title, quantity: l.quantity, unitPrice: l.unitPaise / 100 })),
    });
  } catch (error) {
    return failure(error);
  }
}
