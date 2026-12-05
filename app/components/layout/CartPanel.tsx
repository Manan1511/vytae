import { useEffect, useRef, useState, type FormEvent } from "react";
import { Link } from "react-router";
import { useCheckout } from "../../lib/checkout";
import { inr } from "../../content/products";
import { FREE_SHIPPING_FROM, useCartStore, useSavedCartStore } from "../../lib/cart";
import { closeCartPanel, useCartPanelOpen } from "../../lib/cartPanel";
import { Stroke } from "../ui/icons";

// Payment methods Razorpay Checkout offers. Drawn as plain icons rather than brand logos.
const PAY_METHODS = [
  { label: "UPI", icon: "M13 3L5 14h6l-1 7 8-11h-6z" },
  { label: "Cards", icon: "M3 6h18v12H3zM3 10h18" },
  { label: "Netbanking", icon: "M3 10l9-6 9 6M5 10v8M10 10v8M14 10v8M19 10v8M3 20h18" },
];

// Slide-in cart. "Add to bag" opens it, and Secure checkout goes straight to the details step.
export function CartPanel() {
  const open = useCartPanelOpen();
  const store = useSavedCartStore();
  const { cart, error } = useCartStore(store);
  const startCheckout = useCheckout();
  const closeRef = useRef<HTMLButtonElement>(null);
  const [code, setCode] = useState("");
  const [codeOpen, setCodeOpen] = useState(false);
  const [codeError, setCodeError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return undefined;
    closeRef.current?.focus();
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") closeCartPanel();
    };
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = overflow;
    };
  }, [open]);

  const lines = cart?.lines ?? [];
  const total = cart?.total ?? 0;
  const toFree = total > 0 ? FREE_SHIPPING_FROM - total : 0;

  const applyCode = async (event: FormEvent) => {
    event.preventDefault();
    const value = code.trim();
    if (!value) return;
    const message = await store.applyDiscount(value);
    setCodeError(message);
    if (!message) setCode("");
  };

  const checkout = () => {
    closeCartPanel();
    startCheckout.cart(lines);
  };

  return (
    <div
      aria-hidden={!open}
      className={`fixed inset-0 z-[80] ${open ? "" : "pointer-events-none"}`}
    >
      <button
        type="button"
        tabIndex={-1}
        aria-label="Close bag"
        onClick={closeCartPanel}
        className={`absolute inset-0 cursor-pointer border-0 bg-[rgba(20,38,66,0.45)] transition-opacity duration-300 ${open ? "opacity-100" : "opacity-0"}`}
      />
      <aside
        role="dialog"
        aria-modal="true"
        aria-label="Your bag"
        inert={!open}
        className={`absolute top-0 right-0 flex h-full w-[min(100%,420px)] flex-col bg-white text-ink shadow-[-24px_0_48px_-32px_rgba(27,54,93,0.4)] transition-transform duration-[400ms] ease-soft ${open ? "translate-x-0" : "translate-x-full"}`}
      >
        <div className="flex items-center justify-between border-b border-line-soft px-5 py-4">
          <span className="text-lg font-semibold tracking-[-0.01em]">Your bag{cart && cart.count > 0 ? ` · ${cart.count}` : ""}</span>
          <button
            ref={closeRef}
            type="button"
            onClick={closeCartPanel}
            aria-label="Close bag"
            className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border-0 bg-frost p-0 text-ink"
          >
            <Stroke size={16} strokeWidth={2}>
              <path d="M6 6l12 12M18 6L6 18" />
            </Stroke>
          </button>
        </div>

        {lines.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-3 px-6 text-center">
            <span className="text-xl tracking-[-0.015em]">{cart ? "Your bag is empty." : "Loading your bag…"}</span>
            <Link to="/shop" onClick={closeCartPanel} className="text-sm font-semibold underline underline-offset-4">
              Shop VYTAE
            </Link>
          </div>
        ) : (
          <>
            <div className="flex flex-col gap-2 bg-frost px-5 py-3">
              <p className="m-0 text-center text-[13px] font-medium text-ink">
                {toFree > 0 ? `Add ${inr(toFree)} more for free delivery.` : "You’ve got free delivery."}
              </p>
              <div
                role="progressbar"
                aria-label="Progress to free delivery"
                aria-valuemin={0}
                aria-valuemax={FREE_SHIPPING_FROM}
                aria-valuenow={Math.min(total, FREE_SHIPPING_FROM)}
                className="h-1.5 overflow-hidden rounded-full bg-white"
              >
                <span
                  className="block h-full rounded-full bg-[#15803d] transition-[width] duration-500 ease-soft"
                  style={{ width: `${Math.min(100, (total / FREE_SHIPPING_FROM) * 100)}%` }}
                />
              </div>
            </div>
            <ul className="m-0 flex flex-1 list-none flex-col gap-4 overflow-y-auto p-5">
              {lines.map((line) => (
                <li key={line.id} className="grid grid-cols-[72px_minmax(0,1fr)_auto] gap-3.5">
                  <Link
                    to={`/products/${line.handle}`}
                    onClick={closeCartPanel}
                    tabIndex={-1}
                    aria-hidden="true"
                    className="relative block aspect-square overflow-hidden rounded-xl bg-frost"
                  >
                    <img src={line.image} alt="" className="absolute inset-0 h-full w-full object-cover" />
                  </Link>
                  <div className="flex min-w-0 flex-col gap-2">
                    <Link to={`/products/${line.handle}`} onClick={closeCartPanel} className="text-[15px] font-semibold text-ink">
                      {line.name}
                    </Link>
                    <div className="flex items-center gap-3">
                      <div className="flex items-center rounded-full border border-line">
                        <button
                          type="button"
                          onClick={() => void store.setQuantity(line.id, Math.max(1, line.quantity - 1))}
                          aria-label={`Decrease ${line.name}`}
                          className="h-8 w-8 cursor-pointer border-0 bg-transparent text-base text-ink"
                        >
                          −
                        </button>
                        <span className="min-w-4 text-center text-[13px] font-semibold tabular-nums">{line.quantity}</span>
                        <button
                          type="button"
                          onClick={() => void store.setQuantity(line.id, line.quantity + 1)}
                          aria-label={`Increase ${line.name}`}
                          className="h-8 w-8 cursor-pointer border-0 bg-transparent text-base text-ink"
                        >
                          +
                        </button>
                      </div>
                      <button
                        type="button"
                        onClick={() => void store.remove(line.id)}
                        className="cursor-pointer border-0 bg-transparent p-0 text-[13px] text-ink-muted underline underline-offset-[3px]"
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                  <span className="text-[15px] font-semibold tabular-nums">{inr(line.unitPrice * line.quantity)}</span>
                </li>
              ))}
            </ul>

            <div className="flex flex-col gap-3 border-t border-line-soft p-5">
              {error && (
                <p role="alert" className="m-0 text-[13px] text-ink">
                  {error}
                </p>
              )}
              {cart?.discountCode ? (
                <div className="flex items-center justify-between text-sm">
                  <span>
                    Code <strong className="font-semibold">{cart.discountCode}</strong>
                  </span>
                  <button
                    type="button"
                    onClick={() => void store.removeDiscount()}
                    className="cursor-pointer border-0 bg-transparent p-0 text-[13px] text-ink-muted underline underline-offset-[3px]"
                  >
                    Remove
                  </button>
                </div>
              ) : codeOpen ? (
                <form onSubmit={applyCode} className="flex flex-col gap-1.5">
                  <div className="flex gap-2">
                    <input
                      value={code}
                      onChange={(e) => setCode(e.target.value)}
                      aria-label="Discount code"
                      placeholder="Discount code"
                      className="min-w-0 flex-1 rounded-full border border-line bg-mist px-4 py-2.5 text-sm text-ink outline-none focus:border-ink"
                    />
                    <button
                      type="submit"
                      className="cursor-pointer rounded-full border border-ink bg-white px-4 text-[13px] font-semibold text-ink hover:bg-frost"
                    >
                      Apply
                    </button>
                  </div>
                  {codeError && (
                    <span role="alert" className="text-[12px] text-ink">
                      {codeError}
                    </span>
                  )}
                </form>
              ) : (
                <button
                  type="button"
                  onClick={() => setCodeOpen(true)}
                  className="cursor-pointer self-start border-0 bg-transparent p-0 text-[13px] font-semibold text-ink underline underline-offset-[3px]"
                >
                  Have a discount code?
                </button>
              )}

              {cart && cart.discount > 0 && (
                <div className="flex justify-between text-sm text-ink-body">
                  <span>Savings</span>
                  <span className="tabular-nums">−{inr(cart.discount)}</span>
                </div>
              )}
              <div className="flex justify-between text-base font-semibold">
                <span>Subtotal</span>
                <span className="tabular-nums">{inr(total)}</span>
              </div>
              <button
                type="button"
                onClick={checkout}
                className="h-[52px] cursor-pointer rounded-full border-0 bg-ink text-[15px] font-semibold text-white transition-colors hover:bg-ink-hover"
              >
                Secure checkout · {inr(total)}
              </button>
              <ul aria-label="Ways to pay" className="m-0 flex list-none justify-center gap-2 p-0">
                {PAY_METHODS.map((method) => (
                  <li key={method.label} className="flex items-center gap-1.5 rounded-lg border border-line px-2.5 py-1 text-[11px] font-semibold text-ink-body">
                    <Stroke size={14}>
                      <path d={method.icon} />
                    </Stroke>
                    {method.label}
                  </li>
                ))}
              </ul>
              <Link to="/bag" onClick={closeCartPanel} className="self-center text-[13px] font-semibold underline underline-offset-4">
                View bag
              </Link>
            </div>
          </>
        )}
      </aside>
    </div>
  );
}
