// Copy for the product page (design: vytae-product-page export, Product.dc.html). Editable per product in the admin;
// this file is the fallback and what the store is seeded with. Bracketed text is a placeholder for the client to fill.

export type BenefitIcon = "leaf" | "moon" | "pulse";

export type ProductPage = {
  form: string; // pill above the name
  tagline: string; // one line, used where this product is suggested elsewhere
  promise: string; // bold line under the price
  promise2: string;
  metaChips: string[]; // "60 capsules", "30 servings", ...
  freeLine: string[]; // ticks under the copy, at most four
  perDay: string; // "about ₹37 a day"; empty to leave out
  sub3: string; // 3-month plan price per month (plans are not on sale yet)
  sub6: string;
  ingredients: string;
  how: string;
  store: string;
  freeFrom: string[]; // the scrolling "free from" strip, without the word "No"
  reviews: { t: string; q: string; name: string }[];
  dyk: { p1: string; p2: string } | null; // "Did you know?"; **text** is bold
  benefits: { eyebrow: string; title: string; cards: { icon: BenefitIcon; t: string; d: string }[] } | null;
  articles: string[]; // science article handles
  compare: { other: string; lede: string; note: string; rows: { t: string; yes: string; alt: string }[] };
  source: string; // journey stage 1: what is sourced
  srcTags: string[];
  pairs: string[]; // "Better together" product handles
  pairLede: string;
  pairRole: string; // how this product is described when suggested as a pair
};

const STD_TAGS = ["Identity", "Purity", "Heavy metals", "Microbial"];
const FREE_BASE = ["Artificial sweeteners", "Preservatives", "Artificial colours", "Fillers", "Additives", "Titanium dioxide", "Gluten", "Dairy"];
const STORE = "Store in a cool, dry place out of direct sunlight.";
const CUSTOMER = "[Customer name]";
const TESTED = "Every batch third-party tested";
const REPORT = "Batch report on every pack";

export const PRODUCT_PAGES: Record<string, ProductPage> = {
  "rest-well": {
    form: "Fully chelated magnesium bisglycinate",
    tagline: "Make room for better nights.",
    promise: "Supports a calm nervous system and better-quality sleep, night after night.",
    promise2: "So you wake up feeling restored.",
    metaChips: ["60 capsules", "30 servings", "[X] mg magnesium / serving"],
    freeLine: ["No artificial sweeteners", "No preservatives", "No artificial colours", "No fillers"],
    perDay: "about ₹37 a day",
    sub3: "₹934",
    sub6: "₹879",
    ingredients: "Magnesium Bisglycinate & Vegetarian HPMC Capsule.",
    how: "2 capsules daily, 30–60 minutes before bed.",
    store: STORE,
    freeFrom: [...FREE_BASE, "Magnesium oxide", "Buffering agents", "Magnesium stearate"],
    reviews: [
      { t: "Easy to remember", q: "Two capsules after dinner is easy to remember. I like knowing exactly which form of magnesium I’m taking.", name: CUSTOMER },
      { t: "Transparency I can check", q: "I checked my batch on the Batch Passport in seconds. That transparency is why I reordered.", name: CUSTOMER },
      { t: "Part of my evening now", q: "No big claims, no complicated steps. It’s simply part of my evening now.", name: CUSTOMER },
    ],
    dyk: {
      p1: "Modern farming has reduced the magnesium in soil by **[X]%**, and food processing can strip out up to **[X]%** of what’s left, so getting enough from diet alone is harder than it used to be.",
      p2: "Feeling tired, run-down or sleeping poorly? It may be worth looking at your magnesium intake.",
    },
    benefits: {
      eyebrow: "Why magnesium bisglycinate",
      title: "The form matters as much as the mineral.",
      cards: [
        { icon: "leaf", t: "Gentle on your stomach", d: "Magnesium bisglycinate is a chelated form bound to the amino acid glycine, which enhances absorption and tends to be well-tolerated by the digestive system." },
        { icon: "moon", t: "Supports calm and better-quality sleep", d: "Magnesium plays a key role in regulating neurotransmitters and the stress-response system (HPA axis), which can support relaxation and promote more restful sleep." },
        { icon: "pulse", t: "Assists muscle function and recovery", d: "Magnesium is an essential electrolyte for reducing cramps, supporting muscular relaxation, and aiding recovery." },
      ],
    },
    articles: ["magnesium-form", "how-we-test", "inside-the-batch-passport", "reading-a-label"],
    compare: {
      other: "Typical magnesium*",
      lede: "Much of the market sells “buffered” magnesium, with cheap oxide mixed in to inflate the label. Rest Well is built the other way round.",
      note: "*Compared with common magnesium supplements that use magnesium oxide or buffered blends.",
      rows: [
        { t: "Fully chelated magnesium bisglycinate", yes: "", alt: "" },
        { t: "No oxide or buffering agents", yes: "", alt: "" },
        { t: TESTED, yes: "", alt: "Not always" },
        { t: "Batch report on every bottle", yes: "", alt: "" },
        { t: "No fillers, sweeteners or artificial colours", yes: "", alt: "Varies" },
        { t: "Daily serving", yes: "2 capsules", alt: "Varies" },
      ],
    },
    source: "Magnesium bisglycinate",
    srcTags: ["FTIR", "XRD", "¹H NMR", "Heavy metals", "Microbial"],
    pairs: ["night-reset"],
    pairLede: "Take Night Onset as you wind down, then Rest Well before bed.",
    pairRole: "Magnesium bisglycinate capsules before bed",
  },
  "night-reset": {
    form: "Stir-in sleep-onset sachet",
    tagline: "Your signal to slow down.",
    promise: "Your signal to slow down.",
    promise2:
      "The first step of the VYTAE sleep ritual — a light, stir-in sachet with 3 g glycine and 200 mg L-theanine, the doses investigated in human sleep studies.",
    metaChips: ["30 sachets", "30 servings", "1 sachet per serving"],
    freeLine: ["No artificial colours", "No fillers", "Third-party tested"],
    perDay: "",
    sub3: "₹[000]",
    sub6: "₹[000]",
    ingredients: "Glycine 3,000 mg · L-Theanine 200 mg. Other ingredients: [To be confirmed].",
    how: "As your evening slows, tear open one sachet. Mix into a glass of water and sip. Take 2 Rest Well capsules 30–60 minutes before bed.",
    store: STORE,
    freeFrom: FREE_BASE,
    reviews: [
      { t: "Mixes easily", q: "The sachet mixes easily and tastes light. It fits right into the routine I already had.", name: CUSTOMER },
      { t: "A calm signal", q: "A calm, simple way to signal the day is done. I know what’s in it and why.", name: CUSTOMER },
      { t: "Short, readable label", q: "I like that the label is short and readable. Nothing hidden.", name: CUSTOMER },
    ],
    dyk: null,
    benefits: null,
    articles: ["glycine-explained", "what-is-l-theanine", "how-we-test", "building-a-ritual"],
    compare: {
      other: "Typical sleep supplements*",
      lede: "Two actives at the doses studied in human research, tested batch by batch, with every report on the pack.",
      note: "*Compared with common over-the-counter sleep supplements.",
      rows: [
        { t: "Actives at studied doses", yes: "", alt: "Not always" },
        { t: TESTED, yes: "", alt: "Not always" },
        { t: REPORT, yes: "", alt: "" },
        { t: "No fillers or artificial colours", yes: "", alt: "Varies" },
        { t: "Daily serving", yes: "1 sachet", alt: "Varies" },
      ],
    },
    source: "Glycine and L-theanine",
    srcTags: STD_TAGS,
    pairs: ["rest-well"],
    pairLede: "Night Onset as you wind down, then Rest Well before bed.",
    pairRole: "Glycine + L-theanine stir-in to wind down",
  },
  "sleep-ritual": {
    form: "Night Onset + Rest Well",
    tagline: "Both steps, one simple evening.",
    promise: "Both steps, one simple evening.",
    promise2:
      "Night Onset as you wind down, Rest Well before bed. The complete VYTAE sleep ritual in one set — at a better price than buying separately.",
    metaChips: ["30 sachets", "60 capsules", "30 nights"],
    freeLine: ["No fillers", "No artificial colours", "No titanium dioxide", "Third-party tested"],
    perDay: "",
    sub3: "₹[0,000]",
    sub6: "₹[0,000]",
    ingredients:
      "Glycine (Night Onset) 3,000 mg · L-Theanine (Night Onset) 200 mg · Magnesium (Rest Well) 200 mg. Other ingredients: Hypromellose (HPMC vegetarian capsule); Night Onset other ingredients [to be confirmed].",
    how: "Stir one Night Onset sachet into water as your evening slows. Take 2 Rest Well capsules 30–60 minutes before sleep. Repeat nightly — results build over 2–3 weeks.",
    store: STORE,
    freeFrom: FREE_BASE,
    reviews: [
      { t: "The simplest part of my day", q: "Night Onset as I wind down, Rest Well before bed. The ritual is the simplest part of my day.", name: CUSTOMER },
      { t: "Easy to stay consistent", q: "Having both steps in one set made it easy to stay consistent.", name: CUSTOMER },
      { t: "A ritual I keep", q: "No big claims, no complicated steps. VYTAE is simply a ritual I actually keep.", name: CUSTOMER },
    ],
    dyk: null,
    benefits: null,
    articles: ["building-a-ritual", "magnesium-form", "glycine-explained", "inside-the-batch-passport"],
    compare: {
      other: "Typical sleep supplements*",
      lede: "Two steps designed together, tested batch by batch, with every report on the pack.",
      note: "*Compared with common over-the-counter sleep supplements.",
      rows: [
        { t: "Two steps designed to work together", yes: "", alt: "" },
        { t: TESTED, yes: "", alt: "Not always" },
        { t: REPORT, yes: "", alt: "" },
        { t: "No fillers or artificial colours", yes: "", alt: "Varies" },
        { t: "Daily serving", yes: "1 sachet + 2 capsules", alt: "Varies" },
      ],
    },
    source: "Every ingredient",
    srcTags: STD_TAGS,
    pairs: [],
    pairLede: "",
    pairRole: "Night Onset + Rest Well · save [00]%",
  },
};

// Questions every product page answers after its own.
export const COMMON_FAQS = [{ q: "When will my order arrive?", a: "Orders are dispatched within 24 hours, and tracking is shared after dispatch." }];

// A blank page for a product added in Shopify without its own copy yet.
export function emptyProductPage(): ProductPage {
  return {
    form: "",
    tagline: "",
    promise: "",
    promise2: "",
    metaChips: [],
    freeLine: [],
    perDay: "",
    sub3: "",
    sub6: "",
    ingredients: "",
    how: "",
    store: STORE,
    freeFrom: FREE_BASE,
    reviews: [],
    dyk: null,
    benefits: null,
    articles: [],
    compare: { other: "Typical supplements*", lede: "", note: "", rows: [] },
    source: "Every ingredient",
    srcTags: STD_TAGS,
    pairs: [],
    pairLede: "",
    pairRole: "",
  };
}
