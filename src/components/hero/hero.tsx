"use client";
import { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion, useScroll, useSpring, useTransform } from "framer-motion";
import { ArrowDown } from "lucide-react";
import { ButtonLink } from "@/components/ui/button";
import { HeroVisual } from "./hero-visual";

const lines = ["TURN YOUR IDEAS", "INTO DIGITAL", "SOLUTIONS."];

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
  const smoothProgress = useSpring(scrollYProgress, { stiffness: 110, damping: 28, mass: 0.35 });
  const animationProgressValue = smoothProgress;
  const cinematic = !reduce;
  const animationProgress = (value: number) => wideScreen ? value : Math.min(1, value / 0.75);
  const clamp = (value: number) => Math.max(0, Math.min(1, value));
  const ease = (value: number) => {
    const t = clamp(value);
    return t * t * (3 - 2 * t);
  };
  const centerProgress = (value: number) => ease(animationProgress(value) / 0.38);
  const mobileCenterProgress = (value: number) => wideScreen ? 0 : centerProgress(value);
  const zoomProgress = (value: number) => wideScreen
    ? ease((animationProgress(value) - 0.4) / 0.56)
    : ease(animationProgress(value) / 0.4);
  const zoom = useTransform(animationProgressValue, (value) => cinematic ? 1 + zoomProgress(value) * (zoomMetrics.scale - 1) : 1);
  const travel = useTransform(animationProgressValue, (value) => cinematic
    ? `${wideScreen ? -25 * centerProgress(value) : 0}vw`
    : "0vw");
  const screenY = useTransform(animationProgressValue, (value) => cinematic
    ? `${(wideScreen ? 0 : zoomMetrics.mobileTopOffset * (zoomMetrics.scale - 1) * zoomProgress(value)) + zoomMetrics.screenOffset * (1 + zoomProgress(value) * (zoomMetrics.scale - 1)) + zoomMetrics.mobileCenterYOffset * mobileCenterProgress(value)}px`
    : "0px");
  const rotateY = useTransform(animationProgressValue, (value) => cinematic ? -6 + centerProgress(value) * 6 : 0);
  const rotateX = useTransform(animationProgressValue, (value) => cinematic ? 2 * (1 - centerProgress(value)) : 0);
  const textProgress = (value: number) => ease((value - 0.04) / 0.34);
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
  const backgroundOpacity = useTransform(animationProgressValue, (value) => cinematic && !wideScreen
    ? 1 - ease((animationProgress(value) - 0.78) / 0.12)
    : 1);
  const laptopFade = useTransform(smoothProgress, (value) => cinematic && !wideScreen ? ease((animationProgress(value) - 0.58) / 0.2) : 0);
  const markReveal = useTransform(smoothProgress, (value) => cinematic ? ease((animationProgress(value) - 0.58) / 0.2) : 0);
  const markRotation = useTransform(smoothProgress, (value) => cinematic
    ? ease((animationProgress(value) - 0.78) / (wideScreen ? 0.18 : 0.21))
    : 0);
  const promptOpacity = useTransform(animationProgressValue, (value) => cinematic ? 1 - ease(animationProgress(value) / 0.18) : 0);
  const fade = (i: number) => reduce ? {} : { initial: { opacity: 0, y: 24 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.6, delay: 0.1 + i * 0.12, ease: "easeOut" as const } };

  useEffect(() => {
    const query = window.matchMedia("(min-width: 1024px) and (min-aspect-ratio: 11/10)");
    const update = () => {
      const isWide = query.matches;
      setWideScreen(isWide);
      const stageWidth = Math.min(window.innerWidth, 1840);
      const stackedCap = window.innerWidth >= 768 ? 620 : window.innerWidth >= 640 ? 560 : 440;
      const imageWidth = isWide
        ? Math.min(stageWidth / 2, 820, window.innerHeight <= 760 ? window.innerHeight * 0.64 * 1.42 : 820)
        : Math.min(stageWidth - (window.innerWidth < 640 ? 32 : 64), stackedCap);
      const imageHeight = imageWidth * 1052 / 1495;
      const screenWidth = imageWidth * 0.68;
      const screenHeight = imageHeight * 0.55;
      const widthScale = window.innerWidth / screenWidth;
      const heightScale = (window.innerHeight - 80) / screenHeight;
      const scale = isWide
        ? Math.max(widthScale, heightScale) * 1.4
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

  return (
    <section ref={section} className="cinematic-hero relative overflow-x-clip bg-white text-navy">
      <motion.div className="hero-bg" aria-hidden style={{ opacity: backgroundOpacity }} />
      <div className="cinematic-hero__stage relative z-10 mx-auto max-w-[1840px] gap-5 px-4 pb-10 pt-4 sm:gap-7 sm:px-8 sm:pb-12 sm:pt-6">
        <motion.div ref={heroCopy} className="cinematic-hero__copy relative z-10" style={{ opacity: textOpacity, x: textTravel, y: textReturnY }}>
          <div className="cinematic-hero__badge-row mb-4 flex sm:mb-6">
            <p className="inline-flex max-w-full items-center gap-2 rounded-full border border-blue/15 bg-white/85 px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.1em] text-blue shadow-sm backdrop-blur sm:px-5 sm:py-2.5 sm:text-xs sm:tracking-[0.15em] xl:text-sm xl:tracking-[0.18em]">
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
          <motion.p className="cinematic-hero__subtext mt-4 max-w-2xl text-[15px] leading-relaxed text-charcoal/75 sm:mt-5 sm:text-lg xl:mt-6 xl:text-xl" {...fade(3)}>
            Oxiford Technologies designs and develops modern websites, web applications, mobile apps and custom software that transform business ideas into practical digital experiences.
          </motion.p>
          <motion.div className="cinematic-hero__actions mt-6 flex flex-col gap-3 sm:mt-8 sm:flex-row" {...fade(4)}>
            <ButtonLink href="/contact" variant="primary">Start a project</ButtonLink>
            <ButtonLink href="/projects" variant="outline">Explore our work</ButtonLink>
          </motion.div>
        </motion.div>
        <motion.div
          className="cinematic-hero__visual pointer-events-none will-change-transform"
          style={{ scale: zoom, x: travel, y: screenY, rotateX, rotateY, opacity: visualOpacity, transformPerspective: 1400 }}
        >
          <motion.div
            className="cinematic-hero__visual-inner relative"
            initial={reduce ? false : { opacity: 0, x: 72, y: 20, scale: 0.92 }}
            animate={{ opacity: 1, x: 0, y: 0, scale: 1 }}
            transition={reduce ? { duration: 0 } : { duration: 1.5, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
          >
            <motion.div aria-hidden className="pointer-events-none absolute inset-[8%] rounded-full bg-[radial-gradient(circle,rgb(0_168_240/0.22),transparent_68%)]" style={{ opacity: backgroundOpacity }} />
            <HeroVisual laptopFade={laptopFade} markReveal={markReveal} markRotation={markRotation} wideScreen={wideScreen} />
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
    </section>
  );
}
