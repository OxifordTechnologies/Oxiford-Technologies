"use client";
import { useEffect, useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ChevronLeft, ChevronRight, Maximize2, X, ZoomIn } from "lucide-react";
import type { Project } from "@/data/projects";
import { cn } from "@/lib/utils/cn";

export function ProjectGallery({
  project,
  images,
}: {
  project: Project;
  images: string[];
}) {
  const reduceMotion = useReducedMotion();
  const [activeIndex, setActiveIndex] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);

  const safeIndex = images.length > 0 ? Math.min(activeIndex, images.length - 1) : 0;
  const activeImage = images[safeIndex];
  const hasMultiple = images.length > 1;

  const goPrev = () => {
    if (!hasMultiple) return;
    setActiveIndex((prev) => (prev - 1 + images.length) % images.length);
  };

  const goNext = () => {
    if (!hasMultiple) return;
    setActiveIndex((prev) => (prev + 1) % images.length);
  };

  useEffect(() => {
    if (!lightboxOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLightboxOpen(false);
      else if (e.key === "ArrowLeft" && hasMultiple) {
        setActiveIndex((prev) => (prev - 1 + images.length) % images.length);
      } else if (e.key === "ArrowRight" && hasMultiple) {
        setActiveIndex((prev) => (prev + 1) % images.length);
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [lightboxOpen, hasMultiple, images.length]);

  if (images.length === 0) {
    return (
      <div className="overflow-hidden rounded-3xl border border-mist bg-navy shadow-lg">
        <div role="img" aria-label={`${project.name} project preview`} className="relative aspect-[2.32/1] w-full overflow-hidden bg-navy">
          <div className="absolute inset-4 flex gap-3">
            <div className="hidden w-1/5 flex-col gap-2 sm:flex">
              <span className="h-3 w-3/4 bg-cyan" />
              <span className="h-2 bg-blue/70" />
              <span className="h-2 bg-blue/70" />
              <span className="h-2 bg-blue/70" />
            </div>
            <div className="flex flex-1 flex-col gap-3">
              <div className="flex gap-2">
                <span className="h-10 flex-1 bg-blue/40" />
                <span className="h-10 flex-1 bg-blue/40" />
                <span className="h-10 flex-1 bg-cyan/50" />
              </div>
              <div className="flex-1 bg-midnight/60 p-3">
                <span className="block text-xl font-semibold text-white/90">{project.name}</span>
                <span className="mt-2 block h-2 w-2/3 bg-blue/60" />
                <span className="mt-2 block h-2 w-1/2 bg-blue/40" />
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Main Interactive Showcase Frame */}
      <div className="overflow-hidden rounded-3xl border border-mist bg-white shadow-[0_20px_50px_rgba(11,31,74,0.12)]">
        {/* Browser Chrome Header */}
        <div className="flex items-center justify-between gap-3 border-b border-mist bg-paper/90 px-4 py-2.5">
          <div className="flex items-center gap-3 min-w-0">
            <div className="flex shrink-0 items-center gap-1.5" aria-hidden="true">
              <span className="size-2.5 rounded-full bg-rose-400/80" />
              <span className="size-2.5 rounded-full bg-amber-400/80" />
              <span className="size-2.5 rounded-full bg-emerald-400/80" />
            </div>
            <div className="truncate rounded-full border border-mist bg-white px-3 py-0.5 text-xs font-medium text-charcoal/70">
              {project.name} · {project.category}
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            {hasMultiple && (
              <span className="rounded-full bg-navy/5 px-2.5 py-0.5 text-[11px] font-semibold text-navy/80">
                {safeIndex + 1} / {images.length}
              </span>
            )}
            <button
              type="button"
              onClick={() => setLightboxOpen(true)}
              aria-label="Open full-screen image preview"
              className="inline-flex items-center gap-1.5 rounded-full border border-navy/15 bg-white px-2.5 py-1 text-[11px] font-semibold text-navy transition hover:border-blue hover:text-blue focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue"
            >
              <Maximize2 className="size-3" aria-hidden="true" />
              <span className="hidden sm:inline">Expand</span>
            </button>
          </div>
        </div>

        {/* Active Image Stage */}
        <div className="group relative overflow-hidden bg-midnight">
          <button
            type="button"
            onClick={() => setLightboxOpen(true)}
            aria-label={`View ${project.name} screenshot ${safeIndex + 1} full screen`}
            className="relative block w-full cursor-zoom-in text-left focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-cyan"
          >
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={activeImage}
                initial={reduceMotion ? { opacity: 1 } : { opacity: 0, scale: 1.015 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={reduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.99 }}
                transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
              >
                <Image
                  src={activeImage!}
                  alt={`${project.name} screenshot ${safeIndex + 1}`}
                  width={1920}
                  height={960}
                  preload
                  sizes="(min-width: 1024px) 60vw, 100vw"
                  className="block h-auto w-full"
                />
              </motion.div>
            </AnimatePresence>

            {/* Hover Zoom Hint */}
            <div className="pointer-events-none absolute inset-0 flex items-end justify-end bg-gradient-to-t from-midnight/30 via-transparent to-transparent p-3.5 opacity-0 transition-opacity duration-200 group-hover:opacity-100">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-midnight/75 px-3 py-1.5 text-xs font-semibold text-white backdrop-blur-md">
                <ZoomIn className="size-3.5 text-cyan" aria-hidden="true" />
                Click to bring forward
              </span>
            </div>
          </button>

          {/* On-stage Prev / Next Arrows */}
          {hasMultiple && (
            <>
              <button
                type="button"
                onClick={goPrev}
                aria-label="Previous screenshot"
                className="absolute left-3 top-1/2 flex size-9 -translate-y-1/2 items-center justify-center rounded-full border border-white/20 bg-midnight/70 text-white opacity-90 backdrop-blur-md transition hover:border-cyan hover:bg-midnight hover:opacity-100 sm:opacity-0 sm:group-hover:opacity-100"
              >
                <ChevronLeft className="size-5" />
              </button>
              <button
                type="button"
                onClick={goNext}
                aria-label="Next screenshot"
                className="absolute right-3 top-1/2 flex size-9 -translate-y-1/2 items-center justify-center rounded-full border border-white/20 bg-midnight/70 text-white opacity-90 backdrop-blur-md transition hover:border-cyan hover:bg-midnight hover:opacity-100 sm:opacity-0 sm:group-hover:opacity-100"
              >
                <ChevronRight className="size-5" />
              </button>
            </>
          )}
        </div>
      </div>

      {/* Bottom Thumbnail Strip */}
      {hasMultiple && (
        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs text-charcoal/60">
            <span>Project gallery — click any screenshot to view it up front</span>
            <span className="font-medium text-navy/75">{images.length} views</span>
          </div>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            {images.map((src, idx) => {
              const isActive = idx === safeIndex;
              return (
                <div
                  key={`${src}-${idx}`}
                  className={cn(
                    "group/thumb relative overflow-hidden rounded-2xl border-2 bg-midnight transition duration-200",
                    isActive
                      ? "border-cyan shadow-[0_10px_28px_rgba(0,168,240,0.25)]"
                      : "border-mist opacity-80 hover:border-blue/40 hover:opacity-100",
                  )}
                >
                  <button
                    type="button"
                    onClick={() => setActiveIndex(idx)}
                    aria-label={`Show screenshot ${idx + 1} in main view`}
                    aria-pressed={isActive}
                    className="block w-full cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-cyan"
                  >
                    <Image
                      src={src}
                      alt={`${project.name} thumbnail ${idx + 1}`}
                      width={640}
                      height={320}
                      sizes="(min-width: 1024px) 20vw, (min-width: 640px) 33vw, 50vw"
                      className="aspect-[2/1] w-full bg-midnight object-contain object-center transition-transform duration-300 group-hover/thumb:scale-[1.03]"
                    />
                  </button>
                  <span
                    className={cn(
                      "pointer-events-none absolute left-2 top-2 rounded-full px-2 py-0.5 text-[10px] font-semibold backdrop-blur-md",
                      isActive ? "bg-cyan text-midnight" : "bg-midnight/70 text-white/90",
                    )}
                  >
                    {idx + 1}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setActiveIndex(idx);
                      setLightboxOpen(true);
                    }}
                    aria-label={`Open screenshot ${idx + 1} full screen`}
                    title="Open full screen"
                    className="absolute bottom-2 right-2 flex size-7 items-center justify-center rounded-full border border-white/20 bg-midnight/75 text-white opacity-0 backdrop-blur-md transition hover:border-cyan hover:text-cyan group-hover/thumb:opacity-100 focus-visible:opacity-100"
                  >
                    <Maximize2 className="size-3.5" />
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Full-Screen Lightbox */}
      <AnimatePresence>
        {lightboxOpen && activeImage && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={`${project.name} screenshot ${safeIndex + 1} full-screen preview`}
            initial={reduceMotion ? { opacity: 1 } : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-50 flex flex-col bg-midnight/92 p-4 backdrop-blur-md sm:p-6"
            onClick={() => setLightboxOpen(false)}
          >
            {/* Lightbox Top Bar */}
            <div
              className="mx-auto flex w-full max-w-6xl items-center justify-between gap-4 pb-3 text-white"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="min-w-0">
                <p className="truncate font-display text-sm font-semibold sm:text-base">{project.name}</p>
                <p className="text-xs text-softwhite/70">
                  Screenshot {safeIndex + 1} of {images.length} · Use arrow keys or click outside to close
                </p>
              </div>
              <button
                type="button"
                onClick={() => setLightboxOpen(false)}
                aria-label="Close full-screen preview"
                className="flex size-10 shrink-0 items-center justify-center rounded-full border border-white/20 bg-white/10 text-white transition hover:border-cyan hover:bg-cyan hover:text-midnight"
              >
                <X className="size-5" />
              </button>
            </div>

            {/* Lightbox Image Stage */}
            <div
              className="relative mx-auto flex w-full max-w-6xl flex-1 items-center justify-center overflow-hidden"
              onClick={(e) => e.stopPropagation()}
            >
              {hasMultiple && (
                <button
                  type="button"
                  onClick={goPrev}
                  aria-label="Previous screenshot"
                  className="absolute left-2 z-10 flex size-11 items-center justify-center rounded-full border border-white/20 bg-midnight/75 text-white backdrop-blur-md transition hover:border-cyan hover:text-cyan sm:left-4"
                >
                  <ChevronLeft className="size-6" />
                </button>
              )}

              <motion.div
                key={activeImage}
                initial={reduceMotion ? { opacity: 1 } : { opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                className="flex max-h-full w-full items-center justify-center"
              >
                <Image
                  src={activeImage}
                  alt={`${project.name} screenshot ${safeIndex + 1}`}
                  width={1920}
                  height={1080}
                  sizes="100vw"
                  className="max-h-[74vh] w-auto max-w-full rounded-2xl border border-white/15 object-contain shadow-2xl"
                />
              </motion.div>

              {hasMultiple && (
                <button
                  type="button"
                  onClick={goNext}
                  aria-label="Next screenshot"
                  className="absolute right-2 z-10 flex size-11 items-center justify-center rounded-full border border-white/20 bg-midnight/75 text-white backdrop-blur-md transition hover:border-cyan hover:text-cyan sm:right-4"
                >
                  <ChevronRight className="size-6" />
                </button>
              )}
            </div>

            {/* Lightbox Bottom Thumbnails */}
            {hasMultiple && (
              <div
                className="mx-auto mt-4 flex max-w-4xl items-center justify-center gap-2.5 overflow-x-auto pb-1"
                onClick={(e) => e.stopPropagation()}
              >
                {images.map((src, idx) => (
                  <button
                    key={`lb-${src}-${idx}`}
                    type="button"
                    onClick={() => setActiveIndex(idx)}
                    aria-label={`Jump to screenshot ${idx + 1}`}
                    className={cn(
                      "shrink-0 overflow-hidden rounded-xl border-2 transition",
                      idx === safeIndex
                        ? "border-cyan shadow-[0_0_20px_rgba(0,168,240,0.4)]"
                        : "border-white/15 opacity-60 hover:opacity-100",
                    )}
                  >
                    <Image
                      src={src}
                      alt={`${project.name} preview ${idx + 1}`}
                      width={160}
                      height={80}
                      className="h-12 w-24 bg-midnight object-contain object-center sm:h-14 sm:w-28"
                    />
                  </button>
                ))}
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
