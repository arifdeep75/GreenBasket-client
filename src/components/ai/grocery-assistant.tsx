"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  AlertCircle,
  ArrowUpRight,
  Bot,
  Loader2,
  MessageCircle,
  RotateCcw,
  Send,
  Sparkles,
  X,
} from "lucide-react";
import { formatTaka, type Product } from "@/lib/products";

type ChatMessage = {
  id: string;
  role: "user" | "assistant";
  content: string;
  products?: Product[];
  error?: boolean;
};

type HistoryEntry = { role: "user" | "assistant"; content: string };

const WELCOME_MESSAGE =
  "Hi! I'm Basket Buddy, your GreenBasket grocery assistant. Ask me for a weekly shopping list, meal ideas, budget picks, units and quantities, or swaps when something is out of stock.";

const QUICK_PROMPTS = [
  "Build me a weekly grocery list for a family",
  "Meal ideas with rice, eggs and vegetables",
  "Healthy snacks under ৳300",
  "What's on offer today?",
];

const HIDDEN_PREFIXES = ["/dashboard", "/admin", "/manager", "/checkout"];

let messageCounter = 0;
function nextId(): string {
  messageCounter += 1;
  return `msg-${Date.now()}-${messageCounter}`;
}

export function GroceryAssistant() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [lastFailedPrompt, setLastFailedPrompt] = useState<string | null>(null);
  const scrollEndRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLTextAreaElement | null>(null);

  const hidden = HIDDEN_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`),
  );

  useEffect(() => {
    if (!open) return;
    scrollEndRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages, loading, open]);

  if (hidden) return null;

  async function sendMessage(rawText: string, options: { reuseLastUser?: boolean } = {}) {
    const text = rawText.trim().slice(0, 1000);
    if (!text || loading) return;

    const history: HistoryEntry[] = messages
      .filter((message) => !message.error)
      .slice(-10)
      .map((message) => ({ role: message.role, content: message.content }));

    if (!options.reuseLastUser) {
      setMessages((current) => [
        ...current,
        { id: nextId(), role: "user", content: text },
      ]);
    }
    setInput("");
    setLoading(true);
    setLastFailedPrompt(null);

    try {
      const response = await fetch("/api/ai/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: text, history }),
      });

      const payload = (await response.json().catch(() => ({}))) as {
        success?: boolean;
        message?: string;
        data?: { reply?: string; products?: Product[] };
      };

      if (!response.ok || !payload.success || !payload.data?.reply) {
        throw new Error(
          payload.message ||
            "The grocery assistant couldn't answer that right now. Please try again.",
        );
      }

      setMessages((current) => [
        ...current,
        {
          id: nextId(),
          role: "assistant",
          content: payload.data?.reply as string,
          products: payload.data?.products ?? [],
        },
      ]);
    } catch (cause) {
      const detail =
        cause instanceof Error
          ? cause.message
          : "The grocery assistant couldn't answer that right now. Please try again.";
      setLastFailedPrompt(text);
      setMessages((current) => [
        ...current,
        {
          id: nextId(),
          role: "assistant",
          content: detail,
          error: true,
        },
      ]);
    } finally {
      setLoading(false);
      inputRef.current?.focus();
    }
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void sendMessage(input);
  }

  function handleRetry() {
    if (!lastFailedPrompt || loading) return;
    const prompt = lastFailedPrompt;
    setMessages((current) => {
      const last = current[current.length - 1];
      return last?.error ? current.slice(0, -1) : current;
    });
    void sendMessage(prompt, { reuseLastUser: true });
  }

  return (
    <>
      {open ? (
        <section
          role="dialog"
          aria-label="GreenBasket grocery assistant"
          onKeyDown={(event) => {
            if (event.key === "Escape") setOpen(false);
          }}
          className="fixed inset-x-2 bottom-2 z-50 flex h-[min(36rem,calc(100dvh-1rem))] w-auto max-w-md flex-col overflow-hidden rounded-[1.75rem] border border-line bg-cream shadow-card sm:inset-x-auto sm:bottom-6 sm:right-6 sm:w-[calc(100vw-3rem)]"
        >
          <header className="flex items-center justify-between gap-3 bg-forest px-5 py-4 text-cream">
            <div className="flex min-w-0 items-center gap-3">
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-2xl bg-fresh/25 text-orange">
                <Bot className="h-5 w-5" aria-hidden />
              </span>
              <div className="min-w-0">
                <h2 className="flex items-center gap-1.5 font-display text-base font-extrabold tracking-[-0.02em]">
                  Basket Buddy
                  <Sparkles className="h-3.5 w-3.5 text-orange" aria-hidden />
                </h2>
                <p className="truncate text-[0.7rem] text-cream/75">
                  Gemini-powered grocery assistant
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close grocery assistant"
              className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-white/10 text-cream transition-colors hover:bg-white/20"
            >
              <X className="h-4 w-4" aria-hidden />
            </button>
          </header>

          <div className="flex-1 space-y-4 overflow-y-auto px-4 py-4" aria-live="polite">
            <div className="flex items-start gap-2.5">
              <span className="grid h-8 w-8 shrink-0 place-items-center rounded-xl bg-fresh-soft text-forest">
                <Bot className="h-4 w-4" aria-hidden />
              </span>
              <div className="max-w-[85%] rounded-2xl rounded-tl-md border border-line/70 bg-white px-4 py-3 text-sm leading-relaxed text-forest shadow-soft">
                {WELCOME_MESSAGE}
              </div>
            </div>

            {messages.length === 0 ? (
              <div className="pl-10">
                <p className="text-[0.68rem] font-bold uppercase tracking-[0.12em] text-muted">
                  Try asking
                </p>
                <div className="mt-2 flex flex-wrap gap-2">
                  {QUICK_PROMPTS.map((prompt) => (
                    <button
                      key={prompt}
                      type="button"
                      onClick={() => void sendMessage(prompt)}
                      disabled={loading}
                      className="rounded-full border border-forest/15 bg-white px-3 py-1.5 text-left text-xs font-semibold text-forest transition-colors hover:border-forest/30 hover:bg-fresh-soft disabled:opacity-50"
                    >
                      {prompt}
                    </button>
                  ))}
                </div>
              </div>
            ) : null}

            {messages.map((message) =>
              message.role === "user" ? (
                <div key={message.id} className="flex justify-end">
                  <div className="max-w-[85%] rounded-2xl rounded-tr-md bg-forest px-4 py-3 text-sm leading-relaxed text-cream shadow-soft">
                    <span className="whitespace-pre-wrap break-words">{message.content}</span>
                  </div>
                </div>
              ) : (
                <div key={message.id} className="flex items-start gap-2.5">
                  <span
                    className={`grid h-8 w-8 shrink-0 place-items-center rounded-xl ${
                      message.error ? "bg-coral-soft text-coral" : "bg-fresh-soft text-forest"
                    }`}
                  >
                    {message.error ? (
                      <AlertCircle className="h-4 w-4" aria-hidden />
                    ) : (
                      <Bot className="h-4 w-4" aria-hidden />
                    )}
                  </span>
                  <div className="min-w-0 max-w-[85%] space-y-3">
                    <div
                      className={`whitespace-pre-wrap break-words rounded-2xl rounded-tl-md border px-4 py-3 text-sm leading-relaxed shadow-soft ${
                        message.error
                          ? "border-coral/25 bg-coral-soft text-[#7a2f1d]"
                          : "border-line/70 bg-white text-forest"
                      }`}
                    >
                      {message.content}
                      {message.error && lastFailedPrompt ? (
                        <button
                          type="button"
                          onClick={handleRetry}
                          disabled={loading}
                          className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-forest px-3.5 py-1.5 text-xs font-semibold text-cream transition-colors hover:bg-forest-deep disabled:opacity-60"
                        >
                          <RotateCcw className="h-3.5 w-3.5" aria-hidden />
                          Try again
                        </button>
                      ) : null}
                    </div>

                    {message.products && message.products.length > 0 ? (
                      <ul className="space-y-2">
                        {message.products.map((product) => (
                          <li key={product.id}>
                            <Link
                              href={`/products/${product.id}`}
                              onClick={() => setOpen(false)}
                              className="group flex items-center gap-3 rounded-2xl border border-line/80 bg-white p-2.5 shadow-soft transition-all hover:-translate-y-0.5 hover:border-forest/25"
                            >
                              {/* eslint-disable-next-line @next/next/no-img-element */}
                              <img
                                src={product.image}
                                alt=""
                                className="h-12 w-12 shrink-0 rounded-xl bg-cream object-cover"
                              />
                              <span className="min-w-0 flex-1">
                                <span className="block truncate text-sm font-bold text-forest">
                                  {product.name}
                                </span>
                                <span className="mt-0.5 block truncate text-[0.7rem] text-muted">
                                  {product.storeName} • {product.unit}
                                </span>
                                <span className="mt-0.5 flex items-center gap-1.5 text-xs font-bold text-forest">
                                  {formatTaka(product.discountedPrice)}
                                  {product.hasDiscount ? (
                                    <span className="font-medium text-muted line-through">
                                      {formatTaka(product.regularPrice)}
                                    </span>
                                  ) : null}
                                  {!product.inStock ? (
                                    <span className="font-semibold text-coral">Out of stock</span>
                                  ) : null}
                                </span>
                              </span>
                              <ArrowUpRight
                                className="h-4 w-4 shrink-0 text-muted transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-forest"
                                aria-hidden
                              />
                            </Link>
                          </li>
                        ))}
                      </ul>
                    ) : null}
                  </div>
                </div>
              ),
            )}

            {loading ? (
              <div className="flex items-start gap-2.5">
                <span className="grid h-8 w-8 shrink-0 place-items-center rounded-xl bg-fresh-soft text-forest">
                  <Bot className="h-4 w-4" aria-hidden />
                </span>
                <div className="flex items-center gap-2 rounded-2xl rounded-tl-md border border-line/70 bg-white px-4 py-3 text-sm text-muted shadow-soft">
                  <Loader2 className="h-4 w-4 animate-spin text-forest" aria-hidden />
                  Basket Buddy is thinking…
                </div>
              </div>
            ) : null}

            <div ref={scrollEndRef} />
          </div>

          <form
            onSubmit={handleSubmit}
            className="border-t border-line/70 bg-white px-3 pb-3 pt-3"
          >
            <div className="flex items-end gap-2 rounded-2xl border border-line bg-cream/60 p-1.5 pl-3 transition-colors focus-within:border-forest/35 focus-within:bg-white">
              <label htmlFor="grocery-assistant-input" className="sr-only">
                Ask the grocery assistant
              </label>
              <textarea
                ref={inputRef}
                id="grocery-assistant-input"
                rows={1}
                value={input}
                maxLength={1000}
                onChange={(event) => setInput(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === "Enter" && !event.shiftKey) {
                    event.preventDefault();
                    void sendMessage(input);
                  }
                }}
                placeholder="Ask about groceries, meals or a shopping list…"
                className="max-h-28 min-h-10 flex-1 resize-none bg-transparent py-2 text-sm leading-relaxed text-forest outline-none placeholder:text-muted/75"
              />
              <button
                type="submit"
                disabled={loading || !input.trim()}
                aria-label="Send message"
                className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-forest text-cream transition-colors hover:bg-forest-deep disabled:cursor-not-allowed disabled:opacity-45"
              >
                {loading ? (
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden />
                ) : (
                  <Send className="h-4 w-4" aria-hidden />
                )}
              </button>
            </div>
            <p className="mt-2 text-center text-[0.65rem] text-muted">
              AI suggestions can be imperfect — check product details before ordering.
            </p>
          </form>
        </section>
      ) : null}

      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-label={open ? "Close grocery assistant" : "Open AI grocery assistant"}
        aria-expanded={open}
        className="group fixed bottom-5 right-5 z-40 inline-flex items-center gap-2.5 rounded-full bg-forest py-3 pl-3.5 pr-4 text-sm font-semibold text-cream shadow-card transition-all hover:-translate-y-0.5 hover:bg-forest-deep sm:bottom-6 sm:right-6"
      >
        <span className="relative grid h-9 w-9 place-items-center rounded-full bg-fresh/25 text-orange">
          {open ? (
            <X className="h-4.5 w-4.5" aria-hidden />
          ) : (
            <MessageCircle className="h-4.5 w-4.5" aria-hidden />
          )}
          {!open ? (
            <span className="absolute -right-0.5 -top-0.5 grid h-4 w-4 place-items-center rounded-full bg-orange text-forest">
              <Sparkles className="h-2.5 w-2.5" aria-hidden />
            </span>
          ) : null}
        </span>
        <span className="hidden sm:inline">Ask Basket Buddy</span>
      </button>
    </>
  );
}
