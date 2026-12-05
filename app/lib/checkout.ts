// Where every "Buy now" and "Checkout" button goes. Normally that is the checkout on /bag. With Magic Checkout switched
// on (VITE_MAGIC_CHECKOUT="on"), it opens Razorpay's one-click window instead.
import { useRef } from "react";
import { useNavigate } from "react-router";
import { trackBeginCheckout } from "./analytics";
import { buyNowHref, useSavedCartStore, variantIdFor, type CartLine } from "./cart";
import { LAST_ORDER_KEY, confirmPayment, openMagicCheckout, startMagic, type ConfirmedPayment } from "./payment";

export const magicEnabled = import.meta.env.VITE_MAGIC_CHECKOUT === "on";

export function useCheckout() {
  const navigate = useNavigate();
  const store = useSavedCartStore();
  const busy = useRef(false);

  // Takes the payment in Razorpay's window, confirms it on the server, then shows the confirmation page.
  async function magic(lines: () => Promise<{ variantId: string; quantity: number }[]>, fromCart: boolean) {
    if (busy.current) return;
    busy.current = true;
    try {
      const started = await startMagic(await lines());
      const result = await openMagicCheckout({ keyId: started.keyId, orderId: started.razorpayOrderId });
      if (result.kind === "failed") window.alert(result.message);
      if (result.kind !== "paid") return;

      // The money has moved, so the saved cart is spent.
      if (fromCart) await store.clear();
      const outcome: ConfirmedPayment = await confirmPayment(result.response).catch(() => ({
        status: "pending" as const,
        message: "Payment received. We’re confirming your order.",
      }));
      try {
        sessionStorage.setItem(
          LAST_ORDER_KEY,
          JSON.stringify({
            status: outcome.status,
            orderName: outcome.status === "confirmed" ? outcome.orderName : null,
            message: outcome.status === "pending" ? outcome.message : null,
            paymentId: result.response.razorpay_payment_id,
            email: outcome.email ?? "",
            amountPaise: outcome.amountPaise ?? started.amountPaise,
            discountPaise: outcome.discountPaise ?? 0,
            shippingPaise: outcome.shippingPaise ?? 0,
            lines: started.lines.map((line) => ({ handle: line.name, ...line })),
          }),
        );
      } catch {
        // Storage blocked: the confirmation page still shows, without the order summary.
      }
      navigate("/bag/confirmed");
    } catch (error) {
      window.alert(error instanceof Error ? error.message : "Something went wrong. Try again.");
    } finally {
      busy.current = false;
    }
  }

  return {
    buyNow(handle: string, quantity: number) {
      if (!magicEnabled) return navigate(buyNowHref(handle, quantity));
      void magic(async () => [{ variantId: await variantIdFor(handle), quantity }], false);
    },
    cart(lines: CartLine[]) {
      if (!magicEnabled) {
        navigate("/bag?step=details");
        window.scrollTo(0, 0);
        return;
      }
      trackBeginCheckout(lines.map((l) => ({ item_id: l.handle, item_name: l.name, price: l.unitPrice, quantity: l.quantity })));
      void magic(async () => lines.flatMap((l) => (l.variantId ? [{ variantId: l.variantId, quantity: l.quantity }] : [])), true);
    },
  };
}
