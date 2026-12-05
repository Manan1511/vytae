import { MAGIC_VERSION, magicCheckout, magicLines, type MagicOrder } from "./magic.ts";
import { unpackNotes, type CheckoutNotes } from "./notes.ts";
import { priceCart } from "./pricing.ts";
import type { RazorpayOrder } from "./razorpay.ts";
import { shippingPaise } from "./shipping.ts";

// The checkout behind a captured payment, whichever way it was taken. Throws when the amount paid does not cover it.
export async function paidCheckout(order: RazorpayOrder, capturedPaise: number): Promise<CheckoutNotes> {
  if (order.notes?.v !== MAGIC_VERSION) {
    const checkout = unpackNotes(order.notes);
    if (capturedPaise !== order.amount || checkout.totalPaise !== capturedPaise) throw new Error(`Order ${order.id}: amount does not match.`);
    return checkout;
  }
  // Magic Checkout changes the total after the order is made (delivery, coupon), so it is checked against Shopify again.
  const checkout = magicCheckout(order as unknown as MagicOrder, capturedPaise);
  const priced = await priceCart({ lines: magicLines(order.notes), discountCode: checkout.discountCode });
  const due = priced.discountedPaise + shippingPaise(priced.discountedPaise);
  if (capturedPaise < due) throw new Error(`Order ${order.id}: paid ${capturedPaise}, but ${due} is due.`);
  return { ...checkout, discountPaise: priced.discountPaise };
}
