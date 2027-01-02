import Link from "next/link";
import { cn } from "@/lib/utils/cn";

const variants = {
  primary:
    "border border-white/15 bg-gradient-to-r from-[var(--festival-btn-from,#0B1F4A)] via-[var(--festival-btn-via,#0B3D91)] to-[var(--festival-btn-to,#0B57C9)] text-white shadow-[0_8px_22px_rgba(11,31,74,0.28)] hover:brightness-110 hover:shadow-[0_12px_28px_rgba(11,87,201,0.38)]",
  light: "border border-white/35 text-white hover:border-cyan hover:text-cyan",
  solid: "bg-blue text-white hover:bg-navy",
  outline: "border border-navy/20 bg-white/60 text-navy hover:border-blue hover:bg-white hover:text-blue",
} as const;

const base =
  "inline-flex min-h-11 items-center justify-center rounded-full px-6 text-sm font-semibold transition duration-200 hover:-translate-y-0.5 hover:shadow-lg focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-cyan motion-reduce:hover:translate-y-0";

export function ButtonLink({ href, variant = "solid", className, children }: {
  href: string; variant?: keyof typeof variants; className?: string; children: React.ReactNode;
}) {
  return <Link href={href} className={cn(base, variants[variant], className)}>{children}</Link>;
}

export function Button({ variant = "solid", className, ...props }: React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: keyof typeof variants }) {
  return <button className={cn(base, variants[variant], "disabled:cursor-not-allowed disabled:opacity-60", className)} {...props} />;
}
