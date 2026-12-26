import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { cn } from "@/lib/utils/cn";

export function BackButton({
  href = "/",
  label = "Back to Home",
  dark = false,
  className = "",
}: {
  href?: string;
  label?: string;
  dark?: boolean;
  className?: string;
}) {
  return (
    <Link
      href={href}
      className={cn(
        "group inline-flex min-h-9 items-center gap-2 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition sm:text-sm",
        dark
          ? "border-white/15 bg-white/5 text-softwhite/85 hover:border-cyan/45 hover:bg-cyan/10 hover:text-white"
          : "border-navy/12 bg-white text-navy/85 shadow-2xs hover:border-blue/35 hover:bg-blue/[0.04] hover:text-blue",
        className,
      )}
    >
      <ArrowLeft
        aria-hidden
        className="size-3.5 transition-transform duration-200 group-hover:-translate-x-0.5 sm:size-4"
      />
      <span>{label}</span>
    </Link>
  );
}
