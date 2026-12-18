/**
 * Centralized English UI copy structured so Urdu ("ur") can be added cleanly later
 * without refactoring components.
 */
export const copy = {
  locale: "en-PK",
  dir: "ltr" as const,
  brand: {
    name: "Jaise Ho",
    tagline: "Style, in every size.",
    subtitle: "Trend-led, size-inclusive Western & Festive fashion crafted for Pakistan.",
    currency: "PKR",
  },
  nav: {
    home: "Home",
    shop: "Shop All",
    women: "Women",
    men: "Men",
    western: "Western Wear",
    festive: "Festive Wear",
    sizeGuide: "Size Guide",
    collaborate: "Collaborate",
    about: "About",
    trackOrder: "Track Order",
    contact: "Contact",
    faq: "FAQ",
  },
  home: {
    heroEyebrow: "Inclusive Fashion · Pakistan",
    heroTitle: "Wear what you love, just as you are.",
    heroSubtitle:
      "Modern Western and Festive silhouettes designed for real proportions — with transparent garment measurements starting from 23 inches chest onwards and honest PKR pricing.",
    ctaWomen: "Shop Women",
    ctaMen: "Shop Men",
    statementTitle: "Fashion for every body.",
    statementBody:
      "Finding trend-led, well-cut clothing in extended sizes shouldn't mean settling for plain basics or inflated prices. Jaise Ho designs contemporary everyday and festive wear with clear measurements, breathable local-friendly fabrics, and zero compromises on style.",
  },
  tryBeforePay: {
    badge: "Subject to Courier & Area Eligibility",
    title: "Try Before You Pay",
    shortSummary:
      "Request an on-delivery try-on window at checkout for eligible cities. Availability depends on confirmed courier partner support and our published policy.",
  },
  collaboration: {
    title: "Have a design idea? Create with Jaise Ho.",
    subtitle:
      "We partner with independent designers, illustrators, brands, and everyday creatives across Pakistan. Selected designs receive full attribution and written licensing terms.",
    cta: "Submit Your Idea",
  },
} as const;

export type CopyDictionary = typeof copy;
