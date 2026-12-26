"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowUpRight, RotateCcw, Send, Sparkles, X } from "lucide-react";
import type { ChatContext, ChatLink } from "@/lib/chat/engine";

const QUICK_REPLIES = [
  "Our Services",
  "Website Development",
  "Software Development",
  "Get a Quotation",
  "Project Enquiry",
  "Pricing",
  "Contact Our Team",
  "Support",
  "മലയാളം",
] as const;

function BotAvatar({ className = "size-7" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* Antenna */}
      <path d="M20 7.5V12" stroke="#FFFFFF" strokeWidth="2.2" strokeLinecap="round" />
      <circle cx="20" cy="6" r="2.6" fill="#00A8F0" />
      {/* Ear caps */}
      <rect x="4.5" y="18.5" width="3.5" height="9" rx="1.75" fill="#00A8F0" />
      <rect x="32" y="18.5" width="3.5" height="9" rx="1.75" fill="#00A8F0" />
      {/* Rounded robot head */}
      <rect x="8" y="12" width="24" height="21" rx="8.5" fill="#FFFFFF" />
      {/* Dark visor */}
      <rect x="11.5" y="16.5" width="17" height="10.5" rx="4.5" fill="#07132B" />
      {/* Glowing cyan eyes */}
      <circle cx="16.2" cy="21.5" r="2.2" fill="#00A8F0" />
      <circle cx="23.8" cy="21.5" r="2.2" fill="#00A8F0" />
      {/* Minimal friendly smile */}
      <path
        d="M17.2 29.3C18 30.2 19 30.6 20 30.6C21 30.6 22 30.2 22.8 29.3"
        stroke="#0B57C9"
        strokeWidth="1.9"
        strokeLinecap="round"
      />
    </svg>
  );
}

type Message = {
  id: string;
  role: "user" | "assistant";
  text: string;
  links?: ChatLink[];
  suggestions?: string[];
};

const WELCOME_MESSAGE: Message = {
  id: "welcome",
  role: "assistant",
  text: "Hi! Welcome to Oxiford Technologies.\nAsk me anything about our services, projects, industries, tech stack, process, or how to get a quote.",
  links: [
    { label: "Services", href: "/services" },
    { label: "Projects", href: "/projects" },
    { label: "Contact", href: "/contact" },
  ],
  suggestions: [
    "Our services",
    "Featured projects",
    "Industry solutions",
    "Tech stack & process",
    "Get a quote",
  ],
};

function MessageText({ text }: { text: string }) {
  const lines = text.split("\n");
  return (
    <div className="space-y-1.5 text-[13.5px] leading-relaxed">
      {lines.map((raw, i) => {
        const line = raw.trim();
        if (!line) return null;
        if (line.startsWith("- ")) {
          return (
            <div key={i} className="flex items-start gap-2">
              <span aria-hidden className="mt-[7px] size-1.5 shrink-0 rounded-full bg-cyan" />
              <span>{line.slice(2)}</span>
            </div>
          );
        }
        return <p key={i}>{line}</p>;
      })}
    </div>
  );
}

export function OxifordChatbot() {
  const reduceMotion = useReducedMotion();
  const [open, setOpen] = useState(false);
  const [hasOpened, setHasOpened] = useState(false);
  const [showPeek, setShowPeek] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [messages, setMessages] = useState<Message[]>([WELCOME_MESSAGE]);
  const [context, setContext] = useState<ChatContext>({});
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Periodically peek the "Ask Oxiford" pill (shows briefly, hides, repeats every 22s).
  useEffect(() => {
    if (open || hasOpened) {
      setShowPeek(false);
      return;
    }

    let hideTimer: ReturnType<typeof setTimeout> | null = null;
    const triggerPeek = () => {
      setShowPeek(true);
      if (hideTimer) clearTimeout(hideTimer);
      hideTimer = setTimeout(() => setShowPeek(false), 4500);
    };

    const initialTimer = setTimeout(triggerPeek, 3000);
    const interval = setInterval(triggerPeek, 22000);

    return () => {
      clearTimeout(initialTimer);
      clearInterval(interval);
      if (hideTimer) clearTimeout(hideTimer);
    };
  }, [open, hasOpened]);

  useEffect(() => {
    if (open) {
      setHasOpened(true);
      setShowPeek(false);
      setTimeout(() => inputRef.current?.focus(), 80);
    }
  }, [open]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth" });
  }, [messages, loading, open, reduceMotion]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  async function sendMessage(raw: string) {
    const text = raw.trim();
    if (!text || loading) return;

    const userMsg: Message = { id: `u-${Date.now()}`, role: "user", text };
    const nextHistory = [...messages, userMsg].slice(-12).map((m) => ({ role: m.role, text: m.text }));
    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setLoading(true);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: text, history: nextHistory, context }),
      });
      const json = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        error?: string;
        data?: { reply: string; links?: ChatLink[]; suggestions?: string[]; context?: ChatContext };
      };

      if (res.ok && json.ok && json.data) {
        if (json.data.context) setContext(json.data.context);
        setMessages((prev) => [
          ...prev,
          {
            id: `a-${Date.now()}`,
            role: "assistant",
            text: json.data!.reply,
            links: json.data!.links,
            suggestions: json.data!.suggestions,
          },
        ]);
      } else {
        setMessages((prev) => [
          ...prev,
          {
            id: `e-${Date.now()}`,
            role: "assistant",
            text: json.error || "Sorry, I couldn't answer right now. You can reach us directly via the Contact page.",
            links: [{ label: "Contact us", href: "/contact" }],
          },
        ]);
      }
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: `e-${Date.now()}`,
          role: "assistant",
          text: "Network error — please try again, or visit our Contact page.",
          links: [{ label: "Contact us", href: "/contact" }],
        },
      ]);
    } finally {
      setLoading(false);
    }
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    void sendMessage(input);
  }

  function resetChat() {
    setMessages([WELCOME_MESSAGE]);
    setContext({});
    setInput("");
  }

  const pillVisible = !open && (showPeek || hovered);

  return (
    <div className="fixed bottom-5 right-5 z-50 flex flex-col items-end gap-3">
      {/* Animated Chat Panel */}
      <AnimatePresence>
        {open && (
          <motion.section
            role="dialog"
            aria-label="Oxiford Technologies chat assistant"
            initial={reduceMotion ? { opacity: 1 } : { opacity: 0, y: 18, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 14, scale: 0.95 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            className="flex h-[540px] max-h-[calc(100svh-6.5rem)] w-[calc(100vw-2.5rem)] origin-bottom-right flex-col overflow-hidden rounded-[26px] border border-navy/15 bg-white shadow-[0_24px_60px_rgba(7,19,43,0.32)] sm:w-[392px]"
          >
            {/* Branded Midnight Header */}
            <header className="relative overflow-hidden bg-midnight px-4 py-3.5 text-white">
              <div
                aria-hidden
                className="pointer-events-none absolute -right-10 -top-12 size-36 rounded-full bg-cyan/25 blur-2xl"
              />
              <div
                aria-hidden
                className="pointer-events-none absolute -left-8 bottom-0 size-28 rounded-full bg-blue/30 blur-2xl"
              />
              <div className="relative flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="relative flex size-10 shrink-0 items-center justify-center rounded-2xl bg-navy/90 ring-1 ring-white/15">
                    <BotAvatar className="size-8.5" />
                    <span
                      aria-hidden
                      className="absolute -bottom-0.5 -right-0.5 size-2.5 rounded-full border-2 border-midnight bg-emerald-400"
                    />
                  </div>
                  <div>
                    <div className="flex items-center gap-1.5">
                      <h2 className="font-display text-sm font-semibold leading-tight tracking-tight">Oxiford Assistant</h2>
                      <span className="inline-flex items-center gap-1 rounded-full bg-cyan/15 px-1.5 py-0.5 text-[10px] font-semibold text-cyan ring-1 ring-cyan/25">
                        <Sparkles className="size-2.5" aria-hidden /> Guide
                      </span>
                    </div>
                    <p className="mt-0.5 text-[11px] text-softwhite/70">Online · Instant answers</p>
                  </div>
                </div>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={resetChat}
                    aria-label="Restart conversation"
                    title="Restart chat"
                    className="flex size-8 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-white/80 transition hover:bg-white/15 hover:text-white"
                  >
                    <RotateCcw className="size-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setOpen(false)}
                    aria-label="Close chat"
                    className="flex size-8 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-white/80 transition hover:bg-white/15 hover:text-white"
                  >
                    <X className="size-4" />
                  </button>
                </div>
              </div>
            </header>

            {/* Messages */}
            <div className="flex-1 space-y-3.5 overflow-y-auto bg-gradient-to-b from-paper to-white px-4 py-4">
              {messages.map((msg, idx) => {
                const isLast = idx === messages.length - 1;
                if (msg.role === "user") {
                  return (
                    <div key={msg.id} className="flex justify-end">
                      <div className="max-w-[82%] rounded-2xl rounded-br-sm bg-gradient-to-br from-navy to-blue px-3.5 py-2.5 text-[13.5px] leading-relaxed text-white shadow-sm">
                        {msg.text}
                      </div>
                    </div>
                  );
                }

                return (
                  <div key={msg.id} className="flex flex-col items-start gap-2">
                    <div className="flex max-w-[94%] items-end gap-2">
                      <span className="mb-0.5 flex size-6 shrink-0 items-center justify-center rounded-lg bg-navy shadow-2xs">
                        <BotAvatar className="size-5" />
                      </span>
                      <div className="rounded-2xl rounded-bl-sm border border-navy/10 bg-white px-3.5 py-2.5 text-charcoal shadow-[0_2px_12px_rgba(11,31,74,0.06)]">
                        <MessageText text={msg.text} />
                        {msg.links && msg.links.length > 0 && (
                          <div className="mt-2.5 flex flex-wrap gap-1.5 border-t border-mist/80 pt-2.5">
                            {msg.links.map((link) => {
                              const external = /^https?:\/\//i.test(link.href);
                              const linkClass =
                                "inline-flex items-center gap-1 rounded-full border border-cyan/30 bg-cyan/10 px-2.5 py-1 text-[11px] font-semibold text-navy transition hover:border-blue hover:bg-blue hover:text-white";
                              if (external) {
                                return (
                                  <a
                                    key={link.href + link.label}
                                    href={link.href}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className={linkClass}
                                  >
                                    {link.label} <ArrowUpRight className="size-3" aria-hidden />
                                  </a>
                                );
                              }
                              return (
                                <Link
                                  key={link.href + link.label}
                                  href={link.href}
                                  onClick={() => {
                                    if (window.innerWidth < 640) setOpen(false);
                                  }}
                                  className={linkClass}
                                >
                                  {link.label} <ArrowUpRight className="size-3" aria-hidden />
                                </Link>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    </div>

                    {isLast && !loading && msg.suggestions && msg.suggestions.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 pl-8">
                        {msg.suggestions.map((suggestion) => (
                          <button
                            key={suggestion}
                            type="button"
                            onClick={() => void sendMessage(suggestion)}
                            className="rounded-full border border-navy/15 bg-white px-3 py-1 text-[11.5px] font-medium text-navy shadow-2xs transition hover:-translate-y-0.5 hover:border-cyan hover:bg-cyan/5 hover:text-blue"
                          >
                            {suggestion}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}

              {loading && (
                <div className="flex items-end gap-2">
                  <span className="mb-0.5 flex size-6 shrink-0 items-center justify-center rounded-lg bg-navy shadow-2xs">
                    <BotAvatar className="size-5" />
                  </span>
                  <div className="flex w-fit items-center gap-1.5 rounded-2xl rounded-bl-sm border border-navy/10 bg-white px-4 py-3 shadow-sm">
                    <span className="size-1.5 animate-bounce rounded-full bg-navy [animation-delay:-0.2s]" />
                    <span className="size-1.5 animate-bounce rounded-full bg-blue [animation-delay:-0.1s]" />
                    <span className="size-1.5 animate-bounce rounded-full bg-cyan" />
                  </div>
                </div>
              )}
              <div ref={endRef} />
            </div>

            {/* Quick Replies + Input Bar */}
            <div className="border-t border-mist bg-white px-3 pb-2.5 pt-2">
              <div
                aria-label="Quick replies"
                className="mb-2 flex gap-1.5 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
              >
                {QUICK_REPLIES.map((label) => (
                  <button
                    key={label}
                    type="button"
                    disabled={loading}
                    onClick={() => void sendMessage(label)}
                    className="shrink-0 rounded-full border border-navy/15 bg-paper px-2.5 py-1 text-[11px] font-medium text-navy transition hover:border-cyan hover:bg-cyan/10 hover:text-blue disabled:opacity-50"
                  >
                    {label}
                  </button>
                ))}
              </div>
              <form onSubmit={handleSubmit} className="flex items-center gap-2 rounded-full border border-navy/15 bg-paper p-1 pl-4 transition focus-within:border-blue focus-within:bg-white focus-within:ring-2 focus-within:ring-blue/10">
                <input
                  ref={inputRef}
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  maxLength={600}
                  disabled={loading}
                  placeholder="Ask about services, projects, quotes…"
                  className="min-h-9 flex-1 bg-transparent text-sm text-charcoal placeholder:text-charcoal/45 focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={loading || !input.trim()}
                  aria-label="Send message"
                  className="flex size-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-navy via-blue to-cyan text-white shadow-sm transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <Send className="size-4" />
                </button>
              </form>
              <p className="mt-1.5 text-center text-[10px] font-medium tracking-wide text-charcoal/40">
                Oxiford Technologies
              </p>
            </div>
          </motion.section>
        )}
      </AnimatePresence>

      {/* Launcher Row */}
      <div
        className="flex items-center gap-2.5"
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
      >
        <AnimatePresence>
          {pillVisible && (
            <motion.button
              type="button"
              onClick={() => setOpen(true)}
              initial={reduceMotion ? { opacity: 1 } : { opacity: 0, x: 10, scale: 0.94 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={reduceMotion ? { opacity: 0 } : { opacity: 0, x: 8, scale: 0.95 }}
              transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
              className="hidden items-center gap-2 rounded-full border border-cyan/30 bg-midnight/95 px-3.5 py-2 text-xs font-semibold text-white shadow-xl shadow-midnight/25 backdrop-blur-md transition hover:border-cyan sm:inline-flex"
            >
              <Sparkles className="size-3.5 text-cyan" aria-hidden />
              <span>Ask Oxiford</span>
            </motion.button>
          )}
        </AnimatePresence>

        {/* Clean Minimal AI Robot Launcher */}
        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          aria-expanded={open}
          aria-label={open ? "Close Oxiford chat assistant" : "Open Oxiford chat assistant"}
          className="relative flex size-14 items-center justify-center rounded-2xl bg-navy text-white shadow-[0_12px_28px_rgba(7,19,43,0.28)] ring-1 ring-white/15 transition duration-200 hover:-translate-y-0.5 hover:bg-blue focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-cyan"
        >
          {open ? <X className="size-5.5" /> : <BotAvatar className="size-11" />}
          {!open && (
            <span
              aria-hidden
              className="absolute -right-0.5 -top-0.5 size-2.5 rounded-full border-2 border-white bg-emerald-400"
            />
          )}
        </button>
      </div>
    </div>
  );
}
