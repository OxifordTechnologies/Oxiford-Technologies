"use client";
import dynamic from "next/dynamic";

const OxifordChatbot = dynamic(
  () => import("./oxiford-chatbot").then((m) => m.OxifordChatbot),
  { ssr: false },
);

export function LazyChatbot() {
  return <OxifordChatbot />;
}
