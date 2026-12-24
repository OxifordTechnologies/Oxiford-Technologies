"use client";
import { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion, useScroll, useSpring, useTransform } from "framer-motion";
import { ArrowDown, Code2 } from "lucide-react";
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
  const smoothProgress = useSpring(scrollYProgress, { stiffness: 90, damping: 28, mass: 0.45 });
  const animationProgressValue = wideScreen ? smoothProgress : scrollYProgress;
  const cinematic = !reduce;
  const animationProgress = (value: number) => wideScreen ? value : Math.min(1, value / 0.75);
  const clamp = (value: number) => Math.max(0, Math.min(1, value));
  const ease = (value: number) => {
    const t = clamp(value);
    return t * t * (3 - 2 * t);
  };
  const centerProgress = (value: number) => ease(animationProgress(value) / 0.38);
  const logoCenterProgress = (value: number) => wideScreen ? 0 : ease((animationProgress(value) - 0.58) / 0.2);
  const zoomProgress = (value: number) => wideScreen
    ? ease((animationProgress(value) - 0.4) / 0.56)
    : ease(animationProgress(value) / 0.4);
  const zoom = useTransform(animationProgressValue, (value) => cinematic ? 1 + zoomProgress(value) * (zoomMetrics.scale - 1) : 1);
  const travel = useTransform(animationProgressValue, (value) => cinematic
    ? `${wideScreen ? -25 * centerProgress(value) : 0}vw`
    : "0vw");
  const screenY = useTransform(animationProgressValue, (value) => cinematic
    ? `${(wideScreen ? 0 : zoomMetrics.mobileTopOffset * (zoomMetrics.scale - 1) * zoomProgress(value)) + zoomMetrics.screenOffset * (1 + zoomProgress(value) * (zoomMetrics.scale - 1)) + zoomMetrics.mobileCenterYOffset * logoCenterProgress(value)}px`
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
  const badgeOpacity = useTransform(animationProgressValue, (value) => cinematic ? 1 - ease((animationProgress(value) - 0.12) / 0.24) : 1);
  const laptopFade = useTransform(smoothProgress, (value) => cinematic && !wideScreen ? ease((animationProgress(value) - 0.58) / 0.2) : 0);
  const markReveal = useTransform(smoothProgress, (value) => cinematic ? ease((animationProgress(value) - 0.58) / 0.2) : 0);
  const markRotation = useTransform(smoothProgress, (value) => cinematic
    ? ease((animationProgress(value) - 0.78) / (wideScreen ? 0.18 : 0.21))
    : 0);
  const promptOpacity = useTransform(animationProgressValue, (value) => cinematic ? 1 - ease(animationProgress(value) / 0.18) : 0);
  const fade = (i: number) => reduce ? {} : { initial: { opacity: 0, y: 24 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.6, delay: 0.1 + i * 0.12, ease: "easeOut" as const } };

  useEffect(() => {
    const query = window.matchMedia("(min-width: 1024px)");
    const update = () => {
      setWideScreen(query.matches);
      const stageWidth = Math.min(window.innerWidth, 1840);
      const imageWidth = Math.min(
        query.matches ? stageWidth / 2 : stageWidth - (window.innerWidth < 640 ? 40 : 64),
        820,
      );
      const imageHeight = imageWidth * 1052 / 1495;
      const screenWidth = imageWidth * 0.68;
      const screenHeight = imageHeight * 0.55;
      const widthScale = window.innerWidth / screenWidth;
      const heightScale = (window.innerHeight - 80) / screenHeight;
      const scale = query.matches
        ? Math.max(widthScale, heightScale) * 1.4
        : Math.min(heightScale, window.innerWidth / imageWidth);
      const sectionTop = section.current
        ? section.current.getBoundingClientRect().top + window.scrollY
        : 0;
      const sectionHeight = section.current?.offsetHeight ?? window.innerHeight * 2.2;
      const copyTop = heroCopy.current
        ? heroCopy.current.getBoundingClientRect().top + window.scrollY
        : sectionTop;
      setZoomMetrics({
        scale,
        screenOffset: imageHeight * 0.047,
        mobileTopOffset: imageHeight / 2,
        mobileTextYOffset: Math.max(0, sectionTop + sectionHeight - window.innerHeight + 80 - copyTop),
        mobileCenterYOffset: window.innerHeight / 2 - (80 + imageHeight * 0.047 * scale + imageHeight * scale / 2),
      });
    };
    update();
    query.addEventListener("change", update);
    window.addEventListener("resize", update);
    return () => {
      query.removeEventListener("change", update);
      window.removeEventListener("resize", update);
    };
  }, []);

  return (
    <section ref={section} className="cinematic-hero relative overflow-x-clip bg-white text-navy lg:h-[220svh]">
      <motion.div className="hero-bg" aria-hidden style={{ opacity: backgroundOpacity }} />
      <div className="cinematic-hero__stage relative z-10 mx-auto flex min-h-[220svh] max-w-[1840px] flex-col items-center gap-8 px-5 pb-12 pt-16 sm:px-8 lg:sticky lg:top-20 lg:h-[calc(100svh-5rem)] lg:min-h-0 lg:grid lg:grid-cols-[1.08fr_0.92fr] lg:gap-0 lg:overflow-hidden lg:px-10 lg:py-0">
        <motion.div ref={heroCopy} className="relative z-10 order-2 w-full lg:order-1" style={{ opacity: textOpacity, x: textTravel, y: textReturnY }}>
          <p className="mb-6 inline-flex items-center gap-2 rounded-full border border-blue/15 bg-white/85 px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.18em] text-blue shadow-sm backdrop-blur sm:text-sm">
            <span className="size-2 rounded-full bg-cyan" />
            Oxiford Technologies · Innovate. Develop. Deliver.
          </p>
          <h1 className="max-w-4xl text-[2.65rem] font-semibold leading-[1.02] tracking-tight text-navy sm:text-6xl lg:text-[clamp(3.25rem,4.1vw,4.8rem)]">
            {lines.map((l, i) => (
              <motion.span key={l} className={`block ${i === 2 ? "text-blue" : ""}`} {...fade(i)}>{l}</motion.span>
            ))}
          </h1>
          <motion.p className="mt-6 max-w-2xl text-lg leading-relaxed text-charcoal/75 sm:text-xl" {...fade(3)}>
            Oxiford Technologies designs and develops modern websites, web applications, mobile apps and custom software that transform business ideas into practical digital experiences.
          </motion.p>
          <motion.div className="mt-9 flex flex-col gap-3 sm:flex-row" {...fade(4)}>
            <ButtonLink href="/contact" variant="primary">Start a project</ButtonLink>
            <ButtonLink href="/projects" variant="outline">Explore our work</ButtonLink>
          </motion.div>
          <motion.div className="mt-10 flex flex-wrap gap-x-6 gap-y-2 text-sm font-medium text-charcoal/60" {...fade(5)}>
            <span>Next.js &amp; React</span>
            <span>Product thinking</span>
            <span>Built for real workflows</span>
          </motion.div>
        </motion.div>
        <motion.div
          className="sticky top-20 z-20 mx-auto order-1 w-full max-w-[820px] self-start lg:absolute lg:inset-y-0 lg:left-1/2 lg:order-2 lg:flex lg:w-1/2 lg:items-center lg:justify-center lg:max-w-none lg:origin-center"
          style={{ scale: zoom, x: travel, y: screenY, rotateX, rotateY, opacity: visualOpacity, transformPerspective: 1400 }}
        >
          <motion.div
            className="relative w-full max-w-[820px]"
            initial={reduce ? false : { opacity: 0, x: 72, y: 20, scale: 0.92 }}
            animate={{ opacity: 1, x: 0, y: 0, scale: 1 }}
            transition={reduce ? { duration: 0 } : { duration: 1.5, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
          >
            <motion.div aria-hidden className="pointer-events-none absolute inset-[12%] rounded-full bg-cyan/20 blur-3xl" style={{ opacity: backgroundOpacity }} />
            <HeroVisual laptopFade={laptopFade} markReveal={markReveal} markRotation={markRotation} wideScreen={wideScreen} />
            <motion.div className="pointer-events-none absolute left-0 top-[15%] hidden items-center gap-3 rounded-2xl border border-white/70 bg-white/90 px-4 py-3 shadow-xl shadow-navy/10 backdrop-blur-md sm:flex" style={{ opacity: badgeOpacity }}>
              <span className="flex size-10 items-center justify-center rounded-xl bg-blue/5 text-blue"><Code2 aria-hidden className="size-5" /></span>
              <span><span className="block text-sm font-semibold text-navy">Modern web stack</span><span className="block text-xs text-charcoal/60">Next.js · React · TypeScript</span></span>
            </motion.div>
          </motion.div>
        </motion.div>
        <motion.div
          aria-hidden
          className="pointer-events-none absolute bottom-7 left-1/2 z-30 hidden -translate-x-1/2 items-center gap-3 text-xs font-medium uppercase tracking-[0.2em] text-blue/70 lg:flex"
          style={{ opacity: promptOpacity }}
        >
          <span className="flex size-8 items-center justify-center rounded-full border border-blue/20 text-blue"><ArrowDown aria-hidden className="size-4" /></span>
          Scroll to explore
        </motion.div>
      </div>
    </section>
  );
}
