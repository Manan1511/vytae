// Every editable section of the site. Defaults are the copy the site shipped with: they show until Shopify answers,
// and they are what the setup script seeds into Shopify the first time.
import type { Field, Section } from "./schema";

const link = (key: string, label: string): Field => ({ type: "url", key, label, help: "A page on this site (/shop) or a full https:// link." });

export const MARQUEE_ICONS = ["shield", "barcode", "check", "flask", "leaf"] as const;

export const SECTIONS = {
  announcement: {
    key: "announcement",
    title: "Announcement bar",
    group: "Site-wide",
    description: "The thin strip above the header on every page.",
    fields: [
      { type: "boolean", key: "active", label: "Show the bar" },
      { type: "text", key: "text", label: "Message" },
      { type: "text", key: "linkLabel", label: "Link label", optional: true },
      link("linkHref", "Link"),
    ],
    defaults: {
      active: true,
      text: "Get [10]% off your first order with code [WELCOME10].",
      linkLabel: "Shop now →",
      linkHref: "/shop",
    },
  },

  settings: {
    key: "settings",
    title: "Contact details & social",
    group: "Site-wide",
    description: "Used in the footer, the contact page and every WhatsApp button.",
    fields: [
      { type: "text", key: "whatsapp", label: "WhatsApp number", optional: true, help: "Country code and number, digits only, e.g. 919876543210." },
      { type: "text", key: "email", label: "Support email" },
      { type: "text", key: "responseTime", label: "Response time" },
      { type: "textarea", key: "address", label: "Registered office" },
      link("instagram", "Instagram link"),
      link("x", "X link"),
      link("linkedin", "LinkedIn link"),
    ],
    defaults: {
      whatsapp: "",
      email: "hello@vytae.com",
      responseTime: "Within 1 business day",
      address: "[Company address]",
      instagram: "",
      x: "",
      linkedin: "",
    },
  },

  footer: {
    key: "footer",
    title: "Footer",
    group: "Site-wide",
    fields: [
      { type: "textarea", key: "tagline", label: "Tagline" },
      { type: "textarea", key: "disclaimer", label: "Disclaimer" },
    ],
    defaults: {
      tagline: "Purposeful, science-led formulas for everyday wellness.",
      disclaimer:
        "Food supplements should not be used as a substitute for a varied, balanced diet and a healthy lifestyle. Do not exceed the recommended daily dose. Keep out of reach of children. If you are pregnant, breastfeeding, taking medication or under medical supervision, consult your healthcare professional before use. These products are not intended to diagnose, treat, cure or prevent any disease.",
    },
  },

  "home-hero": {
    key: "home-hero",
    title: "Hero",
    group: "Home page",
    description: "The big banner at the top of the home page. Add more slides to make it a slider.",
    fields: [
      {
        type: "list",
        key: "slides",
        label: "Slides",
        itemLabel: "headline",
        max: 6,
        item: [
          { type: "text", key: "eyebrow", label: "Pill text" },
          { type: "text", key: "headline", label: "Headline" },
          { type: "textarea", key: "lead", label: "Text under the headline" },
          { type: "image", key: "image", label: "Image (desktop)", help: "Wide picture, about 1600×900." },
          { type: "image", key: "mobileImage", label: "Image (phones)", help: "Optional portrait crop, products centred." },
          { type: "text", key: "alt", label: "Image description", optional: true },
        ],
      },
      { type: "text", key: "primaryLabel", label: "First button" },
      { type: "text", key: "secondaryLabel", label: "Second button" },
    ],
    defaults: {
      slides: [
        {
          eyebrow: "VYTAE · Life, Absorbed.",
          headline: "Just what your body needs.",
          lead: "Purposeful, science-led supplements, formulated around what your body can absorb.",
          image: "/assets/hero-night-e.webp",
          mobileImage: "/assets/hero-night-mobile.webp",
          alt: "A VYTAE Night Reset jar and Deep Sleep sachet floating in soft blue light",
        },
      ],
      primaryLabel: "Explore the collection",
      secondaryLabel: "Our science",
    },
  },

  "home-marquee": {
    key: "home-marquee",
    title: "Scrolling standards strip",
    group: "Home page",
    fields: [
      {
        type: "list",
        key: "items",
        label: "Items",
        itemLabel: "label",
        max: 10,
        item: [
          { type: "text", key: "label", label: "Text" },
          { type: "select", key: "icon", label: "Icon", options: [...MARQUEE_ICONS] },
        ],
      },
    ],
    defaults: {
      items: [
        { label: "Third-party tested", icon: "shield" },
        { label: "Batch-traceable", icon: "barcode" },
        { label: "No proprietary blends", icon: "check" },
        { label: "Clear formulations", icon: "flask" },
        { label: "Purposeful ingredients", icon: "leaf" },
      ],
    },
  },

  "home-standard": {
    key: "home-standard",
    title: "The VYTAE Standard",
    group: "Home page",
    description: "Four points around the animated orb. The first two sit on the left, the rest on the right.",
    fields: [
      { type: "text", key: "eyebrow", label: "Small heading" },
      { type: "text", key: "heading", label: "Heading" },
      {
        type: "list",
        key: "items",
        label: "Points",
        itemLabel: "title",
        max: 4,
        item: [
          { type: "text", key: "title", label: "Title" },
          { type: "textarea", key: "body", label: "Text" },
          { type: "text", key: "linkLabel", label: "Batch Passport link label", optional: true, help: "Leave empty for no link." },
        ],
      },
    ],
    defaults: {
      eyebrow: "The VYTAE Standard",
      heading: "Four checks. One standard.",
      items: [
        { title: "Purposeful Formulations", body: "Evidence-backed ingredients, in forms your body absorbs, at doses that matter.", linkLabel: "" },
        { title: "Ingredients Sourced by Vytae", body: "We buy every ingredient ourselves, from trusted global suppliers, to our own purity standards.", linkLabel: "" },
        { title: "Tested for Purity & Safety", body: "Every batch is checked by NABL-accredited labs before it reaches you.", linkLabel: "" },
        { title: "Radical transparency, every batch", body: "Enter the batch number on your pack to trace its journey, source to shelf.", linkLabel: "Check your Batch Passport →" },
      ],
    },
  },

  "home-collection": {
    key: "home-collection",
    title: "Shop by health goal",
    group: "Home page",
    fields: [
      { type: "text", key: "eyebrow", label: "Small heading" },
      { type: "text", key: "heading", label: "Heading" },
      { type: "textarea", key: "lead", label: "Text" },
      { type: "text", key: "linkLabel", label: "Link label" },
    ],
    defaults: {
      eyebrow: "Shop by health goal",
      heading: "Find what your body needs.",
      lead: "Purposeful formulas for everyday health goals. Pick yours and build a routine that fits.",
      linkLabel: "Shop all",
    },
  },

  "home-passport": {
    key: "home-passport",
    title: "Batch Passport banner",
    group: "Home page",
    fields: [
      { type: "text", key: "eyebrow", label: "Small heading" },
      { type: "text", key: "heading", label: "Heading" },
      { type: "textarea", key: "body", label: "Text" },
      { type: "text", key: "buttonLabel", label: "Button" },
      { type: "text", key: "note", label: "Note next to the button" },
    ],
    defaults: {
      eyebrow: "Batch Passport",
      heading: "Check your Batch Passport.",
      body: "Every VYTAE pack has its own Batch Passport: the full record of where its ingredients came from, how it was made and what the lab tests found. Enter the batch number printed on your pack to see it.",
      buttonLabel: "Verify your batch →",
      note: "Batch number on every pack",
    },
  },

  "home-testimonials": {
    key: "home-testimonials",
    title: "Testimonials",
    group: "Home page",
    fields: [
      { type: "text", key: "eyebrow", label: "Small heading" },
      { type: "text", key: "heading", label: "Heading" },
      { type: "text", key: "rating", label: "Average rating", help: "Shown as “4.8 average · 120 reviews”." },
      { type: "text", key: "count", label: "Number of reviews" },
      {
        type: "list",
        key: "reviews",
        label: "Reviews",
        itemLabel: "name",
        max: 24,
        item: [
          { type: "textarea", key: "quote", label: "Quote" },
          { type: "text", key: "name", label: "Name" },
          { type: "text", key: "product", label: "Product" },
        ],
      },
    ],
    defaults: {
      eyebrow: "Testimonials",
      heading: "Nights, as our customers tell it.",
      rating: "[4.8]",
      count: "[000]",
      reviews: [
        { quote: "Sleep comes easier now, and I wake up without that heavy feeling. Two steps I actually keep up with.", name: "Ananya R.", product: "Sleep Ritual" },
        { quote: "I checked my Batch Passport before my first dose. Seeing the lab results for my exact batch sold me.", name: "Karan M.", product: "Rest Well" },
        { quote: "Night Onset mixes in seconds and tastes light. It’s become my signal to put the phone down.", name: "Priya S.", product: "Night Onset" },
        { quote: "No big claims, no complicated steps. Just a routine I actually stick to.", name: "Rohan D.", product: "Sleep Ritual" },
        { quote: "Gentle on my stomach, and I finally feel rested in the mornings.", name: "Meera K.", product: "Rest Well" },
        { quote: "I like knowing exactly what’s in it, and why. The label is short and honest.", name: "Arjun P.", product: "Night Onset" },
      ],
    },
  },

  "home-science": {
    key: "home-science",
    title: "Our science band",
    group: "Home page",
    fields: [
      { type: "text", key: "eyebrow", label: "Small heading" },
      { type: "text", key: "heading", label: "Heading" },
      { type: "textarea", key: "body", label: "Text" },
      { type: "text", key: "buttonLabel", label: "Button" },
    ],
    defaults: {
      eyebrow: "Our Science",
      heading: "Made for what your body absorbs.",
      body: "We look at the details at every stage (the form, the dose and how it works with your body) because consistency matters.",
      buttonLabel: "Discover",
    },
  },

  "home-ugc": {
    key: "home-ugc",
    title: "Community videos",
    group: "Home page",
    fields: [
      { type: "text", key: "eyebrow", label: "Small heading" },
      { type: "text", key: "heading", label: "Heading" },
      { type: "text", key: "linkLabel", label: "Link label" },
      link("linkHref", "Link"),
      {
        type: "list",
        key: "items",
        label: "Tiles",
        itemLabel: "handle",
        max: 12,
        item: [
          { type: "text", key: "product", label: "Product" },
          { type: "text", key: "handle", label: "Creator handle" },
          { type: "image", key: "poster", label: "Cover image", help: "Optional. Without one the tile shows a placeholder." },
        ],
      },
    ],
    defaults: {
      eyebrow: "From our community",
      heading: "Real rituals, real nights.",
      linkLabel: "Share yours @vytae",
      linkHref: "#",
      items: [
        { product: "Sleep Ritual", handle: "@[creator]", poster: "" },
        { product: "Night Onset", handle: "@[creator]", poster: "" },
        { product: "Rest Well", handle: "@[creator]", poster: "" },
        { product: "Sleep Ritual", handle: "@[creator]", poster: "" },
        { product: "Night Onset", handle: "@[creator]", poster: "" },
      ],
    },
  },

  shop: {
    key: "shop",
    title: "Shop page",
    group: "Pages",
    fields: [
      { type: "text", key: "heading", label: "Heading" },
      { type: "textarea", key: "lead", label: "Text" },
      {
        type: "list",
        key: "assurances",
        label: "Assurances (bottom of page)",
        itemLabel: "title",
        max: 4,
        item: [
          { type: "select", key: "icon", label: "Icon", options: ["delivery", "payment", "batch", "whatsapp"] },
          { type: "text", key: "title", label: "Title" },
          { type: "text", key: "body", label: "Text" },
        ],
      },
    ],
    defaults: {
      heading: "Shop VYTAE",
      lead: "Considered formulas, tested batch by batch.",
      assurances: [
        { icon: "delivery", title: "Tracked delivery", body: "Fulfilled and tracked to your door." },
        { icon: "payment", title: "Secure online payments", body: "Pay securely online, with UPI, cards or netbanking." },
        { icon: "batch", title: "Traceable batches", body: "Every pack links to its Batch Passport." },
        { icon: "whatsapp", title: "Help on WhatsApp", body: "Real people, quick answers." },
      ],
    },
  },

  about: {
    key: "about",
    title: "About page",
    group: "Pages",
    fields: [
      { type: "text", key: "eyebrow", label: "Small heading" },
      { type: "text", key: "heading", label: "Heading" },
      { type: "textarea", key: "lead", label: "Intro" },
      { type: "image", key: "image", label: "Wide image" },
      { type: "text", key: "storyEyebrow", label: "Story: small heading" },
      { type: "text", key: "storyHeading", label: "Story: heading" },
      { type: "strings", key: "story", label: "Story: paragraphs" },
      { type: "text", key: "valuesEyebrow", label: "Values: small heading" },
      { type: "text", key: "valuesHeading", label: "Values: heading" },
      {
        type: "list",
        key: "values",
        label: "Values",
        itemLabel: "t",
        max: 3,
        item: [
          { type: "text", key: "t", label: "Name" },
          { type: "textarea", key: "d", label: "Text" },
        ],
      },
      { type: "text", key: "processEyebrow", label: "Process: small heading" },
      { type: "text", key: "processHeading", label: "Process: heading" },
      { type: "image", key: "processImage", label: "Process: image" },
      {
        type: "list",
        key: "steps",
        label: "Process steps",
        itemLabel: "t",
        max: 8,
        item: [
          { type: "text", key: "t", label: "Step" },
          { type: "text", key: "d", label: "Text" },
        ],
      },
      { type: "text", key: "ctaEyebrow", label: "Closing: small heading" },
      { type: "text", key: "ctaHeading", label: "Closing: heading" },
      { type: "text", key: "ctaPrimary", label: "Closing: first button" },
      { type: "text", key: "ctaSecondary", label: "Closing: second button" },
    ],
    defaults: {
      eyebrow: "About VYTAE",
      heading: "We believe wellness should be easy to trust.",
      lead: "VYTAE makes considered supplements for everyday rituals: clearly formulated, carefully made and traceable down to the batch.",
      image: "/assets/life-group.webp",
      storyEyebrow: "Our story",
      storyHeading: "Why we started VYTAE.",
      story: [
        "Choosing a supplement shouldn’t require a chemistry degree. Too often, labels are crowded, claims are loud and it’s hard to know what’s actually inside.",
        "We started VYTAE to do the opposite: fewer, purposeful ingredients; plain-language labels; and a Batch Passport on every pack so you can see exactly where your batch came from.",
        "Our first ritual is sleep. It won’t be our last. [Founder story: to be confirmed.]",
      ],
      valuesEyebrow: "Our values",
      valuesHeading: "What we stand for.",
      values: [
        { t: "Trust", d: "Clear labels, honest language and a Batch Passport behind every batch." },
        { t: "Science", d: "Ingredients chosen for a defined role, in forms and amounts with a reason behind them." },
        { t: "Ritual", d: "Simple steps designed to fit into the routines you already have." },
      ],
      processEyebrow: "How we work",
      processHeading: "From formula to front door.",
      processImage: "/assets/test-tubes.webp",
      steps: [
        { t: "Formulate", d: "Every ingredient earns its place." },
        { t: "Source", d: "Raw materials from qualified suppliers." },
        { t: "Make & test", d: "Produced and checked against defined specifications." },
        { t: "Trace", d: "Each batch recorded and linked to its Batch Passport." },
      ],
      ctaEyebrow: "Get started",
      ctaHeading: "Start your VYTAE ritual.",
      ctaPrimary: "Shop the collection",
      ctaSecondary: "Read the science",
    },
  },

  contact: {
    key: "contact",
    title: "Contact page",
    group: "Pages",
    description: "Email, response time and address come from “Contact details & social”.",
    fields: [
      { type: "text", key: "eyebrow", label: "Small heading" },
      { type: "text", key: "heading", label: "Heading" },
      { type: "textarea", key: "lead", label: "Intro" },
      { type: "text", key: "whatsappTitle", label: "WhatsApp card title" },
      { type: "text", key: "whatsappNote", label: "WhatsApp card text" },
      { type: "strings", key: "topics", label: "Enquiry topics" },
      { type: "text", key: "successTitle", label: "After sending: heading" },
      { type: "text", key: "successBody", label: "After sending: text" },
    ],
    defaults: {
      eyebrow: "Contact",
      heading: "We’re here to help.",
      lead: "Questions about an order, a product or your Batch Passport? Send us a note, or chat with us directly.",
      whatsappTitle: "Chat on WhatsApp",
      whatsappNote: "Real people, quick answers.",
      topics: ["Order", "Product", "Returns", "Partnerships", "Other"],
      successTitle: "Thank you. We’ve got it.",
      successBody: "We’ll reply to your email within one business day.",
    },
  },

  "not-found": {
    key: "not-found",
    title: "404 page",
    group: "Pages",
    fields: [
      { type: "text", key: "heading", label: "Heading" },
      { type: "textarea", key: "body", label: "Text" },
      {
        type: "list",
        key: "links",
        label: "Suggested links",
        itemLabel: "label",
        max: 6,
        item: [
          { type: "text", key: "label", label: "Label" },
          { type: "text", key: "note", label: "Note" },
          link("to", "Link"),
        ],
      },
    ],
    defaults: {
      heading: "This page is off the shelf.",
      body: "The page you were looking for doesn’t exist or has moved. Here is where most people are headed.",
      links: [
        { label: "Shop all products", note: "Night Onset, Rest Well and The Sleep Ritual", to: "/shop" },
        { label: "Our science", note: "Ingredient notes and the research behind them", to: "/science" },
        { label: "Check a Batch Passport", note: "See what your batch went through", to: "/batch" },
        { label: "Talk to us", note: "Questions about an order or a product", to: "/contact" },
      ],
    },
  },
} satisfies Record<string, Section>;

export type SectionKey = keyof typeof SECTIONS;
export type SectionData<K extends SectionKey> = (typeof SECTIONS)[K]["defaults"];

export const SECTION_LIST: Section[] = Object.values(SECTIONS) as Section[];

export function findSection(key: string): Section | undefined {
  return (SECTIONS as Record<string, Section>)[key];
}
