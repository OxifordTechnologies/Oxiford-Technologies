"use client";
import dynamic from "next/dynamic";
import type { BuddyConfig } from "@/lib/chat/buddy-config";

const OxifordChatbot = dynamic(
  () => import("./oxiford-chatbot").then((m) => m.OxifordChatbot),
  { ssr: false },
);

export function LazyChatbot({ config }: { config?: BuddyConfig }) {
  return <OxifordChatbot config={config} />;
}
