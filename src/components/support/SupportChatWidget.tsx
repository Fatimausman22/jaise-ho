"use client";

import Link from "next/link";
import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { MessageCircle, Send, X } from "lucide-react";

interface ChatMessage {
  id: string;
  role: "assistant" | "user";
  text: string;
  links?: { label: string; href: string }[];
}

const QUICK_PROMPTS = [
  "How does the 23-inch size guide work?",
  "Tell me about Try Before You Pay",
  "What are the shipping & COD fees?",
  "How do I track my order?",
];

export function SupportChatWidget() {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "welcome",
      role: "assistant",
      text: "Salam! I'm Jaise Ho's automated assistant (not a human). Ask me about our 23″+ size guide, PKR pricing, Cash on Delivery, Try Before You Pay, or collaborations.",
    },
  ]);

  async function sendQuestion(text: string) {
    const trimmed = text.trim();
    if (!trimmed || loading) return;

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: "user",
      text: trimmed,
    };
    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setLoading(true);

    try {
      const res = await fetch("/api/support/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: trimmed }),
      });
      const data = await res.json();
      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: "assistant",
          text: res.ok
            ? data.answer
            : data.error || "Sorry, I couldn't process that. Please visit our Contact page.",
          links: data.suggestedLinks,
        },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: `e-${Date.now()}`,
          role: "assistant",
          text: "Network error. Please try again or reach us via our Contact page.",
          links: [{ label: "Contact Us", href: "/contact" }],
        },
      ]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="fixed bottom-5 right-5 z-50">
      <AnimatePresence>
        {open && (
          <motion.section
            role="dialog"
            aria-label="Jaise Ho Automated Support Assistant"
            initial={{ opacity: 0, y: 16, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.96 }}
            transition={{ duration: 0.2 }}
            className="mb-3 flex h-[480px] max-h-[75vh] w-[350px] max-w-[92vw] flex-col overflow-hidden rounded-2xl border border-[var(--color-border)] bg-white shadow-2xl"
          >
            <div className="flex items-center justify-between bg-[var(--color-plum)] px-4 py-3 text-white">
              <div>
                <p className="text-sm font-semibold">Jaise Ho Assistant</p>
                <p className="text-[11px] text-white/80">Automated Assistant · Database-Verified</p>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close support chat"
                className="rounded-full p-1 hover:bg-white/15"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="flex-1 space-y-3 overflow-y-auto bg-[var(--color-ivory)]/50 p-4 text-sm">
              {messages.map((m) => (
                <div
                  key={m.id}
                  className={`flex flex-col ${m.role === "user" ? "items-end" : "items-start"}`}
                >
                  <div
                    className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed ${
                      m.role === "user"
                        ? "bg-[var(--color-plum)] text-white"
                        : "border border-[var(--color-border)] bg-white text-[var(--color-charcoal)]"
                    }`}
                  >
                    {m.text}
                  </div>
                  {m.links && m.links.length > 0 && (
                    <div className="mt-1.5 flex flex-wrap gap-1.5">
                      {m.links.map((l) => (
                        <Link
                          key={l.href}
                          href={l.href}
                          onClick={() => setOpen(false)}
                          className="rounded-full border border-[var(--color-plum)]/30 bg-white px-2.5 py-1 text-[11px] font-semibold text-[var(--color-plum)] hover:bg-[var(--color-plum)] hover:text-white"
                        >
                          {l.label}
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              ))}

              {messages.length <= 1 && (
                <div className="flex flex-wrap gap-1.5 pt-2">
                  {QUICK_PROMPTS.map((prompt) => (
                    <button
                      key={prompt}
                      type="button"
                      onClick={() => sendQuestion(prompt)}
                      className="rounded-full border border-[var(--color-border)] bg-white px-2.5 py-1 text-left text-[11px] text-[var(--color-charcoal)] hover:border-[var(--color-plum)]"
                    >
                      {prompt}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                sendQuestion(input);
              }}
              className="flex items-center gap-2 border-t border-[var(--color-border)] bg-white p-3"
            >
              <input
                type="text"
                maxLength={400}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask about sizes, COD, returns..."
                aria-label="Ask Jaise Ho assistant"
                className="flex-1 rounded-full border border-[var(--color-border)] px-3.5 py-2 text-xs focus:border-[var(--color-plum)] focus:outline-none"
              />
              <button
                type="submit"
                disabled={loading || !input.trim()}
                aria-label="Send message"
                className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-[var(--color-terracotta)] text-white hover:bg-[var(--color-terracotta-dark)] disabled:opacity-50"
              >
                <Send className="h-4 w-4" />
              </button>
            </form>
          </motion.section>
        )}
      </AnimatePresence>

      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label={open ? "Close help assistant" : "Open Jaise Ho help assistant"}
        className="inline-flex items-center gap-2 rounded-full bg-[var(--color-plum)] px-4 py-3 text-sm font-semibold text-white shadow-lg transition hover:bg-[var(--color-plum-dark)]"
      >
        <MessageCircle className="h-5 w-5" />
        <span className="hidden sm:inline">Need Help?</span>
      </button>
    </div>
  );
}
