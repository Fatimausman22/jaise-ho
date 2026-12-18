import crypto from "node:crypto";
import { getDb } from "./client";

export interface SiteSettingsMap {
  announcement: {
    enabled: boolean;
    text: string;
    linkText: string;
    linkHref: string;
  };
  shipping: {
    standardFeePaisa: number;
    freeShippingThresholdPaisa: number;
    estimatedDaysText: string;
    codEnabled: boolean;
    supportedCities: string[];
  };
  tryBeforePay: {
    enabled: boolean;
    eligibleCities: string[];
    tryWindowMinutes: number;
    partialAcceptanceAllowed: boolean;
    deliveryFeeOnDeclinePaisa: number;
    policySummary: string;
  };
  contact: {
    email: string;
    phone: string;
    whatsapp: string;
    city: string;
    supportHours: string;
  };
  policies: {
    shippingReturns: string;
    privacy: string;
    terms: string;
    collaborationTerms: string;
  };
  payments: {
    codEnabled: boolean;
    jazzcashEnabled: boolean;
    jazzcashAccountTitle: string;
    jazzcashNumber: string;
    easypaisaEnabled: boolean;
    easypaisaAccountTitle: string;
    easypaisaNumber: string;
    bankTransferEnabled: boolean;
    bankName: string;
    bankAccountTitle: string;
    bankIban: string;
  };
}

export const DEFAULT_SITE_SETTINGS: SiteSettingsMap = {
  announcement: {
    enabled: true,
    text: "Cash on Delivery across Pakistan · Free shipping on orders Rs. 3,500+ · New Winter Collection",
    linkText: "Shop Winter Edit",
    linkHref: "/shop",
  },
  shipping: {
    standardFeePaisa: 19900, // Rs. 199 (editable by admin)
    freeShippingThresholdPaisa: 350000, // Rs. 3,500 (editable by admin)
    estimatedDaysText: "3–5 working days in major cities; 5–7 working days nationwide",
    codEnabled: true,
    supportedCities: [
      "Lahore",
      "Karachi",
      "Islamabad",
      "Rawalpindi",
      "Faisalabad",
      "Multan",
      "Peshawar",
      "Quetta",
      "Sialkot",
      "Gujranwala",
      "Hyderabad",
      "Bahawalpur",
    ],
  },
  tryBeforePay: {
    enabled: true,
    eligibleCities: ["Lahore", "Karachi", "Islamabad", "Rawalpindi"],
    tryWindowMinutes: 15,
    partialAcceptanceAllowed: true,
    deliveryFeeOnDeclinePaisa: 25000, // Rs. 250
    policySummary:
      "Try Before You Pay is an eligibility-based service subject to confirmed courier partner support in your delivery area. When approved, you may inspect and try on unworn garments within the agreed window before paying for the items you keep. Tags must remain attached and garments must stay in original condition.",
  },
  contact: {
    email: "care@jaiseho.pk",
    phone: "+92 300 0000000 (Demo)",
    whatsapp: "+92 300 0000000 (Demo)",
    city: "Lahore, Pakistan",
    supportHours: "Monday – Saturday, 10:00 AM – 7:00 PM PKT",
  },
  policies: {
    shippingReturns:
      "DRAFT POLICY (Owner Review Required): Orders are dispatched nationwide in Pakistan via Cash on Delivery (COD). Standard delivery charges are configured by Jaise Ho and shown transparently at checkout. Exchanges for size or verified manufacturing defects are accepted within 7 days of delivery provided items are unworn, unwashed, and have original tags attached. Try Before You Pay requests are reviewed per delivery zone and courier capability.",
    privacy:
      "DRAFT PRIVACY POLICY (Owner Review Required): Jaise Ho collects only the personal information needed to fulfil orders, provide customer support, manage accounts, and review collaboration submissions. We do not sell customer data, do not collect sensitive health data, and never infer sizing from body weight. Customers may request account or data deletion by contacting our support team.",
    terms:
      "DRAFT TERMS OF SERVICE (Owner Review Required): All prices are listed in Pakistani Rupees (PKR). Product availability is confirmed on the server at checkout. Demo catalogue entries are clearly labelled until replaced with verified production inventory. Local Pakistani consumer protection, e-commerce, tax, and courier terms should be legally reviewed by the brand owner prior to commercial launch.",
    collaborationTerms:
      "DRAFT COLLABORATION TERMS (Owner Review Required): Submitting a design idea to Jaise Ho does NOT transfer ownership of your work. If Jaise Ho selects a submission for production, both parties will sign written licensing, attribution, and compensation/royalty terms before manufacturing or sale.",
  },
  payments: {
    codEnabled: true,
    jazzcashEnabled: true,
    jazzcashAccountTitle: "Jaise Ho Store (Demo)",
    jazzcashNumber: "0300-0000000 (Update in Admin)",
    easypaisaEnabled: true,
    easypaisaAccountTitle: "Jaise Ho Store (Demo)",
    easypaisaNumber: "0345-0000000 (Update in Admin)",
    bankTransferEnabled: true,
    bankName: "Meezan Bank / Raast (Demo)",
    bankAccountTitle: "Jaise Ho Store (Demo)",
    bankIban: "PK00MEZN0000000000000000 (Update in Admin)",
  },
};

export function seedDatabase(): { seeded: boolean; message: string } {
  const db = getDb();

  // Always ensure default site_settings exist (insert if missing)
  const insertSetting = db.prepare(
    `INSERT OR IGNORE INTO site_settings (key, value_json) VALUES (?, ?)`
  );
  for (const [key, val] of Object.entries(DEFAULT_SITE_SETTINGS)) {
    insertSetting.run(key, JSON.stringify(val));
  }

  const existingProducts = db.prepare(`SELECT COUNT(*) as c FROM products`).get() as { c: number };
  if (existingProducts.c > 0) {
    return { seeded: false, message: "Database already contains products; skipped demo seed." };
  }

  // 1. Categories (Separate Male & Female Pakistani Winter Festive + Western Wear)
  const catWesternId = "cat-western-wear";
  const catWomenFestiveId = "cat-women-festive-wear";
  const catMenFestiveId = "cat-men-festive-wear";
  const insertCategory = db.prepare(
    `INSERT OR IGNORE INTO categories (id, slug, name, description, collection_type, image_url, sort_order, is_active)
     VALUES (?, ?, ?, ?, ?, ?, ?, 1)`
  );
  insertCategory.run(
    catWesternId,
    "western-wear",
    "Western Wear",
    "Tailored winter trenches, knit co-ords, structured overshirts, and breathable everyday silhouettes cut for extended proportions.",
    "western",
    "/images/editorial/ww-ivory-trench.jpg",
    1
  );
  insertCategory.run(
    catWomenFestiveId,
    "women-festive-wear",
    "Women's Winter Festive",
    "Pakistani-inspired winter festive velvet shawl suits, embroidered karandi 3-piece ensembles, and luminous silk-blend silhouettes.",
    "festive",
    "/images/editorial/wf-velvet-shawl.jpg",
    2
  );
  insertCategory.run(
    catMenFestiveId,
    "men-festive-wear",
    "Men's Winter Festive",
    "Pakistani winter festive karandi and wool-blend kurtas paired with woven winter shawls and structured tailoring for real chest room.",
    "festive",
    "/images/editorial/mf-black-karandi.jpg",
    3
  );

  // 2. Size Charts (Chest starting at 23 inches onwards — clearly documented as flat garment chest width OR configurable)
  const insertChart = db.prepare(
    `INSERT OR IGNORE INTO size_charts
     (id, slug, name, garment_type, gender, measurement_unit, measurement_method, fit_guidance, how_to_measure, convention_confirmed)
     VALUES (?, ?, ?, ?, ?, 'inches', ?, ?, ?, 0)`
  );
  const insertRow = db.prepare(
    `INSERT INTO size_chart_rows
     (id, size_chart_id, size_label, chest_in, waist_in, hip_in, shoulder_in, sleeve_in, length_in, notes, sort_order)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  );

  const chartWomenTopsId = "chart-women-tops";
  insertChart.run(
    chartWomenTopsId,
    "women-tops-kurtas",
    "Women's Shirts, Tunics & Kurtas (23″+ Chest Width)",
    "Tops & Kurtas",
    "women",
    "finished_garment",
    "Relaxed to regular modern cut. Values below represent flat finished-garment chest width (armpit to armpit, starting at 23 inches — equivalent to 46 inches full circumference) unless updated by the brand owner to full-chest convention.",
    "Lay a similar garment you love flat on a table. Measure straight across from armpit seam to armpit seam in inches (or switch to centimetres below). Compare with our finished-garment chart and allow 1–2 inches of ease for a relaxed drape.",
  );

  const womenRows = [
    ["JH-23", 23.0, 22.0, 25.0, 16.5, 22.0, 29.0, "Relaxed drape"],
    ["JH-25", 25.0, 24.0, 27.0, 17.5, 22.5, 30.0, "Relaxed drape"],
    ["JH-27", 27.0, 26.0, 29.0, 18.5, 23.0, 31.0, "Generous ease"],
    ["JH-29", 29.0, 28.0, 31.0, 19.5, 23.5, 32.0, "Generous ease"],
    ["JH-31", 31.0, 30.0, 33.0, 20.5, 24.0, 33.0, "Extended relaxed cut"],
    ["JH-33", 33.0, 32.0, 35.0, 21.5, 24.5, 34.0, "Extended relaxed cut"],
  ] as const;
  womenRows.forEach((r, idx) => {
    insertRow.run(crypto.randomUUID(), chartWomenTopsId, r[0], r[1], r[2], r[3], r[4], r[5], r[6], r[7], idx + 1);
  });

  const chartMenTopsId = "chart-men-tops";
  insertChart.run(
    chartMenTopsId,
    "men-shirts-kurtas",
    "Men's Shirts, Overshirts & Kurtas (23″+ Chest Width)",
    "Shirts, Kurtas & Waistcoats",
    "men",
    "finished_garment",
    "Structured shoulder with comfortable chest and midsection room. Measurements shown are finished-garment flat chest width starting from 23 inches onwards (owner-configurable before launch).",
    "Measure a well-fitting shirt or kurta laid flat from underarm to underarm in inches. For layering pieces like overshirts and waistcoats, choose 1 inch wider than your base shirt.",
  );

  const menRows = [
    ["JH-23", 23.0, 22.5, 23.5, 18.5, 24.5, 30.0, "Regular modern fit"],
    ["JH-25", 25.0, 24.5, 25.5, 19.5, 25.0, 31.0, "Regular modern fit"],
    ["JH-27", 27.0, 26.5, 27.5, 20.5, 25.5, 32.0, "Relaxed comfort fit"],
    ["JH-29", 29.0, 28.5, 29.5, 21.5, 26.0, 33.0, "Relaxed comfort fit"],
    ["JH-31", 31.0, 30.5, 31.5, 22.5, 26.5, 34.0, "Extended tailored fit"],
    ["JH-33", 33.0, 32.5, 33.5, 23.5, 27.0, 35.0, "Extended tailored fit"],
  ] as const;
  menRows.forEach((r, idx) => {
    insertRow.run(crypto.randomUUID(), chartMenTopsId, r[0], r[1], r[2], r[3], r[4], r[5], r[6], r[7], idx + 1);
  });

  // 3. 11 Distinct Demo Products — every article has its OWN unique editorial photo & exact matching colour
  const demoProducts = [
    // --- PINTEREST-INSPIRED CARDIGANS & WINTER HOODIES (9 unique real-photo articles) ---
    {
      id: "prod-pin-pink-bow-cardigan",
      slug: "blush-pink-ribbon-bow-cable-cardigan",
      name: "Blush Pink Ribbon-Bow Cable Cardigan",
      description:
        "DEMO PRODUCT: Pinterest-inspired chunky blush-pink cable-knit cardigan finished with delicate ivory sleeve bows, balloon sleeves, and warm wooden buttons.",
      gender: "women",
      category_id: catWesternId,
      product_type: "Cardigan",
      price_paisa: 239900, // Rs. 2,399
      compare_at_paisa: 289900,
      fabric: "Soft Chunky Cotton-Acrylic Winter Knit (Non-itchy)",
      care_instructions: "Gentle cold hand wash or mesh-bag delicate cycle. Dry flat.",
      fit_notes: "Cozy relaxed balloon-sleeve silhouette with comfortable bust room.",
      model_notes: null,
      size_chart_id: chartWomenTopsId,
      is_featured: 1,
      is_new_arrival: 1,
      is_bestseller: 1,
      collaboration_credit: null,
      image: "/images/editorial/pin-cardigan-pink-bow.jpg",
      colors: [{ name: "Blush Pink", hex: "#DCA3A8" }],
      sizes: ["JH-23", "JH-25", "JH-27", "JH-29", "JH-31", "JH-33"],
    },
    {
      id: "prod-pin-sage-cable-cardigan",
      slug: "sage-green-chunky-cable-knit-cardigan",
      name: "Sage Green Chunky Cable-Knit Cardigan",
      description:
        "DEMO PRODUCT: Cozy sage-green chunky cable-knit button cardigan with deep ribbed cuffs, tortoiseshell buttons, and a relaxed everyday winter cut.",
      gender: "women",
      category_id: catWesternId,
      product_type: "Cardigan",
      price_paisa: 229900, // Rs. 2,299
      compare_at_paisa: 279900,
      fabric: "Soft Chunky Winter Knit Blend",
      care_instructions: "Cold gentle wash. Dry flat to keep knit structure.",
      fit_notes: "Relaxed drop-shoulder drape ideal for layering over tees and kurtis.",
      model_notes: null,
      size_chart_id: chartWomenTopsId,
      is_featured: 1,
      is_new_arrival: 1,
      is_bestseller: 1,
      collaboration_credit: null,
      image: "/images/editorial/pin-cardigan-sage.jpg",
      colors: [{ name: "Soft Sage", hex: "#A8B59B" }],
      sizes: ["JH-23", "JH-25", "JH-27", "JH-29", "JH-31"],
    },
    {
      id: "prod-pin-hearts-cardigan",
      slug: "ivory-crimson-hearts-knit-cardigan",
      name: "Ivory Crimson-Heart Appliqué Cardigan",
      description:
        "DEMO PRODUCT: Viral Pinterest-aesthetic warm ivory ribbed cardigan featuring plush crimson heart appliqués across the front and sleeves with wooden buttons.",
      gender: "women",
      category_id: catWesternId,
      product_type: "Cardigan",
      price_paisa: 249900, // Rs. 2,499
      compare_at_paisa: 299900,
      fabric: "Plush Ribbed Winter Knit with Felt-Style Appliqué",
      care_instructions: "Hand wash cold inside-out. Dry flat.",
      fit_notes: "Relaxed cozy silhouette with generous sleeve width.",
      model_notes: null,
      size_chart_id: chartWomenTopsId,
      is_featured: 1,
      is_new_arrival: 1,
      is_bestseller: 1,
      collaboration_credit: null,
      image: "/images/editorial/pin-cardigan-hearts.jpg",
      colors: [{ name: "Warm Ivory", hex: "#F4EDE1" }],
      sizes: ["JH-23", "JH-25", "JH-27", "JH-29", "JH-31"],
    },
    {
      id: "prod-pin-black-bow-cardigan",
      slug: "oatmeal-velvet-bow-knit-cardigan",
      name: "Oatmeal Velvet-Bow Knit Cardigan",
      description:
        "DEMO PRODUCT: Chic oatmeal-beige soft-knit cardigan accented with dainty black velvet bows and matte wooden buttons — effortless coffee-run and campus winter style.",
      gender: "women",
      category_id: catWesternId,
      product_type: "Cardigan",
      price_paisa: 249900, // Rs. 2,499
      compare_at_paisa: null,
      fabric: "Soft Mid-Weight Cotton-Blend Winter Knit",
      care_instructions: "Gentle cold hand wash. Lay flat to dry.",
      fit_notes: "Relaxed modern cut designed to drape smoothly without pulling at buttons.",
      model_notes: null,
      size_chart_id: chartWomenTopsId,
      is_featured: 1,
      is_new_arrival: 1,
      is_bestseller: 0,
      collaboration_credit: null,
      image: "/images/editorial/pin-cardigan-black-bow.jpg",
      colors: [{ name: "Oatmeal Beige", hex: "#E5D5BF" }],
      sizes: ["JH-23", "JH-25", "JH-27", "JH-29", "JH-31"],
    },
    {
      id: "prod-pin-taupe-daisy-cardigan",
      slug: "taupe-daisy-embroidered-cable-cardigan",
      name: "Taupe Daisy Embroidered Cable Cardigan",
      description:
        "DEMO PRODUCT: Warm mocha-taupe chunky cable-knit cardigan adorned with delicate hand-style white daisy embroidery down the front panels and sleeves.",
      gender: "women",
      category_id: catWesternId,
      product_type: "Cardigan",
      price_paisa: 259900, // Rs. 2,599
      compare_at_paisa: 310000,
      fabric: "Chunky Embroidered Winter Cable Knit",
      care_instructions: "Cold hand wash separately. Dry flat.",
      fit_notes: "Cozy relaxed fit with soft ribbed waistband.",
      model_notes: null,
      size_chart_id: chartWomenTopsId,
      is_featured: 1,
      is_new_arrival: 1,
      is_bestseller: 0,
      collaboration_credit: null,
      image: "/images/editorial/pin-cardigan-taupe-daisy.jpg",
      colors: [{ name: "Warm Taupe", hex: "#8E7A6D" }],
      sizes: ["JH-23", "JH-25", "JH-27", "JH-29", "JH-31", "JH-33"],
    },
    {
      id: "prod-pin-striped-cardigan",
      slug: "ivory-navy-breton-striped-cardigan",
      name: "Ivory & Navy Breton Striped Cardigan",
      description:
        "DEMO PRODUCT: Timeless Pinterest-inspired ivory and navy striped knit cardigan with relaxed sleeves and classic tortoise buttons.",
      gender: "women",
      category_id: catWesternId,
      product_type: "Cardigan",
      price_paisa: 219900, // Rs. 2,199
      compare_at_paisa: null,
      fabric: "Soft Cotton-Rich Winter Knit",
      care_instructions: "Machine wash cold gentle cycle. Dry flat.",
      fit_notes: "Easy everyday boxy-relaxed fit.",
      model_notes: null,
      size_chart_id: chartWomenTopsId,
      is_featured: 0,
      is_new_arrival: 1,
      is_bestseller: 0,
      collaboration_credit: null,
      image: "/images/editorial/pin-cardigan-striped.jpg",
      colors: [{ name: "Ivory Stripe", hex: "#F2EFE9" }],
      sizes: ["JH-23", "JH-25", "JH-27", "JH-29", "JH-31"],
    },
    {
      id: "prod-pin-lilac-cardigan",
      slug: "soft-lilac-ribbed-balloon-cardigan",
      name: "Soft Lilac Ribbed Balloon Cardigan",
      description:
        "DEMO PRODUCT: Dreamy pastel-lilac chunky vertical-ribbed cardigan with plush balloon sleeves and wooden buttons for effortless winter warmth.",
      gender: "women",
      category_id: catWesternId,
      product_type: "Cardigan",
      price_paisa: 219900, // Rs. 2,199
      compare_at_paisa: 259900,
      fabric: "Fluffy Ribbed Winter Knit Blend",
      care_instructions: "Gentle cold wash. Dry flat.",
      fit_notes: "Relaxed cozy cut with soft stretch.",
      model_notes: null,
      size_chart_id: chartWomenTopsId,
      is_featured: 0,
      is_new_arrival: 1,
      is_bestseller: 0,
      collaboration_credit: null,
      image: "/images/editorial/pin-cardigan-lilac.jpg",
      colors: [{ name: "Soft Lilac", hex: "#C2A8D1" }],
      sizes: ["JH-23", "JH-25", "JH-27", "JH-29", "JH-31"],
    },
    {
      id: "prod-pin-maroon-bow-hoodie",
      slug: "deep-maroon-embroidered-bow-hoodie",
      name: "Deep Maroon Embroidered Bow Fleece Hoodie",
      description:
        "DEMO PRODUCT: Pinterest-favourite deep maroon oversized fleece hoodie with crisp white minimalist bow embroidery on the chest, double-lined hood, and roomy kangaroo pocket.",
      gender: "women",
      category_id: catWesternId,
      product_type: "Hoodie",
      price_paisa: 189900, // Rs. 1,899
      compare_at_paisa: 239900,
      fabric: "80% Cotton, 20% Heavy Brushed Winter Fleece (340 GSM)",
      care_instructions: "Machine wash cold inside-out. Line dry or tumble low.",
      fit_notes: "Oversized cozy drop-shoulder fit designed for effortless winter layering.",
      model_notes: null,
      size_chart_id: chartWomenTopsId,
      is_featured: 1,
      is_new_arrival: 1,
      is_bestseller: 1,
      collaboration_credit: null,
      image: "/images/editorial/pin-hoodie-maroon-bow.jpg",
      colors: [{ name: "Deep Maroon", hex: "#4D1B22" }],
      sizes: ["JH-23", "JH-25", "JH-27", "JH-29", "JH-31", "JH-33"],
    },
    {
      id: "prod-pin-brown-teddy-hoodie",
      slug: "chocolate-brown-teddy-oversized-hoodie",
      name: "Chocolate Brown Cozy Teddy Fleece Hoodie",
      description:
        "DEMO PRODUCT: Warm chocolate-brown heavyweight unisex fleece hoodie featuring playful twin-teddy artwork on the chest, plush brushed interior, and relaxed winter proportions.",
      gender: "unisex",
      category_id: catWesternId,
      product_type: "Hoodie",
      price_paisa: 209900, // Rs. 2,099
      compare_at_paisa: 259900,
      fabric: "80% Combed Cotton, 20% Heavy Brushed Fleece (360 GSM)",
      care_instructions: "Machine wash cold inside-out. Do not iron directly over print.",
      fit_notes: "Unisex boxy oversized winter fit with generous shoulder and chest room.",
      model_notes: null,
      size_chart_id: chartMenTopsId,
      is_featured: 1,
      is_new_arrival: 1,
      is_bestseller: 1,
      collaboration_credit: null,
      image: "/images/editorial/pin-hoodie-brown-teddy.jpg",
      colors: [{ name: "Chocolate Brown", hex: "#462A1D" }],
      sizes: ["JH-23", "JH-25", "JH-27", "JH-29", "JH-31", "JH-33"],
    },

    // --- WOMEN'S WESTERN WEAR (4 unique articles) ---
    {
      id: "prod-sara-ivory-trench",
      slug: "sara-ivory-belted-winter-trench",
      name: "Sara Ivory Belted Winter Trench",
      description:
        "DEMO PRODUCT: Tailored warm-ivory mid-weight twill winter trench with storm-flap detailing, deep welt pockets, and a generous tie belt cut specifically for extended shoulders and arms.",
      gender: "women",
      category_id: catWesternId,
      product_type: "Coat / Trench",
      price_paisa: 349900, // Rs. 3,499
      compare_at_paisa: 420000,
      fabric: "Brushed Cotton-Blend Winter Twill with Satin Lining",
      care_instructions: "Dry clean recommended. Steam gently on low heat.",
      fit_notes: "Structured yet relaxed through the upper arm and bust so winter knits layer effortlessly underneath.",
      model_notes: null,
      size_chart_id: chartWomenTopsId,
      is_featured: 1,
      is_new_arrival: 1,
      is_bestseller: 1,
      collaboration_credit: null,
      image: "/images/editorial/ww-ivory-trench.jpg",
      colors: [{ name: "Warm Ivory", hex: "#F2EAE0" }],
      sizes: ["JH-23", "JH-25", "JH-27", "JH-29", "JH-31"],
    },
    {
      id: "prod-hira-plum-knit-coord",
      slug: "hira-plum-ribbed-winter-knit-coord",
      name: "Hira Deep Plum Ribbed Knit Co-ord",
      description:
        "DEMO PRODUCT: Cozy two-piece winter knit set in our signature deep plum — featuring a relaxed mock-neck sweater and matching fluid straight-leg knit trousers.",
      gender: "women",
      category_id: catWesternId,
      product_type: "Co-ord Set",
      price_paisa: 269900, // Rs. 2,699
      compare_at_paisa: 320000,
      fabric: "Soft Viscose-Cotton Winter Rib Knit (Non-itchy)",
      care_instructions: "Cold gentle wash in mesh bag. Dry flat to keep shape.",
      fit_notes: "Relaxed drape with gentle stretch and non-clinging straight trouser cut.",
      model_notes: null,
      size_chart_id: chartWomenTopsId,
      is_featured: 1,
      is_new_arrival: 1,
      is_bestseller: 0,
      collaboration_credit: null,
      image: "/images/editorial/ww-plum-knit-coord.jpg",
      colors: [{ name: "Deep Plum", hex: "#512D45" }],
      sizes: ["JH-23", "JH-25", "JH-27", "JH-29", "JH-31", "JH-33"],
    },
    {
      id: "prod-zoya-linen-coord",
      slug: "zoya-terracotta-linen-coord-set",
      name: "Zoya Terracotta Linen Co-ord Set",
      description:
        "DEMO PRODUCT: A breathable two-piece cotton-linen co-ord featuring a relaxed camp-collar tunic and fluid wide-leg trousers with deep side pockets and an elasticated back waistband.",
      gender: "women",
      category_id: catWesternId,
      product_type: "Co-ord Set",
      price_paisa: 249900, // Rs. 2,499
      compare_at_paisa: 299900,
      fabric: "60% Cotton, 40% Breathable Linen Blend (165 GSM)",
      care_instructions: "Cold gentle machine wash with similar colours. Line dry in shade.",
      fit_notes: "Relaxed silhouette with soft shoulder drop and side slits for easy movement.",
      model_notes: null,
      size_chart_id: chartWomenTopsId,
      is_featured: 1,
      is_new_arrival: 0,
      is_bestseller: 1,
      collaboration_credit: null,
      image: "/images/editorial/hero-editorial.jpg",
      colors: [{ name: "Terracotta Clay", hex: "#C9785D" }],
      sizes: ["JH-23", "JH-25", "JH-27", "JH-29", "JH-31"],
    },
    {
      id: "prod-amna-sage-wrap-blouse",
      slug: "amna-sage-pleated-wrap-blouse",
      name: "Amna Sage Pleated Wrap Blouse",
      description:
        "DEMO PRODUCT: An elevated everyday wrap blouse in soft sage viscose crepe with a secure inner tie, softly draped sleeves, and a flattering V-neckline.",
      gender: "women",
      category_id: catWesternId,
      product_type: "Shirt / Blouse",
      price_paisa: 169900, // Rs. 1,699
      compare_at_paisa: null,
      fabric: "100% Matte Viscose Crepe (Non-sheer)",
      care_instructions: "Hand wash cold or delicate cycle. Hang dry to preserve pleats.",
      fit_notes: "Adjustable wrap waist for flexible comfort throughout the day.",
      model_notes: null,
      size_chart_id: chartWomenTopsId,
      is_featured: 0,
      is_new_arrival: 1,
      is_bestseller: 0,
      collaboration_credit: null,
      image: "/images/editorial/cat-western.jpg",
      colors: [{ name: "Soft Sage", hex: "#A8B5A0" }],
      sizes: ["JH-23", "JH-25", "JH-27", "JH-29", "JH-31", "JH-33"],
    },

    // --- WOMEN'S PAKISTANI WINTER FESTIVE WEAR (3 unique articles) ---
    {
      id: "prod-zainab-emerald-velvet-shawl",
      slug: "zainab-emerald-velvet-winter-shawl-suit",
      name: "Zainab Emerald Velvet Winter Shawl Suit",
      description:
        "DEMO PRODUCT: Pakistani winter festive statement in rich 9000-micro velvet with antique-gold zardozi neckline embroidery, paired with a full-length embroidered velvet shawl and raw-silk trousers.",
      gender: "women",
      category_id: catWomenFestiveId,
      product_type: "Velvet Festive Suit",
      price_paisa: 429900, // Rs. 4,299
      compare_at_paisa: 499900,
      fabric: "Plush Winter Micro-Velvet with Soft Cotton-Silk Lining",
      care_instructions: "Dry clean only. Steam lightly from the reverse side.",
      fit_notes: "Regal straight-cut shirt with generous armhole and sleeve ease designed for winter wedding evenings.",
      model_notes: null,
      size_chart_id: chartWomenTopsId,
      is_featured: 1,
      is_new_arrival: 1,
      is_bestseller: 1,
      collaboration_credit: null,
      image: "/images/editorial/wf-velvet-shawl.jpg",
      colors: [{ name: "Emerald Velvet", hex: "#144A3B" }],
      sizes: ["JH-23", "JH-25", "JH-27", "JH-29", "JH-31", "JH-33"],
    },
    {
      id: "prod-maham-maroon-karandi-suit",
      slug: "maham-maroon-karandi-winter-suit",
      name: "Maham Maroon Karandi Tilla 3-Piece",
      description:
        "DEMO PRODUCT: Warm Pakistani winter karandi three-piece suit adorned with delicate antique-gold tilla work along the neckline and sleeves, finished with an organza-bordered winter shawl.",
      gender: "women",
      category_id: catWomenFestiveId,
      product_type: "Karandi 3-Piece",
      price_paisa: 329900, // Rs. 3,299
      compare_at_paisa: 389900,
      fabric: "100% Textured Winter Karandi with Embroidered Shawl",
      care_instructions: "Dry clean or gentle cold hand wash separately.",
      fit_notes: "Comfortable A-line drape with breathable warmth for winter dawat and festive gatherings.",
      model_notes: null,
      size_chart_id: chartWomenTopsId,
      is_featured: 1,
      is_new_arrival: 1,
      is_bestseller: 0,
      collaboration_credit: null,
      image: "/images/editorial/wf-maroon-karandi.jpg",
      colors: [{ name: "Deep Maroon", hex: "#6B1F2B" }],
      sizes: ["JH-23", "JH-25", "JH-27", "JH-29", "JH-31"],
    },
    {
      id: "prod-noor-plum-festive-kurta",
      slug: "noor-deep-plum-embroidered-festive-kurta",
      name: "Noor Deep Plum Embroidered Festive Set",
      description:
        "DEMO PRODUCT: Contemporary Pakistani winter festive ensemble in luminous cotton-silk blend with fine antique-gold resham threadwork along the neckline and cuffs, paired with straight tailored trousers.",
      gender: "women",
      category_id: catWomenFestiveId,
      product_type: "Festive Outfit",
      price_paisa: 349900, // Rs. 3,499
      compare_at_paisa: 419900,
      fabric: "Heavy Winter Cotton-Silk Blend with Soft Lining",
      care_instructions: "Dry clean recommended to protect embroidery. Steam on reverse.",
      fit_notes: "Regular A-line drape with comfortable armhole depth.",
      model_notes: null,
      size_chart_id: chartWomenTopsId,
      is_featured: 0,
      is_new_arrival: 0,
      is_bestseller: 1,
      collaboration_credit: "Designed in collaboration with Studio Amina (Sample Credit)",
      image: "/images/editorial/cat-festive.jpg",
      colors: [{ name: "Deep Plum", hex: "#512D45" }],
      sizes: ["JH-23", "JH-25", "JH-27", "JH-29", "JH-31"],
    },

    // --- MEN'S WESTERN WEAR (2 unique articles) ---
    {
      id: "prod-hamza-olive-overshirt",
      slug: "hamza-olive-twill-winter-overshirt",
      name: "Hamza Olive Twill Winter Overshirt",
      description:
        "DEMO PRODUCT: Heavyweight brushed cotton-twill winter overshirt built for clean layering over tees and knits, with matte horn-style buttons, chest utility pockets, and generous shoulder room.",
      gender: "men",
      category_id: catWesternId,
      product_type: "Layering / Overshirt",
      price_paisa: 229900, // Rs. 2,299
      compare_at_paisa: 279900,
      fabric: "100% Heavy Combed Cotton Twill (260 GSM)",
      care_instructions: "Machine wash cold inside-out. Hang dry.",
      fit_notes: "Relaxed boxy cut designed to layer smoothly without pulling across the chest.",
      model_notes: null,
      size_chart_id: chartMenTopsId,
      is_featured: 1,
      is_new_arrival: 1,
      is_bestseller: 1,
      collaboration_credit: null,
      image: "/images/editorial/mw-olive-overshirt.jpg",
      colors: [{ name: "Olive Sage", hex: "#5F6B52" }],
      sizes: ["JH-23", "JH-25", "JH-27", "JH-29", "JH-31", "JH-33"],
    },
    {
      id: "prod-bilal-terracotta-camp-shirt",
      slug: "bilal-terracotta-linen-camp-shirt",
      name: "Bilal Terracotta Linen Camp Shirt",
      description:
        "DEMO PRODUCT: Built for year-round Pakistani layering, this crisp linen-cotton camp-collar shirt delivers an effortless drape, open collar comfort, and straight hem tailored to wear untucked.",
      gender: "men",
      category_id: catWesternId,
      product_type: "Shirt",
      price_paisa: 159900, // Rs. 1,599
      compare_at_paisa: null,
      fabric: "55% Linen, 45% Soft Cotton",
      care_instructions: "Machine wash cold gentle cycle. Steam while slightly damp.",
      fit_notes: "Relaxed fit with extra back pleat for shoulder ease.",
      model_notes: null,
      size_chart_id: chartMenTopsId,
      is_featured: 0,
      is_new_arrival: 1,
      is_bestseller: 0,
      collaboration_credit: null,
      image: "/images/editorial/men-collection.jpg",
      colors: [{ name: "Terracotta Clay", hex: "#C9785D" }],
      sizes: ["JH-23", "JH-25", "JH-27", "JH-29", "JH-31"],
    },

    // --- MEN'S PAKISTANI WINTER FESTIVE WEAR (2 unique articles) ---
    {
      id: "prod-arslan-black-karandi-shawl",
      slug: "arslan-jet-black-karandi-kurta-shawl",
      name: "Arslan Jet-Black Karandi Kurta & Wool Shawl",
      description:
        "DEMO PRODUCT: Classic Pakistani winter festive jet-black karandi kurta featuring refined tonal threadwork on the band collar and placket, paired with a warm camel-beige woven wool winter shawl.",
      gender: "men",
      category_id: catMenFestiveId,
      product_type: "Kurta & Shawl Set",
      price_paisa: 319900, // Rs. 3,199
      compare_at_paisa: 379900,
      fabric: "Premium Winter Karandi Kurta + Woven Wool-Blend Shawl",
      care_instructions: "Dry clean shawl; gentle cold wash for kurta.",
      fit_notes: "Tailored shoulder with relaxed torso and deep side pockets for effortless winter wedding comfort.",
      model_notes: null,
      size_chart_id: chartMenTopsId,
      is_featured: 1,
      is_new_arrival: 1,
      is_bestseller: 1,
      collaboration_credit: null,
      image: "/images/editorial/mf-black-karandi.jpg",
      colors: [{ name: "Jet Black", hex: "#1B1A19" }],
      sizes: ["JH-23", "JH-25", "JH-27", "JH-29", "JH-31", "JH-33"],
    },
    {
      id: "prod-saad-charcoal-wool-kurta",
      slug: "saad-charcoal-wool-blend-festive-kurta",
      name: "Saad Charcoal Wool-Blend Festive Kurta",
      description:
        "DEMO PRODUCT: Warm Pakistani winter festive kurta tailored from textured charcoal wool-cotton blend with subtle metallic placket stitching and matching straight trousers.",
      gender: "men",
      category_id: catMenFestiveId,
      product_type: "Winter Festive Kurta",
      price_paisa: 279900, // Rs. 2,799
      compare_at_paisa: 329900,
      fabric: "Textured Winter Wool-Cotton Blend (230 GSM)",
      care_instructions: "Dry clean or cold delicate hand wash. Iron on low.",
      fit_notes: "Structured shoulder with comfortable chest room (23″+ flat width) that never pulls at the placket.",
      model_notes: null,
      size_chart_id: chartMenTopsId,
      is_featured: 1,
      is_new_arrival: 1,
      is_bestseller: 0,
      collaboration_credit: null,
      image: "/images/editorial/mw-charcoal-shawl-kurta.jpg",
      colors: [{ name: "Charcoal Slate", hex: "#373536" }],
      sizes: ["JH-23", "JH-25", "JH-27", "JH-29", "JH-31"],
    },
  ];

  const insertProduct = db.prepare(
    `INSERT INTO products
     (id, slug, name, description, gender, category_id, product_type, price_paisa, compare_at_paisa,
      currency, fabric, care_instructions, fit_notes, model_notes, size_chart_id,
      is_published, is_featured, is_new_arrival, is_bestseller, is_demo, collaboration_credit, try_before_pay_eligible)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'PKR', ?, ?, ?, ?, ?, 1, ?, ?, ?, 1, ?, 1)`
  );
  const insertImage = db.prepare(
    `INSERT INTO product_images (id, product_id, url, alt_text, sort_order, is_primary)
     VALUES (?, ?, ?, ?, 0, 1)`
  );
  const insertVariant = db.prepare(
    `INSERT INTO product_variants (id, product_id, sku, size_label, color_name, color_hex, stock_qty, is_active)
     VALUES (?, ?, ?, ?, ?, ?, ?, 1)`
  );

  demoProducts.forEach((p, pIdx) => {
    insertProduct.run(
      p.id,
      p.slug,
      p.name,
      p.description,
      p.gender,
      p.category_id,
      p.product_type,
      p.price_paisa,
      p.compare_at_paisa,
      p.fabric,
      p.care_instructions,
      p.fit_notes,
      p.model_notes,
      p.size_chart_id,
      p.is_featured,
      p.is_new_arrival,
      p.is_bestseller,
      p.collaboration_credit
    );
    insertImage.run(crypto.randomUUID(), p.id, p.image, `${p.name} — Jaise Ho inclusive fashion editorial demo`);

    p.colors.forEach((c, cIdx) => {
      p.sizes.forEach((size, sIdx) => {
        const sku = `JH-${String(pIdx + 1).padStart(2, "0")}-${p.slug.slice(0, 6).toUpperCase().replace(/[^A-Z0-9]/g, "")}-${cIdx + 1}-${size}`;
        const stock = p.id === "prod-amna-sage-wrap-blouse" && sIdx === p.sizes.length - 1 ? 0 : 8 + ((sIdx * 3) % 7);
        insertVariant.run(crypto.randomUUID(), p.id, sku, size, c.name, c.hex, stock);
      });
    });
  });

  // 4. Sample clearly-labelled reviews (marked is_sample = 1 so UI explicitly badges them as Demo/Sample)
  const insertReview = db.prepare(
    `INSERT INTO reviews (id, product_id, author_name, rating, title, body, is_verified_purchase, is_approved, is_sample)
     VALUES (?, ?, ?, ?, ?, ?, 0, 1, 1)`
  );
  insertReview.run(
    crypto.randomUUID(),
    "prod-zoya-linen-coord",
    "Sample Customer Feedback (Demo)",
    5,
    "Clear measurements made ordering stress-free",
    "This is clearly labelled sample development feedback. Once live orders are completed, only verified customer reviews will display the Verified Purchase badge."
  );
  insertReview.run(
    crypto.randomUUID(),
    "prod-arslan-black-karandi-shawl",
    "Sample Customer Feedback (Demo)",
    5,
    "Warm karandi and generous shoulder room",
    "Sample placeholder review for layout testing. Real customer reviews can be submitted by logged-in customers and approved by admin."
  );

  // 5. FAQs / Support Knowledge Base
  const faqs = [
    {
      category: "Sizing & Fit",
      question: "How does Jaise Ho's 23-inch onwards size chart work?",
      answer:
        "Our size charts start at 23 inches chest measurement and extend upward, with exact measurements in both inches and centimetres. Each product's size chart clearly states whether measurements are finished-garment flat measurements or body measurements, along with fit notes. We never ask for your weight.",
      keywords: "size chart chest 23 inches measurements fit guide cm",
    },
    {
      category: "Sizing & Fit",
      question: "What if I am between two sizes?",
      answer:
        "Check the fit notes on the product page (relaxed, regular, or structured). For a breezier drape or layering pieces, we recommend the larger chest measurement. You can also reach out via our Contact page with your preferred garment measurement for guidance.",
      keywords: "between sizes sizing help fit advice",
    },
    {
      category: "Try Before You Pay",
      question: "How does Try Before You Pay work?",
      answer:
        "You can request Try Before You Pay at checkout. Availability depends on your city, area, and confirmed courier partner support. Once our team reviews your request, your order status will show Approved or Unavailable. For eligible approved orders, you can try garments within the configured window before paying for the items you keep.",
      keywords: "try before you pay tbyp delivery try on courier eligible",
    },
    {
      category: "Payments & Delivery",
      question: "What payment methods do you accept?",
      answer:
        "We currently offer Cash on Delivery (COD) nationwide across Pakistan in Pakistani Rupees (PKR). All prices and delivery charges are shown clearly at checkout before you confirm your order.",
      keywords: "payment cod cash on delivery pkr card bank",
    },
    {
      category: "Payments & Delivery",
      question: "How much is shipping and how long does delivery take?",
      answer:
        "Standard delivery fees and free-shipping thresholds are configured transparently at checkout (currently Rs. 199 standard shipping, free on orders Rs. 3,500+ unless updated by admin). Typical delivery is 3–5 working days in major cities and 5–7 working days nationwide.",
      keywords: "shipping fee delivery charges days time lahore karachi islamabad",
    },
    {
      category: "Returns & Exchanges",
      question: "What is your exchange and return policy?",
      answer:
        "Unworn, unwashed garments with original tags attached can be exchanged within 7 days of delivery. Please review our Shipping & Returns page or contact our support team with your order number.",
      keywords: "return exchange refund policy damaged wrong size",
    },
    {
      category: "Orders",
      question: "How can I track my order?",
      answer:
        "Visit our Track Order page and enter your unique Order Number along with the phone number or email used at checkout. For your privacy, we never share order details without verification.",
      keywords: "track order status where is my parcel order number",
    },
    {
      category: "Collaborations",
      question: "How can I collaborate or submit a design idea to Jaise Ho?",
      answer:
        "Visit our Collaborate page to submit a brand partnership, independent design idea, illustration, or creator proposal. Submitting an idea does not transfer your ownership — if selected, we agree on written licensing and full public attribution before production.",
      keywords: "collaborate design idea submit artist brand partnership credit",
    },
  ];

  const insertFaq = db.prepare(
    `INSERT INTO faqs (id, category, question, answer, keywords, sort_order, is_published)
     VALUES (?, ?, ?, ?, ?, ?, 1)`
  );
  faqs.forEach((f, idx) => {
    insertFaq.run(crypto.randomUUID(), f.category, f.question, f.answer, f.keywords, idx + 1);
  });

  return { seeded: true, message: "Seeded categories, 23\"+ size charts, 8 demo products, sample reviews, and FAQs." };
}
