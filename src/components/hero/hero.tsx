"use client";
import Link from "next/link";
import { useEffect, useRef, useState, type MouseEvent } from "react";
import { motion, useReducedMotion, useScroll, useSpring, useTransform } from "framer-motion";
import { ArrowDown, ArrowUpRight, Code2, Globe, ShieldCheck } from "lucide-react";
import { ButtonLink } from "@/components/ui/button";
import { HeroVisual } from "./hero-visual";
import { computeHeroSettleTarget, type ScrollDirection } from "./hero-scroll-settle";

const lines = ["TURN YOUR IDEAS", "INTO DIGITAL", "SOLUTIONS."];

const HERO_PILLARS = [
  { icon: Globe, title: "Web & SaaS", detail: "Next.js & APIs", href: "/services" },
  { icon: Code2, title: "Custom Software", detail: "Mobile & Platforms", href: "/solutions" },
  { icon: ShieldCheck, title: "Kerala · India", detail: "Direct Team", href: "/about" },
] as const;

export function Hero() {
  const reduce = useReducedMotion();
  const section = useRef<HTMLElement>(null);
  const heroCopy = useRef<HTMLDivElement>(null);
  const [wideScreen, setWideScreen] = useState(false);
  const [zoomMetrics, setZoomMetrics] = useState({ scale: 3.5, screenOffset: 0, mobileTopOffset: 0, mobileTextYOffset: 0, mobileCenterYOffset: 0 });
  const { scrollYProgress } = useScroll({
    target: section,
    offset: ["start start", "end end"],
  });
  const smoothProgress = useSpring(scrollYProgress, { stiffness: 120, damping: 26, mass: 0.4 });
  const animationProgressValue = smoothProgress;
  const cinematic = !reduce;
  const animationProgress = (value: number) => Math.min(1, value / (wideScreen ? 0.75 : 0.78));
  const clamp = (value: number) => Math.max(0, Math.min(1, value));
  const ease = (value: number) => {
    const t = clamp(value);
    return t * t * (3 - 2 * t);
  };
  const centerProgress = (value: number) => ease(animationProgress(value) / (wideScreen ? 0.28 : 0.38));
  const mobileCenterProgress = (value: number) => wideScreen ? 0 : centerProgress(value);
  const zoomProgress = (value: number) => wideScreen
    ? clamp((animationProgress(value) - 0.14) / 0.46)
    : clamp((animationProgress(value) - 0.08) / 0.4);
  const currentScale = (value: number) =>
    cinematic ? Math.pow(Math.max(1, zoomMetrics.scale), zoomProgress(value)) : 1;
  const zoom = useTransform(animationProgressValue, (value) => currentScale(value));
  const travel = useTransform(animationProgressValue, (value) => cinematic
    ? `${wideScreen ? -50 * centerProgress(value) : 0}%`
    : "0%");
  const screenY = useTransform(animationProgressValue, (value) => {
    if (!cinematic) return "0px";
    const scaleValue = currentScale(value);
    const scaleDelta = scaleValue - 1;
    return `${(wideScreen ? 0 : zoomMetrics.mobileTopOffset * scaleDelta) + zoomMetrics.screenOffset * scaleValue + zoomMetrics.mobileCenterYOffset * mobileCenterProgress(value)}px`;
  });
  const textProgress = (value: number) => ease((animationProgress(value) - 0.02) / 0.24);
  const textOpacity = useTransform(animationProgressValue, (value) => cinematic
    ? wideScreen
      ? 1 - textProgress(value)
      : value < 0.16 ? 1 - ease(value / 0.16) : ease((value - 0.8) / 0.14)
    : 1);
  const textTravel = useTransform(animationProgressValue, (value) => cinematic && wideScreen ? -32 * textProgress(value) : 0);
  const textReturnY = useTransform(animationProgressValue, (value) => cinematic && !wideScreen
    ? `${zoomMetrics.mobileTextYOffset * ease((value - 0.72) / 0.08)}px`
    : "0px");
  const visualOpacity = useTransform(animationProgressValue, (value) => cinematic && !wideScreen
    ? 1 - ease((animationProgress(value) - 0.96) / 0.04)
    : 1);
  const backgroundOpacity = useTransform(animationProgressValue, (value) => cinematic
    ? wideScreen
      ? 1 - ease((animationProgress(value) - 0.36) / 0.16)
      : 1 - ease((animationProgress(value) - 0.78) / 0.12)
    : 1);
  const laptopFade = useTransform(smoothProgress, (value) => cinematic && !wideScreen ? ease((animationProgress(value) - 0.58) / 0.2) : 0);
  const markReveal = useTransform(smoothProgress, (value) => cinematic
    ? wideScreen
      ? clamp((animationProgress(value) - 0.38) / 0.22)
      : clamp((animationProgress(value) - 0.46) / 0.22)
    : 0);
  const markRotation = useTransform(smoothProgress, (value) => cinematic
    ? wideScreen
      ? clamp((animationProgress(value) - 0.6) / 0.38)
      : clamp((animationProgress(value) - 0.68) / 0.3)
    : 0);
  const markCeiling = useTransform(scrollYProgress, (value) =>
    cinematic && wideScreen ? 1 - ease((value - 0.735) / 0.05) : 1,
  );
  const promptOpacity = useTransform(animationProgressValue, (value) => cinematic ? 1 - ease(animationProgress(value) / 0.18) : 0);
  const fade = (i: number) => reduce ? {} : { initial: { opacity: 0, y: 24 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.6, delay: 0.1 + i * 0.12, ease: "easeOut" as const } };
  const onCardMouseMove = (event: MouseEvent<HTMLAnchorElement>) => {
    if (reduce) return;
    const rect = event.currentTarget.getBoundingClientRect();
    event.currentTarget.style.setProperty("--mx", `${event.clientX - rect.left}px`);
    event.currentTarget.style.setProperty("--my", `${event.clientY - rect.top}px`);
  };

  useEffect(() => {
    const query = window.matchMedia("(min-width: 1024px) and (min-aspect-ratio: 11/10)");
    const update = () => {
      const isWide = query.matches;
      setWideScreen(isWide);
      const stageWidth = Math.min(window.innerWidth, 1440);
      const stackedCap = window.innerWidth >= 768 ? 620 : window.innerWidth >= 640 ? 560 : 440;
      const imageWidth = isWide
        ? Math.min(stageWidth * 0.53, 880, window.innerHeight <= 760 ? window.innerHeight * 0.86 * 1.42 : 880)
        : Math.min(stageWidth - (window.innerWidth < 640 ? 32 : 64), stackedCap);
      const imageHeight = imageWidth * 1052 / 1495;
      const screenWidth = imageWidth * 0.67;
      const screenHeight = imageHeight * 0.53;
      const widthScale = window.innerWidth / screenWidth;
      const heightScale = (window.innerHeight - 80) / screenHeight;
      const scale = isWide
        ? Math.max(widthScale, heightScale) * 1.12
        : Math.min(heightScale, window.innerWidth / imageWidth);
      const stageHeight = section.current?.offsetHeight ?? window.innerHeight * 1.95;
      const copyOffsetTop = heroCopy.current?.offsetTop ?? 0;
      const copyHeight = heroCopy.current?.offsetHeight ?? 0;
      const headerHeight = window.innerWidth < 640 ? 64 : 80;
      const stickyTop = window.innerWidth < 640 ? 80 : 96;
      const mobileBottomPadding = window.innerWidth < 640 ? 40 : 48;
      setZoomMetrics({
        scale,
        screenOffset: imageHeight * 0.047,
        mobileTopOffset: imageHeight / 2,
        mobileTextYOffset: Math.max(0, stageHeight - copyHeight - mobileBottomPadding - copyOffsetTop),
        mobileCenterYOffset: Math.max(
          0,
          (window.innerHeight + headerHeight) / 2 - (stickyTop + imageHeight * 0.047 * scale + (imageHeight * scale) / 2),
        ),
      });
    };
    let rafId: number | null = null;
    const onResize = () => {
      if (rafId !== null) return;
      rafId = window.requestAnimationFrame(() => {
        rafId = null;
        update();
      });
    };
    update();
    query.addEventListener("change", update);
    window.addEventListener("resize", onResize, { passive: true });
    let observer: ResizeObserver | null = null;
    if (typeof ResizeObserver !== "undefined") {
      observer = new ResizeObserver(onResize);
      if (section.current) observer.observe(section.current);
      if (heroCopy.current) observer.observe(heroCopy.current);
    }
    return () => {
      query.removeEventListener("change", update);
      window.removeEventListener("resize", onResize);
      observer?.disconnect();
      if (rafId !== null) window.cancelAnimationFrame(rafId);
    };
  }, []);

  useEffect(() => {
    if (reduce) return;

    const SCROLL_KEYS = new Set(["ArrowDown", "ArrowUp", "PageDown", "PageUp", "Home", "End", " "]);
    let lastScrollY = window.scrollY;
    let lastScrollTime = performance.now();
    let scrollVelocity = 0; // px per ms (signed: +down, -up)
    let lastDirection: ScrollDirection = "none";
    let isAutoScrolling = false;
    let manualTakeover = false;
    let isPointerDown = false;
    let pointerStartY = window.scrollY;
    let isTouching = false;
    let lastProgrammaticY: number | null = null;
    let settleTimer: number | null = null;
    let releaseGuardTimer: number | null = null;
    let rafId: number | null = null;

    const clearSettleTimer = () => {
      if (settleTimer !== null) {
        window.clearTimeout(settleTimer);
        settleTimer = null;
      }
    };

    const cancelAutoScroll = () => {
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
      }
      if (releaseGuardTimer !== null) {
        window.clearTimeout(releaseGuardTimer);
        releaseGuardTimer = null;
      }
      isAutoScrolling = false;
      lastProgrammaticY = null;
    };

    const smoothScrollTo = (targetY: number, totalSpan: number, initialVelocityPxPerMs = 0) => {
      cancelAutoScroll();
      const startY = window.scrollY;
      const delta = targetY - startY;
      if (Math.abs(delta) < 6) return;

      isAutoScrolling = true;
      // Viewport-normalized duration so the glide feels identically smooth & controlled on 720p, 1080p, 4K, and mobile.
      const frac = Math.min(1, Math.abs(delta) / Math.max(1, totalSpan));
      const fullDownMs = wideScreen ? 3900 : 2900;
      const fullUpMs = wideScreen ? 2200 : 1700;
      const duration =
        delta > 0
          ? Math.max(wideScreen ? 750 : 900, frac * fullDownMs)
          : Math.max(wideScreen ? 550 : 650, frac * fullUpMs);

      // Match starting slope to the user's current scroll velocity in the same direction (seamless handoff, zero pause).
      const alignedVelocity = Math.sign(delta) * initialVelocityPxPerMs > 0 ? Math.abs(initialVelocityPxPerMs) : 0;
      const avgSpeed = Math.abs(delta) / duration;
      const m0 = avgSpeed > 0 ? Math.min(1.6, alignedVelocity / avgSpeed) : 0;
      const useVelocityHandoff = m0 > 0.08;

      let elapsed = 0;
      let lastFrameTime = performance.now();

      const step = (now: number) => {
        if (lastProgrammaticY !== null && Math.abs(window.scrollY - lastProgrammaticY) > 10) {
          manualTakeover = true;
          cancelAutoScroll();
          return;
        }

        // Cap per-frame delta so occasional frame drops never cause a visible jump.
        const dt = Math.min(40, Math.max(0, now - lastFrameTime));
        lastFrameTime = now;
        elapsed = Math.min(duration, elapsed + dt);

        const t = elapsed / duration;
        let eased: number;
        if (useVelocityHandoff) {
          // Strictly monotonic cubic Hermite: starts at exact scroll speed m0, softly lands at speed 0.
          const t2 = t * t;
          const t3 = t2 * t;
          eased = (t3 - 2 * t2 + t) * m0 + (-2 * t3 + 3 * t2);
        } else {
          // C1 soft ramp (0..0.14), steady controlled cruise (0.14..0.86), soft stop (0.86..1.0).
          const ramp = 0.14;
          const cruise = 1 / (1 - ramp);
          if (t < ramp) {
            eased = ((t * t) / (2 * ramp)) * cruise;
          } else if (t > 1 - ramp) {
            const u = 1 - t;
            eased = 1 - ((u * u) / (2 * ramp)) * cruise;
          } else {
            eased = (t - ramp / 2) * cruise;
          }
        }
        const nextY = t >= 1 ? targetY : startY + delta * eased;

        lastProgrammaticY = nextY;
        lastScrollY = nextY;
        window.scrollTo({ top: nextY, behavior: "instant" });

        if (t < 1) {
          rafId = window.requestAnimationFrame(step);
          return;
        }

        rafId = null;
        lastProgrammaticY = null;
        scrollVelocity = 0;
        releaseGuardTimer = window.setTimeout(() => {
          releaseGuardTimer = null;
          isAutoScrolling = false;
          manualTakeover = false;
        }, 120);
      };

      rafId = window.requestAnimationFrame(step);
    };

    const settleIfInTransition = () => {
      if (isAutoScrolling || isPointerDown || isTouching) return;
      const el = section.current;
      if (!el) return;

      const heroTop = Math.round(el.getBoundingClientRect().top + window.scrollY);
      const heroHeight = el.offsetHeight;
      const viewportHeight = window.innerHeight;
      const headerHeight = Math.round(
        document.querySelector("header")?.getBoundingClientRect().height ??
          (window.innerWidth < 640 ? 64 : 80),
      );

      const nextEl = el.nextElementSibling;
      const contentTop = wideScreen
        ? nextEl
          ? Math.max(0, Math.round(nextEl.getBoundingClientRect().top + window.scrollY - headerHeight))
          : undefined
        : Math.max(0, Math.round(heroTop + heroHeight - viewportHeight));

      const targetY = computeHeroSettleTarget({
        scrollY: window.scrollY,
        heroTop,
        heroHeight,
        viewportHeight,
        headerHeight,
        direction: lastDirection,
        contentTop,
      });

      if (targetY !== null) {
        const totalSpan = contentTop ?? Math.max(1, heroTop + heroHeight - headerHeight);
        // Only carry momentum if the scroll sample is still fresh (< 120ms old).
        const freshVelocity = performance.now() - lastScrollTime < 120 ? scrollVelocity : 0;
        smoothScrollTo(targetY, totalSpan, freshVelocity);
      } else {
        manualTakeover = false;
      }
    };

    const scheduleSettle = (delayMs: number) => {
      clearSettleTimer();
      settleTimer = window.setTimeout(() => {
        settleTimer = null;
        settleIfInTransition();
      }, delayMs);
    };

    const supportsScrollEnd = "onscrollend" in window;

    const onScroll = () => {
      if (isAutoScrolling) return;
      const now = performance.now();
      const currentY = window.scrollY;
      const delta = currentY - lastScrollY;
      const dt = now - lastScrollTime;
      if (Math.abs(delta) > 0.5) {
        lastDirection = delta > 0 ? "down" : "up";
        if (dt > 0 && dt < 200) {
          const instantVelocity = delta / dt;
          scrollVelocity = scrollVelocity * 0.35 + instantVelocity * 0.65;
        } else {
          scrollVelocity = 0;
        }
        lastScrollY = currentY;
        lastScrollTime = now;
      }
    };

    const onScrollEnd = () => {
      if (isAutoScrolling) return;
      clearSettleTimer();
      scrollVelocity = 0;
      settleIfInTransition();
    };

    const onUserIntent = () => {
      if (isAutoScrolling) {
        manualTakeover = true;
      }
      clearSettleTimer();
      cancelAutoScroll();
    };

    const onWheel = () => {
      onUserIntent();
      // Hand off mid-motion right after the user stops rolling the wheel (no dead pause before auto-scroll).
      scheduleSettle(manualTakeover ? 260 : 180);
    };

    const onTouchStart = () => {
      isTouching = true;
      scrollVelocity = 0;
      lastScrollTime = performance.now();
      onUserIntent();
    };

    const onTouchEnd = () => {
      isTouching = false;
      // Catch swipe momentum immediately on finger lift for a single continuous glide.
      scheduleSettle(16);
    };

    const onPointerDown = () => {
      isPointerDown = true;
      pointerStartY = window.scrollY;
      onUserIntent();
    };

    const onPointerUp = () => {
      isPointerDown = false;
      if (Math.abs(window.scrollY - pointerStartY) > 2 || manualTakeover) {
        scheduleSettle(16);
      }
    };

    const onKeyDown = (event: KeyboardEvent) => {
      if (SCROLL_KEYS.has(event.key)) {
        onUserIntent();
      }
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    if (supportsScrollEnd) {
      window.addEventListener("scrollend", onScrollEnd, { passive: true });
    }
    window.addEventListener("wheel", onWheel, { passive: true });
    window.addEventListener("touchstart", onTouchStart, { passive: true });
    window.addEventListener("touchmove", onUserIntent, { passive: true });
    window.addEventListener("touchend", onTouchEnd, { passive: true });
    window.addEventListener("touchcancel", onTouchEnd, { passive: true });
    window.addEventListener("pointerdown", onPointerDown, { passive: true });
    window.addEventListener("pointerup", onPointerUp, { passive: true });
    window.addEventListener("pointercancel", onPointerUp, { passive: true });
    window.addEventListener("keydown", onKeyDown, { passive: true });

    scheduleSettle(160);

    return () => {
      clearSettleTimer();
      cancelAutoScroll();
      window.removeEventListener("scroll", onScroll);
      if (supportsScrollEnd) {
        window.removeEventListener("scrollend", onScrollEnd);
      }
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("touchstart", onTouchStart);
      window.removeEventListener("touchmove", onUserIntent);
      window.removeEventListener("touchend", onTouchEnd);
      window.removeEventListener("touchcancel", onTouchEnd);
      window.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointerup", onPointerUp);
      window.removeEventListener("pointercancel", onPointerUp);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [wideScreen, reduce]);

  return (
    <section ref={section} className="cinematic-hero relative z-0 overflow-x-clip bg-white text-navy">
      <div className="cinematic-hero__viewport relative z-10 w-full">
        <motion.div className="hero-bg" aria-hidden style={{ opacity: backgroundOpacity }} />
        <div className="cinematic-hero__stage relative mx-auto max-w-[1440px] gap-5 px-4 pb-10 pt-4 sm:gap-7 sm:px-8 sm:pb-12 sm:pt-6">
        <motion.div ref={heroCopy} className="cinematic-hero__copy relative z-10" style={{ opacity: textOpacity, x: textTravel, y: textReturnY }}>
          <div className="cinematic-hero__badge-row mb-3.5 flex sm:mb-4">
            <p className="inline-flex max-w-full items-center gap-2 rounded-full border border-blue/15 bg-white/85 px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.1em] text-blue shadow-sm backdrop-blur sm:px-4 sm:py-2 sm:text-xs sm:tracking-[0.15em]">
              <span className="size-2 shrink-0 rounded-full bg-cyan" />
              <span className="truncate">Oxiford Technologies · Innovate. Develop. Deliver.</span>
            </p>
          </div>
          <h1 className="cinematic-hero__title max-w-4xl font-semibold tracking-tight text-navy">
            <span className="sr-only">Oxiford Technologies — </span>
            {lines.map((l, i) => (
              <motion.span key={l} className={`block ${i === 2 ? "text-blue" : ""}`} {...fade(i)}>{l}</motion.span>
            ))}
          </h1>
          <motion.p className="cinematic-hero__subtext mt-3.5 max-w-xl text-[15px] leading-relaxed text-charcoal/80 sm:mt-4 sm:text-base lg:text-[1.075rem] xl:text-lg" {...fade(3)}>
            Oxiford Technologies designs and develops modern websites, web applications, mobile apps and custom software that transform business ideas into practical digital experiences.
          </motion.p>
          <motion.div className="cinematic-hero__actions mt-5 flex flex-col gap-3 sm:mt-6 sm:flex-row" {...fade(4)}>
            <ButtonLink href="/contact" variant="primary" className="min-h-11 px-6 text-sm sm:min-h-11.5 sm:px-6.5 sm:text-[15px]">Start a project</ButtonLink>
            <ButtonLink href="/projects" variant="outline" className="min-h-11 px-6 text-sm sm:min-h-11.5 sm:px-6.5 sm:text-[15px]">Explore our work</ButtonLink>
          </motion.div>
          <motion.ul
            className="cinematic-hero__highlights mt-5 grid max-w-[610px] grid-cols-1 gap-2.5 sm:mt-6 sm:grid-cols-3 lg:gap-2.5 xl:gap-3"
            aria-label="Core capabilities"
            {...fade(5)}
          >
            {HERO_PILLARS.map(({ icon: Icon, title, detail, href }) => (
              <li key={title}>
                <Link
                  href={href}
                  onMouseMove={onCardMouseMove}
                  className="group relative flex items-center gap-2.5 overflow-hidden rounded-xl border border-mist/90 bg-white/85 px-3 py-2.5 text-left shadow-[0_2px_10px_rgba(11,31,74,0.04)] backdrop-blur-md transition-all duration-300 ease-out hover:-translate-y-1 hover:border-blue/35 hover:bg-white hover:shadow-[0_14px_28px_-12px_rgba(11,87,201,0.3)] focus-visible:-translate-y-1 focus-visible:border-blue/40 active:translate-y-0 lg:gap-2 lg:px-2.5 xl:gap-2.5 xl:px-3"
                >
                  <span
                    aria-hidden
                    className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
                    style={{
                      background:
                        "radial-gradient(120px circle at var(--mx, 50%) var(--my, 50%), rgb(0 168 240 / 0.14), transparent 72%)",
                    }}
                  />
                  <span
                    aria-hidden
                    className="pointer-events-none absolute inset-x-0 top-0 h-[2px] origin-left scale-x-0 bg-gradient-to-r from-blue via-cyan to-blue/40 transition-transform duration-300 ease-out group-hover:scale-x-100"
                  />
                  <span
                    aria-hidden
                    className="relative z-10 flex size-8 shrink-0 items-center justify-center rounded-lg bg-blue/10 text-blue transition-all duration-300 group-hover:scale-105 group-hover:bg-gradient-to-br group-hover:from-navy group-hover:to-blue group-hover:text-white group-hover:shadow-[0_6px_14px_rgba(11,87,201,0.28)] xl:size-9"
                  >
                    <Icon className="size-4" />
                  </span>
                  <div className="relative z-10 min-w-0 pr-3">
                    <p className="truncate text-[12.5px] font-semibold leading-tight text-navy transition-colors duration-300 group-hover:text-blue xl:text-[13px]">{title}</p>
                    <p className="mt-0.5 truncate text-[11px] leading-tight text-charcoal/65 transition-colors duration-300 group-hover:text-charcoal/85">{detail}</p>
                  </div>
                  <ArrowUpRight
                    aria-hidden
                    className="pointer-events-none absolute right-2 top-2 z-10 size-3.5 -translate-x-1 translate-y-1 text-blue opacity-0 transition-all duration-300 group-hover:translate-x-0 group-hover:translate-y-0 group-hover:opacity-100"
                  />
                </Link>
              </li>
            ))}
          </motion.ul>
        </motion.div>
        <motion.div
          className="cinematic-hero__visual pointer-events-none will-change-transform [backface-visibility:hidden]"
          style={{ scale: zoom, x: travel, y: screenY, opacity: visualOpacity }}
        >
          <motion.div
            className="cinematic-hero__visual-inner relative will-change-transform [backface-visibility:hidden]"
            initial={reduce ? false : { opacity: 0, x: 72, y: 20, scale: 0.92 }}
            animate={{ opacity: 1, x: 0, y: 0, scale: 1 }}
            transition={reduce ? { duration: 0 } : { duration: 1.5, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
          >
            <motion.div aria-hidden className="pointer-events-none absolute inset-[8%] rounded-full bg-[radial-gradient(circle,rgb(0_168_240/0.22),transparent_68%)]" style={{ opacity: backgroundOpacity }} />
            <HeroVisual laptopFade={laptopFade} markReveal={markReveal} markRotation={markRotation} markCeiling={markCeiling} wideScreen={wideScreen} />
          </motion.div>
        </motion.div>
        <motion.div
          aria-hidden
          className="cinematic-hero__prompt pointer-events-none absolute bottom-7 left-1/2 z-30 -translate-x-1/2 items-center gap-3 text-xs font-medium uppercase tracking-[0.2em] text-blue/70"
          style={{ opacity: promptOpacity }}
        >
          <span className="flex size-8 items-center justify-center rounded-full border border-blue/20 text-blue"><ArrowDown aria-hidden className="size-4" /></span>
          Scroll to explore
        </motion.div>
        </div>
      </div>
    </section>
  );
}
