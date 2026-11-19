// Whether the slide-in cart panel is open. One flag for the whole page, so any "Add to bag" button can open it.
import { useSyncExternalStore } from "react";
import type { CartStore } from "./cart";

let open = false;
const listeners = new Set<() => void>();

function set(next: boolean) {
  if (open === next) return;
  open = next;
  listeners.forEach((listener) => listener());
}

export const openCartPanel = () => set(true);
export const closeCartPanel = () => set(false);

export function useCartPanelOpen(): boolean {
  return useSyncExternalStore(
    (listener) => {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    () => open,
    () => false,
  );
}

// Adds to the saved cart and shows the panel straight away. The panel follows the cart as the add completes.
export function addToBag(store: CartStore, handle: string, quantity: number): Promise<void> {
  const added = store.add(handle, quantity);
  openCartPanel();
  return added;
}
