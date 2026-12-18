import { getFaqs, getProducts, getSiteSettings } from "@/lib/db/queries";
import { formatPKR } from "@/lib/utils";

export interface SupportReply {
  answer: string;
  source: "database_kb" | "product_lookup" | "policy" | "order_handoff" | "fallback" | "gemini_free";
  suggestedLinks?: { label: string; href: string }[];
}

function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter((w) => w.length > 1);
}

/**
 * Zero-cost, database-backed support assistant that NEVER invents prices, stock,
 * order statuses, or policies.
 */
export async function answerCustomerQuestion(rawQuestion: string): Promise<SupportReply> {
  const q = rawQuestion.trim();
  const lower = q.toLowerCase();
  const settings = getSiteSettings();

  // 1. Order-specific query guard (never reveal private order details in chat without verification)
  if (
    /\b(jh-\d+|order\s*(status|number|#|track)|where\s+is\s+my\s+(order|parcel)|my\s+order)\b/i.test(lower)
  ) {
    return {
      source: "order_handoff",
      answer:
        "For your privacy, I cannot display private order details directly in chat. Please use our secure Track Order page with your Order Number plus the phone number or email you used at checkout.",
      suggestedLinks: [
        { label: "Track Your Order", href: "/track-order" },
        { label: "Contact Support", href: "/contact" },
      ],
    };
  }

  // 2. Try Before You Pay query
  if (/\b(try\s*before|tbyp|try\s*on|open\s*parcel|courier\s*try)\b/i.test(lower)) {
    return {
      source: "policy",
      answer: `${settings.tryBeforePay.policySummary} Currently configured cities: ${settings.tryBeforePay.eligibleCities.join(", ")} (${settings.tryBeforePay.tryWindowMinutes}-minute window when approved). Availability always depends on confirmed courier partner support.`,
      suggestedLinks: [{ label: "Try Before You Pay Policy", href: "/shipping-returns" }],
    };
  }

  // 3. Shipping & COD query
  if (/\b(shipping|delivery|cod|cash\s*on\s*delivery|charges|fee|how\s*long)\b/i.test(lower)) {
    return {
      source: "policy",
      answer: `We offer Cash on Delivery (COD) nationwide in Pakistan in PKR. Current standard shipping is ${formatPKR(settings.shipping.standardFeePaisa)}, and orders of ${formatPKR(settings.shipping.freeShippingThresholdPaisa)} or more qualify for free shipping. Typical delivery: ${settings.shipping.estimatedDaysText}.`,
      suggestedLinks: [{ label: "Shipping & Returns", href: "/shipping-returns" }],
    };
  }

  // 4. Size guide / chest 23 query
  if (/\b(size|sizing|chest|23|measure|measurements|cm|inches|fit)\b/i.test(lower)) {
    return {
      source: "policy",
      answer:
        "Jaise Ho size charts start at 23 inches chest measurement and extend upward, with an inches/centimetres toggle and explicit finished-garment vs. body measurement labels. We never ask for weight. Check each product's fit notes or open our interactive Size Guide.",
      suggestedLinks: [{ label: "Open Size Guide (23″+)", href: "/size-guide" }],
    };
  }

  // 5. Collaboration query
  if (/\b(collaborat|design\s*idea|designer|artist|partner|pitch|credit)\b/i.test(lower)) {
    return {
      source: "policy",
      answer:
        "We welcome brands, independent designers, artists, and creators! Submit your proposal on our Collaborate page. Submitting does not transfer ownership — selected designs receive full public attribution and written licensing terms before production.",
      suggestedLinks: [{ label: "Collaboration Programme", href: "/collaborate" }],
    };
  }

  // 6. Live product / stock / price lookup from database
  const tokens = tokenize(q);
  const products = getProducts({ includeUnpublished: false });
  let bestProduct = null as (typeof products)[number] | null;
  let bestProductScore = 0;

  for (const p of products) {
    const haystack = `${p.name} ${p.product_type} ${p.fabric} ${p.category_name} ${p.gender}`.toLowerCase();
    let score = 0;
    for (const t of tokens) {
      if (t.length >= 3 && haystack.includes(t)) score += 1;
    }
    if (score > bestProductScore) {
      bestProductScore = score;
      bestProduct = p;
    }
  }

  if (bestProduct && bestProductScore >= 2) {
    const sizesText =
      bestProduct.available_sizes.length > 0
        ? bestProduct.available_sizes.join(", ")
        : "Currently out of stock";
    return {
      source: "product_lookup",
      answer: `${bestProduct.name} is priced at ${formatPKR(bestProduct.price_paisa)} (${bestProduct.fabric}). Currently in-stock sizes: ${sizesText}. Fit notes: ${bestProduct.fit_notes}`,
      suggestedLinks: [{ label: `View ${bestProduct.name}`, href: `/product/${bestProduct.slug}` }],
    };
  }

  // 7. Admin-editable FAQ knowledge base scoring
  const faqs = getFaqs(true);
  let bestFaq = null as (typeof faqs)[number] | null;
  let bestFaqScore = 0;

  for (const faq of faqs) {
    const haystack = `${faq.question} ${faq.keywords} ${faq.category}`.toLowerCase();
    let score = 0;
    for (const t of tokens) {
      if (t.length >= 3 && haystack.includes(t)) score += 1;
    }
    if (score > bestFaqScore) {
      bestFaqScore = score;
      bestFaq = faq;
    }
  }

  if (bestFaq && bestFaqScore >= 2) {
    return {
      source: "database_kb",
      answer: bestFaq.answer,
      suggestedLinks: [{ label: "All FAQs", href: "/faq" }],
    };
  }

  // 8. Optional Free-Tier Gemini Provider Adapter (ONLY if explicitly configured by owner)
  if (process.env.AI_SUPPORT_PROVIDER === "gemini" && process.env.GEMINI_API_KEY) {
    try {
      const kbContext = faqs.map((f) => `Q: ${f.question}\nA: ${f.answer}`).join("\n\n");
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${encodeURIComponent(
          process.env.GEMINI_API_KEY
        )}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            contents: [
              {
                role: "user",
                parts: [
                  {
                    text: `You are Jaise Ho's automated fashion support assistant in Pakistan. Answer ONLY using the facts below. Never invent prices, stock, delivery dates, or order statuses. Keep replies under 80 words and respectful (no weight/body-shaming language).\n\nFACTS:\n${kbContext}\nContact: ${settings.contact.email}, ${settings.contact.supportHours}\n\nCUSTOMER QUESTION: ${q}`,
                  },
                ],
              },
            ],
          }),
        }
      );
      if (res.ok) {
        const data = await res.json();
        const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
        if (typeof text === "string" && text.trim().length > 0) {
          return {
            source: "gemini_free",
            answer: text.trim(),
            suggestedLinks: [{ label: "Contact Support", href: "/contact" }],
          };
        }
      }
    } catch {
      // Safely fall through to local fallback
    }
  }

  // 9. Honest Fallback (never guesses or fabricates)
  return {
    source: "fallback",
    answer: `I couldn't find an exact answer in our verified Jaise Ho knowledge base. You can reach our human support team at ${settings.contact.email} (${settings.contact.supportHours}) or send us a message on the Contact page.`,
    suggestedLinks: [
      { label: "Contact Support", href: "/contact" },
      { label: "Browse FAQs", href: "/faq" },
      { label: "Size Guide", href: "/size-guide" },
    ],
  };
}
