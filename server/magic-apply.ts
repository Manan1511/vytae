import { HttpError, failure, json, readJson } from "./lib/http.ts";
import { magicLines, requireMagic } from "./lib/magic.ts";
import { priceCart } from "./lib/pricing.ts";
import { fetchOrder, fetchOrderByReceipt } from "./lib/razorpay.ts";

// Razorpay asks whether a typed coupon applies. Shopify decides, using the order's own cart.
export default async function handler(request: Request): Promise<Response> {
  if (request.method !== "POST") return json({ error: "Method not allowed." }, 405);
  try {
    requireMagic();
    const body = (await readJson(request, 2 * 1024)) as { order_id?: unknown; code?: unknown };
    const ref = String(body.order_id ?? "");
    const code = String(body.code ?? "").trim();
    if (!/^[A-Za-z0-9_-]{6,40}$/.test(ref)) throw new HttpError(400, "Unknown order.");
    const invalid = () => json({ failure_code: "INVALID_PROMOTION", failure_reason: "That code isn’t valid for this order." }, 400);
    if (!/^[A-Za-z0-9_-]{1,40}$/.test(code)) return invalid();

    // The docs call this field order_id and describe it as the merchant's receipt, so accept either form.
    const order = ref.startsWith("order_") ? await fetchOrder(ref) : await fetchOrderByReceipt(ref);
    let priced;
    try {
      priced = await priceCart({ lines: magicLines(order.notes), discountCode: code });
    } catch (error) {
      if (error instanceof HttpError) return invalid();
      throw error;
    }
    if (priced.discountPaise <= 0 || !priced.discountCode) return invalid();
    return json({
      promotion: {
        reference_id: priced.discountCode,
        type: "coupon",
        code: priced.discountCode,
        value: priced.discountPaise,
        value_type: "fixed_amount",
        description: `${priced.discountCode} applied`,
      },
    });
  } catch (error) {
    return failure(error);
  }
}
