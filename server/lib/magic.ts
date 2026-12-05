// Razorpay Magic Checkout (one-click). Razorpay's window collects the phone, address and payment itself. It asks this
// site for the delivery fee and to check coupon codes, and the finished order carries the shopper's details.
// Off unless VITE_MAGIC_CHECKOUT is "on", because Razorpay has to enable it on the account first.
// Docs: https://razorpay.com/docs/payments/magic-checkout/web/
import { INDIAN_STATES } from "../../app/content/states.ts";
import { HttpError } from "./http.ts";
import type { CheckoutNotes } from "./notes.ts";
import type { PricedCart } from "./pricing.ts";
import { MAX_LINES, MAX_QUANTITY } from "./validate.ts";

export const MAGIC_VERSION = "m1";
const VARIANT_PREFIX = "gid://shopify/ProductVariant/";
const VARIANT = /^gid:\/\/shopify\/ProductVariant\/\d+$/;

export type Line = { variantId: string; quantity: number };

export function requireMagic(): void {
  if (process.env.VITE_MAGIC_CHECKOUT !== "on") throw new HttpError(404, "Not found.");
}

export function parseLines(body: unknown): Line[] {
  const lines = (body as { lines?: unknown } | null)?.lines;
  if (!Array.isArray(lines) || lines.length < 1 || lines.length > MAX_LINES) throw new HttpError(400, "Your bag is empty or has too many items.");
  return lines.map((entry) => {
    const line = (entry ?? {}) as Record<string, unknown>;
    const quantity = line.quantity;
    if (typeof line.variantId !== "string" || !VARIANT.test(line.variantId)) throw new HttpError(400, "Something in your bag is not valid. Refresh and try again.");
    if (typeof quantity !== "number" || !Number.isInteger(quantity) || quantity < 1 || quantity > MAX_QUANTITY) throw new HttpError(400, "Check the quantity of an item in your bag.");
    return { variantId: line.variantId, quantity };
  });
}

// The cart travels in the order notes, in the same compact form the standard checkout uses.
export function magicNotes(lines: Line[]): Record<string, string> {
  return { v: MAGIC_VERSION, l: lines.map((l) => `${l.variantId.slice(VARIANT_PREFIX.length)}:${l.quantity}`).join(",") };
}

export function magicLines(notes: Record<string, string | undefined>): Line[] {
  if (notes.v !== MAGIC_VERSION || !notes.l) throw new Error("Not a Magic Checkout order.");
  return notes.l.split(",").map((entry) => {
    const [id, qty] = entry.split(":");
    const quantity = Number(qty);
    if (!/^\d+$/.test(id ?? "") || !Number.isInteger(quantity) || quantity < 1) throw new Error("Checkout line note is malformed.");
    return { variantId: `${VARIANT_PREFIX}${id}`, quantity };
  });
}

export function magicOrderBody(priced: PricedCart, receipt: string) {
  const total = priced.lines.reduce((sum, l) => sum + l.unitPaise * l.quantity, 0);
  return {
    amount: total,
    currency: "INR",
    receipt,
    payment_capture: 1,
    line_items_total: total,
    line_items: priced.lines.map((l) => ({
      sku: l.sku || l.variantId.slice(VARIANT_PREFIX.length),
      variant_id: l.variantId.slice(VARIANT_PREFIX.length),
      price: l.unitPaise,
      offer_price: l.unitPaise,
      quantity: l.quantity,
      name: l.title,
      description: l.title,
      ...(l.image ? { image_url: l.image } : {}),
    })),
    notes: magicNotes(priced.lines),
  };
}

export type MagicOrder = {
  id: string;
  receipt: string;
  notes: Record<string, string>;
  shipping_fee?: number;
  promotions?: { code?: string; value?: number }[];
  customer_details?: {
    contact?: string;
    email?: string;
    shipping_address?: { name?: string; contact?: string; line1?: string; line2?: string; city?: string; state?: string; zipcode?: string };
  };
};

// Razorpay sends the state as a name. Shopify wants its code, and an unknown name is left out rather than guessed.
export function stateCode(name: string): string {
  const wanted = name.trim().toLowerCase();
  const found = Object.entries(INDIAN_STATES).find(([code, label]) => code.toLowerCase() === wanted || String(label).toLowerCase() === wanted);
  return found?.[0] ?? "";
}

// The Shopify order input for a paid Magic Checkout order.
export function magicCheckout(order: MagicOrder, capturedPaise: number): CheckoutNotes {
  const details = order.customer_details;
  const address = details?.shipping_address;
  if (!address?.line1 || !address.city || !address.zipcode) throw new Error(`Order ${order.id} has no delivery address.`);
  const email = details?.email ?? "";
  const phone = details?.contact ?? address.contact ?? "";
  if (!email && !phone) throw new Error(`Order ${order.id} has no contact details.`);
  const promotion = order.promotions?.[0];
  return {
    lines: magicLines(order.notes),
    contact: { name: address.name || "Customer", email, phone },
    address: {
      line: [address.line1, address.line2].filter(Boolean).join(", "),
      city: address.city,
      state: stateCode(address.state ?? ""),
      pin: address.zipcode,
    },
    discountCode: promotion?.code ?? null,
    discountPaise: promotion?.value ?? 0,
    shippingPaise: order.shipping_fee ?? 0,
    totalPaise: capturedPaise,
  };
}
