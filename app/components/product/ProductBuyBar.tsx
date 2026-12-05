import { useEffect, useState } from "react";
import { useNavigate } from "react-router";
import { inr, type Product } from "../../content/products";
import { buyNowHref } from "../../lib/cart";
import { sizedImage } from "../../lib/shopify/image";

const STEP_BUTTON = "h-10 w-9 cursor-pointer border-0 bg-transparent text-lg font-medium text-ink";

// Checkout bar fixed to the bottom of the product page. It slides up once the buy box buttons ([data-buy-actions])
// have scrolled off the top, and gets out of the way again at the footer.
export function ProductBuyBar({
  product,
  qty,
  setQty,
  added,
  addItem,
}: {
  product: Product;
  qty: number;
  setQty: (qty: number) => void;
  added: boolean;
  addItem: () => void;
}) {
  const navigate = useNavigate();
  const [show, setShow] = useState(false);

  useEffect(() => {
    const update = () => {
      const actions = document.querySelector("[data-buy-actions]");
      const footer = document.querySelector("footer");
      const past = actions !== null && actions.getBoundingClientRect().bottom < 0;
      const atFooter = footer !== null && footer.getBoundingClientRect().top < window.innerHeight;
      setShow(past && !atFooter);
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, []);

  return (
    <div
      role="region"
      aria-label="Buy this product"
      data-buybar={show ? "on" : "off"}
      inert={!show}
      className={`fixed inset-x-0 bottom-0 z-40 border-t border-line-soft bg-[rgba(255,255,255,0.97)] pb-[env(safe-area-inset-bottom)] shadow-[0_-18px_40px_-28px_rgba(27,54,93,0.45)] backdrop-blur-[12px] transition-transform duration-[400ms] ease-soft ${show ? "translate-y-0" : "translate-y-[110%]"}`}
    >
      <div className="mx-auto flex max-w-[1320px] items-center justify-between gap-x-6 gap-y-2.5 px-[clamp(16px,3vw,40px)] py-3 max-[759px]:flex-col max-[759px]:items-stretch">
        <div className="flex min-w-0 items-center gap-4 max-[759px]:justify-between">
          <img src={sizedImage(product.images[0], 160)} alt="" className="h-14 w-14 flex-none rounded-xl bg-frost object-cover max-[759px]:hidden" />
          <div className="flex min-w-0 flex-col leading-tight">
            <span className="truncate text-[15px] font-semibold max-[759px]:hidden">{product.name}</span>
            <span className="text-sm text-ink-muted tabular-nums max-[759px]:text-lg max-[759px]:font-semibold max-[759px]:text-ink">
              {inr(product.price * qty)}
            </span>
          </div>
          <div className="flex flex-none items-center rounded-full border border-line bg-white min-[760px]:ml-3">
            <button type="button" aria-label="Decrease quantity" onClick={() => setQty(Math.max(1, qty - 1))} className={STEP_BUTTON}>
              −
            </button>
            <span className="min-w-[18px] text-center text-sm font-semibold tabular-nums">{qty}</span>
            <button type="button" aria-label="Increase quantity" onClick={() => setQty(Math.min(10, qty + 1))} className={STEP_BUTTON}>
              +
            </button>
          </div>
        </div>
        <div className="flex gap-2.5">
          <button
            type="button"
            onClick={addItem}
            className="h-12 flex-1 cursor-pointer rounded-full border border-ink bg-white px-7 text-[15px] font-semibold whitespace-nowrap text-ink transition-colors hover:bg-frost"
          >
            {added ? "Added ✓" : "Add to bag"}
          </button>
          <button
            type="button"
            onClick={() => navigate(buyNowHref(product.handle, qty))}
            className="h-12 flex-1 cursor-pointer rounded-full border-0 bg-ink px-7 text-[15px] font-semibold whitespace-nowrap text-white transition-colors hover:bg-ink-hover"
          >
            Buy now →
          </button>
        </div>
      </div>
    </div>
  );
}
