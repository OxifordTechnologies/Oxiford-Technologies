"use client";
import { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import type { BuddyConfig } from "@/lib/chat/buddy-config";

const OxifordChatbot = dynamic(
  () => import("./oxiford-chatbot").then((m) => m.OxifordChatbot),
  { ssr: false },
);

export function LazyChatbot({ config }: { config?: BuddyConfig }) {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let mounted = true;
    const activate = () => {
      if (mounted) setReady(true);
    };

    const events = ["pointerdown", "keydown", "scroll"] as const;
    const onFirstInteraction = () => {
      cleanup();
      activate();
    };

    let idleId: number | null = null;
    let timerId: ReturnType<typeof setTimeout> | null = null;

    const cleanup = () => {
      for (const evt of events) {
        window.removeEventListener(evt, onFirstInteraction);
      }
      if (idleId !== null && "cancelIdleCallback" in window) {
        window.cancelIdleCallback(idleId);
        idleId = null;
      }
      if (timerId !== null) {
        clearTimeout(timerId);
        timerId = null;
      }
    };

    for (const evt of events) {
      window.addEventListener(evt, onFirstInteraction, { passive: true, once: true });
    }

    if ("requestIdleCallback" in window) {
      idleId = window.requestIdleCallback(
        () => {
          cleanup();
          activate();
        },
        { timeout: 1600 },
      );
    } else {
      timerId = setTimeout(() => {
        cleanup();
        activate();
      }, 900);
    }

    return () => {
      mounted = false;
      cleanup();
    };
  }, []);

  if (!ready) return null;
  return <OxifordChatbot config={config} />;
}
