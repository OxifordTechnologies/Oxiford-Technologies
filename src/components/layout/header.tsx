"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Menu, X } from "lucide-react";
import { Logo } from "@/components/layout/logo";
import { ButtonLink } from "@/components/ui/button";
import { nav } from "@/data/site";
import { cn } from "@/lib/utils/cn";

export function Header() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [open]);

  const isActive = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href));

  function handleHomeClick(e: React.MouseEvent<HTMLAnchorElement>) {
    setOpen(false);
    if (pathname === "/") {
      e.preventDefault();
      if (window.location.hash) {
        window.history.replaceState(null, "", "/");
      }
      const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" });
    }
  }

  return (
    <header className="sticky top-0 z-50 border-b border-mist/80 bg-white/92 shadow-[0_8px_28px_rgba(11,31,74,0.06)] backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-[1840px] items-center justify-between gap-2 px-4 sm:h-20 sm:px-8 lg:px-10">
        <Logo onClick={handleHomeClick} />
        <nav aria-label="Main" className="hidden items-center gap-0.5 lg:flex xl:gap-1">
          {nav.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              onClick={item.href === "/" ? handleHomeClick : undefined}
              aria-current={isActive(item.href) ? "page" : undefined}
              className={cn("relative rounded-full px-3 py-2 text-sm font-medium text-charcoal/75 transition-colors hover:bg-blue/5 hover:text-blue xl:px-4", isActive(item.href) && "bg-blue/5 text-blue")}
            >
              {item.label}
              {isActive(item.href) && (
                <motion.span layoutId="nav-active" className="absolute inset-x-3 -bottom-0.5 h-0.5 rounded-full bg-cyan xl:inset-x-4" />
              )}
            </Link>
          ))}
          <ButtonLink href="/contact" className="ml-2.5 min-h-10 shrink-0 px-4 xl:ml-4 xl:px-5">Start a project</ButtonLink>
        </nav>
        <button type="button" onClick={() => setOpen((v) => !v)} aria-expanded={open} aria-controls="mobile-menu"
          aria-label={open ? "Close menu" : "Open menu"} className="flex size-11 items-center justify-center text-navy lg:hidden">
          {open ? <X /> : <Menu />}
        </button>
      </div>
      <AnimatePresence>
        {open && (
          <motion.nav id="mobile-menu" aria-label="Mobile" initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.18 }}
            className="absolute inset-x-0 top-full h-[calc(100dvh-4rem)] overflow-y-auto bg-paper px-5 pb-10 pt-4 lg:hidden">
            <ul className="divide-y divide-mist">
              {nav.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    onClick={item.href === "/" ? handleHomeClick : undefined}
                    className={cn("flex min-h-14 items-center text-xl font-medium text-charcoal", isActive(item.href) && "text-blue")}
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
            <ButtonLink href="/contact" className="mt-8 w-full">Start a project</ButtonLink>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}
