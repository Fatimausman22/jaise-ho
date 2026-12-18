import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { z } from "zod";
import { getDb } from "@/lib/db/client";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";

const newsletterSchema = z.object({
  email: z.string().trim().email("Please enter a valid email address."),
  consent: z.literal(true, {
    errorMap: () => ({ message: "Please confirm consent to subscribe." }),
  }),
});

export async function POST(request: Request) {
  const ip = getClientIp(request);
  const rl = checkRateLimit(`newsletter:${ip}`, 10, 60_000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Too many requests. Please try again shortly." },
      { status: 429 }
    );
  }

  try {
    const body = await request.json();
    const parsed = newsletterSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid input." },
        { status: 400 }
      );
    }

    const db = getDb();
    const email = parsed.data.email.toLowerCase();
    db.prepare(
      `INSERT OR IGNORE INTO newsletter_subscribers (id, email, consent_given) VALUES (?, ?, 1)`
    ).run(crypto.randomUUID(), email);

    return NextResponse.json({
      ok: true,
      message: "You're on the Jaise Ho list! We'll notify you when new drops launch.",
    });
  } catch {
    return NextResponse.json({ error: "Could not save subscription." }, { status: 500 });
  }
}
