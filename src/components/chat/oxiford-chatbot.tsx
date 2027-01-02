"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowUpRight, RotateCcw, Send, X } from "lucide-react";
import type { ChatContext, ChatLink } from "@/lib/chat/engine";
import {
  getLauncherSizeClass,
  getPopOutTimingMs,
  normalizeBuddyConfig,
  type BuddyConfig,
} from "@/lib/chat/buddy-config";
import { BotAvatar } from "./bot-avatar";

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

type Message = {
  id: string;
  role: "user" | "assistant";
  text: string;
  links?: ChatLink[];
  suggestions?: string[];
};

const WELCOME_LINKS: ChatLink[] = [
  { label: "Services", href: "/services" },
  { label: "Projects", href: "/projects" },
  { label: "Contact", href: "/contact" },
];

const WELCOME_SUGGESTIONS = [
  "Our services",
  "Featured projects",
  "Industry solutions",
  "Tech stack & process",
  "Get a quote",
];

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
              <span aria-hidden className="mt-[7px] size-1.5 shrink-0 rounded-full bg-blue" />
              <span>{line.slice(2)}</span>
            </div>
          );
        }
        return <p key={i}>{line}</p>;
      })}
    </div>
  );
}

export function OxifordChatbot({ config }: { config?: BuddyConfig }) {
  const buddy = useMemo(() => normalizeBuddyConfig(config), [config]);
  const welcomeMessage = useMemo<Message>(
    () => ({
      id: "welcome",
      role: "assistant",
      text: buddy.welcomeMessage,
      links: WELCOME_LINKS,
      suggestions: WELCOME_SUGGESTIONS,
    }),
    [buddy.welcomeMessage],
  );

  const reduceMotion = useReducedMotion();
  const [open, setOpen] = useState(false);
  const [hasOpened, setHasOpened] = useState(false);
  const [showPeek, setShowPeek] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [messages, setMessages] = useState<Message[]>([welcomeMessage]);
  const [context, setContext] = useState<ChatContext>({});
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const popOutTiming = useMemo(
    () => (buddy.enablePopOut ? getPopOutTimingMs(buddy.popOutFrequency) : null),
    [buddy.enablePopOut, buddy.popOutFrequency],
  );

  // Sync welcome message when admin updates it
  useEffect(() => {
    setMessages((prev) =>
      prev.length === 1 && prev[0]?.id === "welcome" ? [welcomeMessage] : prev,
    );
  }, [welcomeMessage]);

  // Occasionally pop Buddy out of the orb with a friendly wave and peek pill.
  useEffect(() => {
    if (open || hasOpened || !popOutTiming) {
      setShowPeek(false);
      return;
    }

    let hideTimer: ReturnType<typeof setTimeout> | null = null;
    const triggerPeek = () => {
      setShowPeek(true);
      if (hideTimer) clearTimeout(hideTimer);
      hideTimer = setTimeout(() => setShowPeek(false), popOutTiming.visible);
    };

    const initialTimer = setTimeout(triggerPeek, popOutTiming.initial);
    const interval = setInterval(triggerPeek, popOutTiming.interval);

    return () => {
      clearTimeout(initialTimer);
      clearInterval(interval);
      if (hideTimer) clearTimeout(hideTimer);
    };
  }, [open, hasOpened, popOutTiming]);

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
    setMessages([welcomeMessage]);
    setContext({});
    setInput("");
  }

  const pillVisible = !open && Boolean(buddy.pillText) && (showPeek || hovered);
  const sizeClass = getLauncherSizeClass(buddy.launcherSize);
  const avatarProps = {
    preset: buddy.avatarPreset,
    customAvatarUrl: buddy.customAvatarUrl,
    orbColor: buddy.orbColor,
    eyeColor: buddy.eyeColor,
  };
  const isPopped = buddy.enablePopOut && showPeek && !open;

  return (
    <div className="fixed bottom-4 right-4 z-50 flex flex-col items-end gap-3 sm:bottom-5 sm:right-5">
      {/* Animated Chat Panel */}
      <AnimatePresence>
        {open && (
          <motion.section
            role="dialog"
            aria-label={`${buddy.name} chat assistant`}
            initial={reduceMotion ? { opacity: 1 } : { opacity: 0, y: 18, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 14, scale: 0.95 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            className="flex h-[min(548px,calc(100dvh-5.5rem))] w-[calc(100vw-2rem)] origin-bottom-right flex-col overflow-hidden rounded-[24px] border border-navy/15 bg-white shadow-[0_28px_70px_-12px_rgba(4,11,29,0.42),0_0_0_1px_rgba(11,31,74,0.06)] sm:w-[392px]"
          >
            {/* Executive Midnight Header */}
            <header className="relative overflow-hidden border-b border-white/10 bg-gradient-to-br from-[#040B1D] via-[#07132B] to-[#0B1F4A] px-4 py-3.5 text-white">
              <div
                aria-hidden
                className="pointer-events-none absolute -right-12 -top-12 size-36 rounded-full bg-blue/25 blur-2xl"
              />
              <div
                aria-hidden
                className="pointer-events-none absolute -left-8 bottom-0 size-28 rounded-full bg-navy/60 blur-2xl"
              />
              <div className="relative flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="relative flex size-10.5 shrink-0 items-center justify-center">
                    <div className="size-10.5 overflow-hidden rounded-full shadow-[0_4px_14px_rgba(2,8,23,0.45)] ring-2 ring-white/80">
                      <BotAvatar
                        className="size-full"
                        {...avatarProps}
                        interactive
                        reduceMotion={Boolean(reduceMotion)}
                      />
                    </div>
                    {buddy.showOnlineDot && (
                      <span
                        aria-hidden
                        className="absolute -bottom-0.5 -right-0.5 size-3 rounded-full border-2 border-[#061129] bg-[#29D997]"
                      />
                    )}
                  </div>
                  <div>
                    <div className="flex items-center gap-1.5">
                      <h2 className="font-display text-[15px] font-semibold leading-tight tracking-tight">
                        {buddy.name}
                      </h2>
                      {buddy.badgeLabel && (
                        <span className="inline-flex items-center gap-1 rounded-full border border-white/15 bg-white/10 px-1.5 py-0.5 text-[9.5px] font-semibold uppercase tracking-wider text-[#93C5FD]">
                          {buddy.badgeLabel}
                        </span>
                      )}
                    </div>
                    {buddy.statusText && (
                      <p className="mt-0.5 flex items-center gap-1.5 text-[11px] text-softwhite/70">
                        {buddy.showOnlineDot && <span aria-hidden className="size-1.5 rounded-full bg-[#29D997]" />}
                        {buddy.statusText}
                      </p>
                    )}
                  </div>
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={resetChat}
                    aria-label="Restart conversation"
                    title="Restart chat"
                    className="flex size-8 items-center justify-center rounded-full border border-white/10 bg-white/[0.06] text-white/80 transition hover:border-white/25 hover:bg-white/15 hover:text-white"
                  >
                    <RotateCcw className="size-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setOpen(false)}
                    aria-label="Close chat"
                    className="flex size-8 items-center justify-center rounded-full border border-white/10 bg-white/[0.06] text-white/80 transition hover:border-white/25 hover:bg-white/15 hover:text-white"
                  >
                    <X className="size-4" />
                  </button>
                </div>
              </div>
            </header>

            {/* Messages */}
            <div className="flex-1 space-y-3.5 overflow-y-auto bg-[#F4F7FC] px-4 py-4">
              {messages.map((msg, idx) => {
                const isLast = idx === messages.length - 1;
                if (msg.role === "user") {
                  return (
                    <div key={msg.id} className="flex justify-end">
                      <div className="max-w-[82%] rounded-2xl rounded-br-sm bg-gradient-to-br from-[#0B1F4A] to-[#0B57C9] px-3.5 py-2.5 text-[13.5px] leading-relaxed text-white shadow-[0_6px_16px_rgba(11,31,74,0.2)]">
                        {msg.text}
                      </div>
                    </div>
                  );
                }

                return (
                  <div key={msg.id} className="flex flex-col items-start gap-2">
                    <div className="flex max-w-[94%] items-end gap-2">
                      <span className="mb-0.5 flex size-7 shrink-0 overflow-hidden rounded-full shadow-xs ring-1 ring-navy/20">
                        <BotAvatar className="size-full" {...avatarProps} />
                      </span>
                      <div className="rounded-2xl rounded-bl-sm border border-navy/[0.08] bg-white px-3.5 py-2.5 text-charcoal shadow-[0_2px_10px_rgba(11,31,74,0.06)]">
                        <MessageText text={msg.text} />
                        {msg.links && msg.links.length > 0 && (
                          <div className="mt-2.5 flex flex-wrap gap-1.5 border-t border-mist/90 pt-2.5">
                            {msg.links.map((link) => {
                              const external = /^https?:\/\//i.test(link.href);
                              const linkClass =
                                "inline-flex items-center gap-1 rounded-full border border-blue/20 bg-blue/[0.06] px-2.5 py-1 text-[11px] font-semibold text-navy transition hover:border-blue hover:bg-blue hover:text-white";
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
                      <div className="flex flex-wrap gap-1.5 pl-9">
                        {msg.suggestions.map((suggestion) => (
                          <button
                            key={suggestion}
                            type="button"
                            onClick={() => void sendMessage(suggestion)}
                            className="rounded-full border border-navy/12 bg-white px-3 py-1 text-[11.5px] font-medium text-navy shadow-2xs transition hover:-translate-y-0.5 hover:border-[#0B1F4A] hover:bg-[#0B1F4A] hover:text-white"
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
                  <span className="mb-0.5 flex size-7 shrink-0 overflow-hidden rounded-full shadow-xs ring-1 ring-navy/20">
                    <BotAvatar className="size-full" {...avatarProps} />
                  </span>
                  <div className="flex w-fit items-center gap-1.5 rounded-2xl rounded-bl-sm border border-navy/[0.08] bg-white px-4 py-3 shadow-[0_2px_10px_rgba(11,31,74,0.06)]">
                    <span className="size-1.5 animate-bounce rounded-full bg-[#0B1F4A] [animation-delay:-0.2s]" />
                    <span className="size-1.5 animate-bounce rounded-full bg-[#0B57C9] [animation-delay:-0.1s]" />
                    <span className="size-1.5 animate-bounce rounded-full bg-[#3B82F6]" />
                  </div>
                </div>
              )}
              <div ref={endRef} />
            </div>

            {/* Quick Replies + Input Bar */}
            <div className="border-t border-navy/10 bg-white px-3.5 pb-2.5 pt-2.5">
              <div
                aria-label="Quick replies"
                className="mb-2.5 flex gap-1.5 overflow-x-auto pb-0.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
              >
                {QUICK_REPLIES.map((label) => (
                  <button
                    key={label}
                    type="button"
                    disabled={loading}
                    onClick={() => void sendMessage(label)}
                    className="shrink-0 rounded-full border border-navy/10 bg-[#F4F7FC] px-2.5 py-1 text-[11px] font-medium text-navy/85 transition hover:border-blue/45 hover:bg-blue/10 hover:text-blue disabled:opacity-50"
                  >
                    {label}
                  </button>
                ))}
              </div>
              <form
                onSubmit={handleSubmit}
                className="flex items-center gap-2 rounded-full border border-navy/12 bg-[#F4F7FC] p-1 pl-4 transition focus-within:border-blue focus-within:bg-white focus-within:ring-2 focus-within:ring-blue/15"
              >
                <input
                  ref={inputRef}
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  maxLength={600}
                  disabled={loading}
                  placeholder={buddy.inputPlaceholder || "Type a message…"}
                  className="min-h-9 flex-1 bg-transparent text-sm text-charcoal placeholder:text-charcoal/45 focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={loading || !input.trim()}
                  aria-label="Send message"
                  className="flex size-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#0B1F4A] to-[#0B57C9] text-white shadow-[0_4px_12px_rgba(11,31,74,0.28)] transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <Send className="size-4" />
                </button>
              </form>
              <p className="mt-2 text-center text-[10px] font-medium tracking-wide text-charcoal/40">
                Powered by Oxiford Technologies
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
              className="hidden items-center gap-2 rounded-full border border-white/15 bg-[#040B1D]/95 px-4 py-2 text-xs font-semibold tracking-tight text-white shadow-[0_12px_28px_rgba(2,8,23,0.4)] backdrop-blur-md transition hover:border-blue/60 sm:inline-flex"
            >
              {buddy.showOnlineDot && (
                <span aria-hidden className="relative flex size-2">
                  {!reduceMotion && (
                    <span className="absolute inline-flex size-full animate-ping rounded-full bg-[#29D997] opacity-75" />
                  )}
                  <span className="relative inline-flex size-2 rounded-full bg-[#29D997]" />
                </span>
              )}
              <span>{buddy.pillText}</span>
              <ArrowUpRight className="size-3.5 text-[#93C5FD]" aria-hidden />
            </motion.button>
          )}
        </AnimatePresence>

        {/* Sculpted AI Robot Orb Launcher */}
        <div className="group relative">
          {!open && (
            <span
              aria-hidden
              className={`pointer-events-none absolute -inset-1.5 rounded-full bg-gradient-to-tr from-midnight/60 via-blue/30 to-transparent opacity-80 blur-md transition duration-300 group-hover:opacity-100 ${
                isPopped ? "translate-y-1.5 scale-75" : ""
              }`}
            />
          )}
          <motion.button
            type="button"
            onClick={() => setOpen((o) => !o)}
            aria-expanded={open}
            aria-label={open ? `Close ${buddy.name}` : `Open ${buddy.name}`}
            animate={!open && !reduceMotion ? { y: [0, -3.5, 0] } : { y: 0 }}
            transition={
              !open && !reduceMotion
                ? { duration: 3.4, repeat: Infinity, ease: "easeInOut" }
                : { duration: 0.2 }
            }
            className={
              open
                ? `relative flex ${sizeClass} items-center justify-center rounded-full bg-gradient-to-br from-midnight to-navy text-white shadow-[0_14px_34px_rgba(2,8,23,0.5)] ring-[2.5px] ring-white/90 transition duration-200 hover:scale-105 hover:ring-blue/80 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-cyan`
                : `relative flex ${sizeClass} items-center justify-center rounded-full bg-transparent text-white transition duration-200 hover:scale-105 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-cyan`
            }
          >
            {open ? (
              <X className="size-5" />
            ) : (
              <span className="block size-full overflow-visible rounded-full">
                <BotAvatar
                  className="size-full overflow-visible drop-shadow-[0_10px_22px_rgba(2,8,23,0.55)] transition-transform duration-300 group-hover:scale-105"
                  {...avatarProps}
                  interactive
                  allowPopOut={buddy.enablePopOut}
                  hovered={hovered}
                  poppedOut={isPopped}
                  enableWave={buddy.enableWave}
                  reduceMotion={Boolean(reduceMotion)}
                />
              </span>
            )}
            {!open && buddy.showOnlineDot && (
              <span
                aria-hidden
                className={`pointer-events-none absolute -right-0.5 -top-0.5 flex size-3.5 items-center justify-center transition-transform duration-300 ${
                  isPopped ? "translate-x-[-4px] translate-y-[6px] scale-90" : ""
                }`}
              >
                {!reduceMotion && (
                  <span className="absolute inline-flex size-full animate-ping rounded-full bg-[#29D997] opacity-65" />
                )}
                <span className="relative inline-flex size-3.5 rounded-full border-2 border-white bg-[#29D997]" />
              </span>
            )}
          </motion.button>
        </div>
      </div>
    </div>
  );
}
