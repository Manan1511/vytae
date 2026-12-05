import assert from "node:assert/strict";
import test from "node:test";
import { magicCheckout, magicLines, magicNotes, magicOrderBody, parseLines, requireMagic, stateCode } from "./magic.ts";

const LINES = [{ variantId: "gid://shopify/ProductVariant/42", quantity: 2 }];

test("magic endpoints stay closed until the switch is on", () => {
  delete process.env.VITE_MAGIC_CHECKOUT;
  assert.throws(() => requireMagic(), /Not found/);
  process.env.VITE_MAGIC_CHECKOUT = "on";
  assert.doesNotThrow(() => requireMagic());
  delete process.env.VITE_MAGIC_CHECKOUT;
});

test("the cart survives the trip through order notes", () => {
  assert.deepEqual(magicLines(magicNotes(LINES)), LINES);
  assert.throws(() => magicLines({ v: "1", l: "42:2" }));
});

test("bad bags are refused", () => {
  assert.deepEqual(parseLines({ lines: LINES }), LINES);
  assert.throws(() => parseLines({ lines: [] }));
  assert.throws(() => parseLines({ lines: [{ variantId: "42", quantity: 1 }] }));
  assert.throws(() => parseLines({ lines: [{ variantId: LINES[0].variantId, quantity: 11 }] }));
});

test("the order lists each line and its total in paise", () => {
  const body = magicOrderBody(
    { lines: [{ variantId: LINES[0].variantId, quantity: 2, unitPaise: 109900, title: "Rest Well", sku: "", image: "" }], subtotalPaise: 219800, discountPaise: 0, discountedPaise: 219800, discountCode: null },
    "vy_test",
  );
  assert.equal(body.amount, 219800);
  assert.equal(body.line_items_total, 219800);
  assert.equal(body.line_items[0].sku, "42");
  assert.equal(body.line_items[0].offer_price, 109900);
});

test("a paid order becomes a checkout with the shopper's details", () => {
  const checkout = magicCheckout(
    {
      id: "order_1",
      receipt: "vy_test",
      notes: magicNotes(LINES),
      shipping_fee: 7900,
      promotions: [{ code: "SAVE10", value: 5000 }],
      customer_details: {
        contact: "+919876543210",
        email: "asha@example.com",
        shipping_address: { name: "Asha Rao", line1: "12 Lake Road", line2: "Indiranagar", city: "Bengaluru", state: "Karnataka", zipcode: "560038" },
      },
    },
    214800,
  );
  assert.equal(checkout.contact.name, "Asha Rao");
  assert.equal(checkout.address.line, "12 Lake Road, Indiranagar");
  assert.equal(checkout.address.state, stateCode("karnataka"));
  assert.notEqual(checkout.address.state, "");
  assert.equal(checkout.discountCode, "SAVE10");
  assert.equal(checkout.shippingPaise, 7900);
});

test("a paid order without an address is not turned into an order", () => {
  assert.throws(() => magicCheckout({ id: "order_2", receipt: "r", notes: magicNotes(LINES) }, 100));
});

test("an unknown state is left blank", () => {
  assert.equal(stateCode("Atlantis"), "");
});
