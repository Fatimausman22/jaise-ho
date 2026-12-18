import { NextResponse } from "next/server";
import { z } from "zod";
import { answerCustomerQuestion } from "@/lib/ai/support-engine";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";

const chatSchema = z.object({
  message: z
    .string()
    .trim()
    .min(2, "Please type a question.")
    .max(400, "Please keep your question under 400 characters."),
});

export async function POST(request: Request) {
  const ip = getClientIp(request);
  const rl = checkRateLimit(`support-chat:${ip}`, 20, 60_000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "You're sending messages too quickly. Please wait a moment and try again." },
      { status: 429 }
    );
  }

  try {
    const body = await request.json();
    const parsed = chatSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid question." },
        { status: 400 }
      );
    }

    const reply = await answerCustomerQuestion(parsed.data.message);
    return NextResponse.json({
      ok: true,
      automated: true,
      ...reply,
    });
  } catch {
    return NextResponse.json(
      { error: "Support assistant is temporarily unavailable. Please use our Contact page." },
      { status: 500 }
    );
  }
}
