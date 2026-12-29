"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "motion/react";
import { useLenis } from "lenis/react";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { ArrowLeft, ArrowRight, Maximize2, Minus, Plus, Rotate3d, RotateCcw, X } from "lucide-react";
import Media from "@/components/kit/Media";
import ArtworkCanvasBack3D from "@/components/gallery/ArtworkCanvasBack3D";
import type { ArtworkCrop, RebelionArtworkWorld } from "@/data/rebelionArtworks";

const cn = (...inputs: ClassValue[]) => twMerge(clsx(inputs));

function parseDepthCm(dimensions?: string): number | undefined {
  if (!dimensions) return undefined;
  const match = dimensions.match(/×[^×]+×\s*([\d.,]+)\s*cm/i);
  if (!match) return undefined;
  const cm = parseFloat(match[1].replace(",", "."));
  return Number.isFinite(cm) && cm > 0 ? cm : undefined;
}

function isStretchedCanvas(work?: WorldWork | null): boolean {
  if (!work) return false;
  const details = [work.technique, work.howMade, work.description, work.imageAlt]
    .filter(Boolean)
    .join(" ");
  if (!details) return false;
  const isFramed = /incorniciat|cornice|passe-partout/i.test(details);
  const isAssembled = /assemblag|assemblat|telaio serigrafico|racla serigrafica|elementi metallici|in rilievo/i.test(
    details,
  );
  return !isFramed && !isAssembled;
}

export type WorldWork = {
  id?: string;
  title: string;
  category: string;
  year?: string;
  dimensions?: string;
  technique?: string;
  howMade?: string;
  meaning?: string;
  shortSummary?: string;
  description?: string;
  quote?: string;
  note?: string;
  materialsNote?: string;
  imageSrc: string;
  imageAlt?: string;
  contain?: boolean;
  aspectRatio?: number;
  crop?: ArtworkCrop;
  clipPolygon?: [number, number][];
  accentHex?: string;
  world?: RebelionArtworkWorld;
};

type ArtworkWorldPortalProps = {
  items: WorldWork[];
  selectedIndex: number | null;
  onSelectIndex: (index: number) => void;
  onClose: () => void;
  reducedMotion: boolean;
};

const MIN_ZOOM = 1;
const MAX_ZOOM = 4;
const ZOOM_STEP = 0.5;

function FlatArtworkFrame({
  item,
  eager = true,
  className,
  disableShadow = false,
}: {
  item: WorldWork;
  eager?: boolean;
  className?: string;
  disableShadow?: boolean;
}) {
  const crop = item.crop;
  const visibleW = crop ? Math.max(0.05, 1 - crop.left - crop.right) : 1;
  const visibleH = crop ? Math.max(0.05, 1 - crop.top - crop.bottom) : 1;
  const clipPath =
    item.clipPolygon && item.clipPolygon.length >= 3
      ? `polygon(${item.clipPolygon
          .map(([x, y]) => `${(x * 100).toFixed(2)}% ${(y * 100).toFixed(2)}%`)
          .join(", ")})`
      : undefined;

  return (
    <div
      className={cn("relative overflow-hidden", className)}
      style={{
        clipPath,
        filter: disableShadow ? undefined : "drop-shadow(0 28px 54px rgba(10, 9, 8, 0.34))",
      }}
    >
      <Media
        src={item.imageSrc}
        alt={item.imageAlt ?? item.title}
        loading={eager ? "eager" : "lazy"}
        decoding="async"
        draggable={false}
        className="pointer-events-none max-w-none select-none object-fill"
        style={
          crop
            ? {
                position: "absolute",
                width: `${(100 / visibleW).toFixed(4)}%`,
                height: `${(100 / visibleH).toFixed(4)}%`,
                left: `-${((crop.left / visibleW) * 100).toFixed(4)}%`,
                top: `-${((crop.top / visibleH) * 100).toFixed(4)}%`,
              }
            : {
                position: "absolute",
                inset: 0,
                width: "100%",
                height: "100%",
                objectFit: item.contain === false ? "cover" : "contain",
              }
        }
      />
    </div>
  );
}

function FullscreenArtworkViewer({
  item,
  onClose,
  reducedMotion,
}: {
  item: WorldWork;
  onClose: () => void;
  reducedMotion: boolean;
}) {
  const [scale, setScale] = useState(1);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const viewerRef = useRef<HTMLDivElement>(null);
  const dragRef = useRef<{
    pointerId: number;
    startX: number;
    startY: number;
    originX: number;
    originY: number;
  } | null>(null);

  const ratio = item.aspectRatio ?? 0.76;

  const resetView = useCallback(() => {
    setScale(1);
    setOffset({ x: 0, y: 0 });
  }, []);

  const updateScale = useCallback((nextRaw: number) => {
    const next = Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, Math.round(nextRaw * 100) / 100));
    setScale(next);
    if (next <= MIN_ZOOM) {
      setOffset({ x: 0, y: 0 });
    }
  }, []);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.stopPropagation();
        onClose();
      } else if (event.key === "+" || event.key === "=") {
        event.preventDefault();
        event.stopPropagation();
        setScale((prev) => Math.min(MAX_ZOOM, Math.round((prev + ZOOM_STEP) * 100) / 100));
      } else if (event.key === "-") {
        event.preventDefault();
        event.stopPropagation();
        setScale((prev) => {
          const next = Math.max(MIN_ZOOM, Math.round((prev - ZOOM_STEP) * 100) / 100);
          if (next <= MIN_ZOOM) setOffset({ x: 0, y: 0 });
          return next;
        });
      } else if (event.key === "0") {
        event.preventDefault();
        event.stopPropagation();
        resetView();
      }
    };
    window.addEventListener("keydown", onKeyDown, true);
    return () => window.removeEventListener("keydown", onKeyDown, true);
  }, [onClose, resetView]);

  useEffect(() => {
    const node = viewerRef.current;
    if (!node) return;
    const onWheel = (event: WheelEvent) => {
      event.preventDefault();
      event.stopPropagation();
      const delta = event.deltaY < 0 ? 0.35 : -0.35;
      setScale((prev) => {
        const next = Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, Math.round((prev + delta) * 100) / 100));
        if (next <= MIN_ZOOM) {
          setOffset({ x: 0, y: 0 });
        }
        return next;
      });
    };
    node.addEventListener("wheel", onWheel, { passive: false });
    return () => node.removeEventListener("wheel", onWheel);
  }, []);

  const handlePointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    if (scale <= MIN_ZOOM) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    setIsDragging(true);
    dragRef.current = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      originX: offset.x,
      originY: offset.y,
    };
  };

  const handlePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== event.pointerId) return;
    setOffset({
      x: drag.originX + (event.clientX - drag.startX),
      y: drag.originY + (event.clientY - drag.startY),
    });
  };

  const handlePointerUp = (event: React.PointerEvent<HTMLDivElement>) => {
    if (dragRef.current && dragRef.current.pointerId === event.pointerId) {
      dragRef.current = null;
      setIsDragging(false);
    }
  };

  const handleDoubleClick = () => {
    if (scale > MIN_ZOOM) {
      resetView();
    } else {
      updateScale(2);
    }
  };

  return (
    <motion.div
      ref={viewerRef}
      role="dialog"
      aria-modal="true"
      aria-label={`Vista a schermo intero di ${item.category} — ${item.title}`}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: reducedMotion ? 0 : 0.25, ease: [0.19, 1, 0.22, 1] }}
      className="pointer-events-auto fixed inset-0 z-[115] flex flex-col bg-[#0b0a0c]/96 text-[#f4f1eb] backdrop-blur-md"
    >
      {/* Minimal top viewer toolbar */}
      <div className="flex shrink-0 items-center justify-between gap-4 border-b border-white/10 px-[var(--gutter)] py-3.5">
        <div className="flex min-w-0 items-center gap-3 font-mono text-[0.6875rem] font-light uppercase tracking-[var(--label-tracking)]">
          <span className="truncate text-[#f4f1eb]">{item.category}</span>
          <span className="hidden text-white/40 sm:inline">—</span>
          <span className="hidden truncate font-sans text-[0.8125rem] font-light normal-case tracking-[0.02em] text-white/75 sm:inline">
            {item.title}
          </span>
        </div>

        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
          <button
            type="button"
            onClick={() => updateScale(scale - ZOOM_STEP)}
            disabled={scale <= MIN_ZOOM}
            aria-label="Riduci zoom"
            className="flex size-9 cursor-pointer items-center justify-center rounded-full border border-white/18 text-[#f4f1eb] transition-colors duration-200 hover:border-white/45 disabled:cursor-not-allowed disabled:opacity-30"
          >
            <Minus className="size-3.5" strokeWidth={1.3} />
          </button>
          <span className="min-w-[3.25rem] text-center font-mono text-[0.6875rem] font-light tracking-[0.08em] text-white/80">
            {Math.round(scale * 100)}%
          </span>
          <button
            type="button"
            onClick={() => updateScale(scale + ZOOM_STEP)}
            disabled={scale >= MAX_ZOOM}
            aria-label="Aumenta zoom"
            className="flex size-9 cursor-pointer items-center justify-center rounded-full border border-white/18 text-[#f4f1eb] transition-colors duration-200 hover:border-white/45 disabled:cursor-not-allowed disabled:opacity-30"
          >
            <Plus className="size-3.5" strokeWidth={1.3} />
          </button>
          <button
            type="button"
            onClick={resetView}
            disabled={scale === MIN_ZOOM && offset.x === 0 && offset.y === 0}
            aria-label="Reimposta zoom"
            className="ml-0.5 flex size-9 cursor-pointer items-center justify-center rounded-full border border-white/18 text-[#f4f1eb] transition-colors duration-200 hover:border-white/45 disabled:cursor-not-allowed disabled:opacity-30"
          >
            <RotateCcw className="size-3.5" strokeWidth={1.3} />
          </button>
          <button
            type="button"
            onClick={onClose}
            aria-label="Chiudi vista a schermo intero"
            className="ml-2 flex h-9 cursor-pointer items-center gap-2 rounded-full border border-white/30 bg-white/10 px-3.5 font-mono text-[0.6875rem] font-light uppercase tracking-[var(--label-tracking)] text-[#f4f1eb] transition-colors duration-200 hover:bg-white hover:text-[#0b0a0c]"
          >
            <X className="size-3.5" strokeWidth={1.4} />
            <span className="hidden sm:inline">Chiudi</span>
          </button>
        </div>
      </div>

      {/* Interactive zoomable original artwork stage */}
      <div
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onDoubleClick={handleDoubleClick}
        className={cn(
          "relative flex min-h-0 flex-1 items-center justify-center overflow-hidden p-4 sm:p-8 select-none touch-none",
          scale > MIN_ZOOM ? (isDragging ? "cursor-grabbing" : "cursor-grab") : "cursor-zoom-in",
        )}
      >
        <div
          className="relative flex h-full w-full items-center justify-center [container-type:size]"
          style={{
            transform: `translate3d(${offset.x}px, ${offset.y}px, 0) scale(${scale})`,
            transition: isDragging || reducedMotion ? "none" : "transform 0.32s cubic-bezier(0.19, 1, 0.22, 1)",
            transformOrigin: "center center",
          }}
        >
          <div
            style={{
              width: `min(100cqw, ${(ratio * 100).toFixed(4)}cqh)`,
              height: `min(100cqh, ${(100 / ratio).toFixed(4)}cqw)`,
            }}
          >
            <FlatArtworkFrame item={item} eager disableShadow className="h-full w-full" />
          </div>
        </div>
      </div>

      {/* Discreet footer hint */}
      <div className="shrink-0 border-t border-white/10 px-[var(--gutter)] py-2.5 text-center font-mono text-[length:var(--text-label)] font-light uppercase tracking-[var(--label-tracking)] text-white/70">
        {scale > MIN_ZOOM
          ? "Trascina per esplorare i dettagli · Doppio clic per reimpostare"
          : "Doppio clic o usa + / rotellina per ingrandire i dettagli originali"}
      </div>
    </motion.div>
  );
}

const GRAIN_SVG = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='260' height='260'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.018 0.024' numOctaves='4' seed='9' stitchTiles='stitch'/%3E%3CfeColorMatrix type='saturate' values='0'/%3E%3CfeComponentTransfer%3E%3CfeFuncA type='linear' slope='0.095'/%3E%3C/feComponentTransfer%3E%3C/filter%3E%3Crect width='260' height='260' filter='url(%23n)'/%3E%3C/svg%3E")`;

const EASE_OUT_EXPO: [number, number, number, number] = [0.19, 1, 0.22, 1];
const EASE_OUT_QUART: [number, number, number, number] = [0.165, 0.84, 0.44, 1];
const EXPAND_THRESHOLD = 420;

function ExpandableNarrativeText({
  text,
  textColor,
  mutedColor,
  ruleColor,
}: {
  text: string;
  textColor: string;
  mutedColor: string;
  ruleColor: string;
}) {
  const [expanded, setExpanded] = useState(false);
  const paragraphs = text
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter(Boolean);

  const isLong = text.length > EXPAND_THRESHOLD || paragraphs.length > 2;
  const visibleParagraphs = isLong && !expanded ? paragraphs.slice(0, 1) : paragraphs;

  useEffect(() => {
    setExpanded(false);
  }, [text]);

  return (
    <div className="flex flex-col gap-3.5">
      {visibleParagraphs.map((paragraph, idx) => (
        <p
          key={`p-${idx}`}
          className="max-w-[38rem] text-[0.9375rem] font-light leading-[1.78] lg:text-[1rem]"
          style={{ color: textColor }}
        >
          {paragraph}
        </p>
      ))}
      {isLong && (
        <button
          type="button"
          onClick={() => setExpanded((prev) => !prev)}
          aria-expanded={expanded}
          className="mt-0.5 inline-flex w-fit cursor-pointer items-center gap-2 border-b pb-0.5 font-mono text-[0.6875rem] font-light uppercase tracking-[0.16em] transition-opacity duration-300 hover:opacity-100"
          style={{ color: mutedColor, borderColor: ruleColor }}
        >
          <span>{expanded ? "Mostra meno" : "Leggi tutto"}</span>
        </button>
      )}
    </div>
  );
}

function ChapterAnimatedTitle({
  title,
  shouldAnimate,
  delayBase,
}: {
  title: string;
  shouldAnimate: boolean;
  delayBase: number;
}) {
  const words = title.trim().split(/\s+/).filter(Boolean);
  if (!shouldAnimate || words.length === 0) {
    return (
      <h2 className="text-balance text-[length:clamp(1.75rem,2.5vw,2.5rem)] font-extralight leading-[1.12] tracking-[0.03em]">
        {title}
      </h2>
    );
  }
  return (
    <h2
      aria-label={title}
      className="text-balance text-[length:clamp(1.75rem,2.5vw,2.5rem)] font-extralight leading-[1.12] tracking-[0.03em]"
    >
      {words.map((word, idx) => (
        <span
          key={`${word}-${idx}`}
          aria-hidden="true"
          className="mr-[0.24em] inline-block overflow-hidden pb-[0.1em] align-top last:mr-0"
        >
          <motion.span
            className="inline-block"
            initial={{ y: "110%", opacity: 0.25 }}
            animate={{ y: "0%", opacity: 1 }}
            transition={{
              duration: 0.82,
              ease: EASE_OUT_EXPO,
              delay: delayBase + Math.min(idx, 8) * 0.045,
            }}
          >
            {word}
          </motion.span>
        </span>
      ))}
    </h2>
  );
}

export default function ArtworkWorldPortal({
  items,
  selectedIndex,
  onSelectIndex,
  onClose,
  reducedMotion,
}: ArtworkWorldPortalProps) {
  const [fullscreenOpen, setFullscreenOpen] = useState(false);
  const [showBack, setShowBack] = useState(false);
  const [backMounted, setBackMounted] = useState(false);
  const [isMobile, setIsMobile] = useState(
    typeof window !== "undefined" ? window.innerWidth < 880 : false,
  );
  const [entryCycle, setEntryCycle] = useState(0);
  const wasOpenRef = useRef(false);
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const lenis = useLenis();
  const count = items.length;
  const selectedWork = selectedIndex !== null ? items[selectedIndex] : null;
  const prevIndex = selectedIndex !== null ? (selectedIndex - 1 + count) % count : 0;
  const nextIndex = selectedIndex !== null ? (selectedIndex + 1) % count : 0;
  const prevWork = count > 0 ? items[prevIndex] : null;
  const nextWork = count > 0 ? items[nextIndex] : null;

  useEffect(() => {
    const onResize = () => setIsMobile(window.innerWidth < 880);
    onResize();
    window.addEventListener("resize", onResize, { passive: true });
    return () => window.removeEventListener("resize", onResize);
  }, []);

  useEffect(() => {
    const isNowOpen = selectedIndex !== null;
    if (isNowOpen && !wasOpenRef.current) {
      setEntryCycle((prev) => prev + 1);
    }
    wasOpenRef.current = isNowOpen;
  }, [selectedIndex]);

  useEffect(() => {
    setFullscreenOpen(false);
    setShowBack(false);
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollTop = 0;
    }
  }, [selectedIndex]);

  const canFlipCanvasBack = isStretchedCanvas(selectedWork);

  // Lazy-mount the 3D canvas back only once requested on an eligible stretched canvas
  useEffect(() => {
    if (showBack && canFlipCanvasBack) {
      setBackMounted(true);
    }
  }, [showBack, canFlipCanvasBack]);

  useEffect(() => {
    if (selectedIndex === null) {
      const t = window.setTimeout(() => setBackMounted(false), 600);
      return () => window.clearTimeout(t);
    }
  }, [selectedIndex]);

  useEffect(() => {
    if (selectedIndex === null) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    lenis?.stop();

    const onKeyDown = (event: KeyboardEvent) => {
      if (fullscreenOpen) return;
      if (event.key === "Escape") {
        onClose();
      } else if (event.key === "ArrowRight") {
        onSelectIndex((selectedIndex + 1) % count);
      } else if (event.key === "ArrowLeft") {
        onSelectIndex((selectedIndex - 1 + count) % count);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      lenis?.start();
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [selectedIndex, count, onClose, onSelectIndex, lenis, fullscreenOpen]);

  const world = selectedWork?.world;
  const isDark = world?.textMode === "light";
  const accentColor = world?.accentHex ?? selectedWork?.accentHex ?? "#171614";
  const bgHex = world?.bgHex ?? (isDark ? "#18161a" : "#ece8e1");
  const bgSecondaryHex = world?.bgSecondaryHex ?? (isDark ? "#26212a" : "#ded7cc");
  const highlightHex = world?.highlightHex ?? accentColor;
  const glowHex = world?.glowHex ?? accentColor;
  const ambientOpacity = world?.ambientImageOpacity ?? (isDark ? 0.34 : 0.24);
  const hasGlowNote = Boolean(selectedWork?.note?.toLowerCase().includes("luminos"));

  const textPrimary = isDark ? "#f4f1eb" : "#171614";
  const textSecondary = isDark ? "rgba(244, 241, 235, 0.88)" : "rgba(23, 22, 20, 0.86)";
  const textMuted = isDark ? "rgba(244, 241, 235, 0.72)" : "rgba(23, 22, 20, 0.68)";
  const ruleColor = isDark ? "rgba(244, 241, 235, 0.14)" : "rgba(23, 22, 20, 0.12)";
  const topBarBg = isDark ? "rgba(14, 13, 16, 0.68)" : "rgba(244, 240, 234, 0.72)";
  const readingScrim = isDark
    ? "linear-gradient(90deg, rgba(12, 11, 14, 0) 0%, rgba(12, 11, 14, 0.28) 100%)"
    : "linear-gradient(90deg, rgba(246, 243, 238, 0) 0%, rgba(246, 243, 238, 0.26) 100%)";

  const selectedMeta = selectedWork
    ? [selectedWork.category, selectedWork.year].filter(Boolean).join("  ·  ")
    : "";

  const shouldUseSimpleMotion = reducedMotion || isMobile;
  const openDuration = reducedMotion ? 0 : isMobile ? 0.56 : 1.02;
  const closeDuration = reducedMotion ? 0 : isMobile ? 0.34 : 0.52;
  const selectedAspectRatio = selectedWork?.aspectRatio ?? 0.76;
  const selectedDepthCm = parseDepthCm(selectedWork?.dimensions);
  const isShowingBack = canFlipCanvasBack && showBack;

  const portalContent = (
    <AnimatePresence>
      {selectedWork && selectedIndex !== null && (
        <motion.div
          key="rebelion-artwork-world-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{
            duration: reducedMotion ? 0 : isMobile ? 0.38 : 0.62,
            ease: EASE_OUT_QUART,
          }}
          className="pointer-events-auto fixed inset-0 z-[94] bg-[#0a090b]/45 backdrop-blur-md"
        >
          <motion.div
            key="rebelion-artwork-world"
            ref={scrollContainerRef}
            role="dialog"
            aria-modal="true"
            aria-label={`${selectedWork.category} — ${selectedWork.title}`}
            data-lenis-prevent
            initial={
              reducedMotion
                ? { opacity: 0 }
                : isMobile
                  ? { opacity: 0, scale: 0.96, y: 14 }
                  : {
                      opacity: 0,
                      scale: 0.9,
                      y: 28,
                      clipPath: "inset(6% 7% 6% 7% round 12px)",
                    }
            }
            animate={
              reducedMotion
                ? { opacity: 1 }
                : isMobile
                  ? { opacity: 1, scale: 1, y: 0 }
                  : {
                      opacity: 1,
                      scale: 1,
                      y: 0,
                      clipPath: "inset(0% 0% 0% 0% round 0px)",
                    }
            }
            exit={
              reducedMotion
                ? { opacity: 0 }
                : isMobile
                  ? { opacity: 0, scale: 0.97, y: 10, transition: { duration: closeDuration, ease: EASE_OUT_QUART } }
                  : {
                      opacity: 0,
                      scale: 0.94,
                      y: 16,
                      clipPath: "inset(5% 6% 5% 6% round 10px)",
                      transition: { duration: closeDuration, ease: EASE_OUT_EXPO },
                    }
            }
            transition={{ duration: openDuration, ease: EASE_OUT_EXPO }}
            className="pointer-events-auto fixed inset-0 z-[95] overflow-y-auto overscroll-contain transition-colors duration-700"
            style={{
              backgroundColor: bgHex,
              color: textPrimary,
              transformOrigin: "center center",
              willChange: "transform, opacity, clip-path",
            }}
          >
          {/* Full-viewport living atmosphere derived from the painting itself */}
          <div aria-hidden="true" className="pointer-events-none fixed inset-0 overflow-hidden">
            {/* Layer 1: Enlarged blurred painting photo echoing its exact pigments & brushwork */}
            <AnimatePresence mode="sync">
              <motion.div
                key={`world-bg-${selectedWork.id ?? selectedIndex}`}
                initial={{ opacity: 0, scale: 1.18 }}
                animate={
                  reducedMotion
                    ? { opacity: ambientOpacity, scale: 1.15 }
                    : {
                        opacity: ambientOpacity,
                        scale: [1.18, 1.28, 1.22],
                        x: ["0%", "2.5%", "-2%"],
                        y: ["0%", "-2%", "2%"],
                      }
                }
                exit={{ opacity: 0 }}
                transition={{
                  opacity: { duration: reducedMotion ? 0 : 0.85, ease: "easeOut" },
                  scale: reducedMotion
                    ? { duration: 0 }
                    : { duration: 22, repeat: Infinity, repeatType: "reverse", ease: "easeInOut" },
                  x: reducedMotion
                    ? { duration: 0 }
                    : { duration: 26, repeat: Infinity, repeatType: "reverse", ease: "easeInOut" },
                  y: reducedMotion
                    ? { duration: 0 }
                    : { duration: 20, repeat: Infinity, repeatType: "reverse", ease: "easeInOut" },
                }}
                className="absolute -inset-[10%]"
              >
                <img
                  src={selectedWork.imageSrc}
                  alt=""
                  className="h-full w-full object-cover"
                  style={{
                    filter: isDark
                      ? "blur(46px) saturate(1.32) brightness(0.60)"
                      : "blur(52px) saturate(1.18) brightness(1.06)",
                  }}
                />
              </motion.div>
            </AnimatePresence>

            {/* Layer 2: Multi-pigment gradient wash (or split dual-world for 04) */}
            <div
              className="absolute inset-0 transition-all duration-700"
              style={{
                background: world?.splitGradient
                  ? world.splitGradient
                  : `radial-gradient(ellipse 76% 68% at 24% 46%, color-mix(in srgb, ${glowHex} ${isDark ? "30%" : "24%"}, transparent) 0%, transparent 70%), radial-gradient(ellipse 68% 60% at 86% 78%, color-mix(in srgb, ${highlightHex} ${isDark ? "22%" : "20%"}, transparent) 0%, transparent 72%), linear-gradient(155deg, color-mix(in srgb, ${bgHex} 72%, transparent) 0%, color-mix(in srgb, ${bgSecondaryHex} 80%, transparent) 100%)`,
              }}
            />

            {/* Soft lateral scrim so box-free narrative stays crisp and effortless to read */}
            <div className="absolute inset-0" style={{ background: readingScrim }} />

            {/* Layer 3: Subtle painted-wall / canvas grain texture */}
            <div
              className="absolute inset-0"
              style={{
                backgroundImage: GRAIN_SVG,
                backgroundSize: "340px 340px",
                opacity: isDark ? 0.55 : 0.72,
                mixBlendMode: isDark ? "overlay" : "multiply",
              }}
            />

            {/* Layer 4: Vignette framing the inner world */}
            <div
              className="absolute inset-0"
              style={{
                background: isDark
                  ? "radial-gradient(ellipse 92% 88% at 50% 48%, transparent 42%, rgba(6, 5, 8, 0.58) 100%)"
                  : "radial-gradient(ellipse 92% 88% at 50% 48%, transparent 48%, rgba(28, 25, 22, 0.14) 100%)",
              }}
            />

            {/* Layer 5: Subtle archival numeral deep in the space */}
            <div
              className="absolute -bottom-8 right-[4vw] select-none font-[family-name:var(--font-heading)] text-[clamp(8rem,22vw,20rem)] font-extralight leading-none tracking-[-0.05em]"
              style={{
                color: highlightHex,
                opacity: isDark ? 0.065 : 0.05,
              }}
            >
              {selectedWork.id ?? String(selectedIndex + 1).padStart(2, "0")}
            </div>
          </div>

          {/* Sticky top world bar */}
          <div
            className="sticky top-0 z-30 flex items-center justify-between border-b px-[var(--gutter)] py-3.5 backdrop-blur-xl transition-colors duration-500"
            style={{
              backgroundColor: topBarBg,
              borderColor: ruleColor,
            }}
          >
            <div className="flex min-w-0 items-center gap-3 font-mono text-[0.6875rem] font-light uppercase tracking-[var(--label-tracking)]">
              <span
                aria-hidden="true"
                className="size-2 shrink-0 rounded-full"
                style={{
                  backgroundColor: accentColor,
                  boxShadow: hasGlowNote ? `0 0 10px 2px ${glowHex}` : undefined,
                }}
              />
              <span className="truncate">{selectedWork.category}</span>
              <span className="hidden sm:inline" style={{ color: textMuted }}>
                {String(selectedIndex + 1).padStart(2, "0")} / {String(count).padStart(2, "0")}
              </span>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={(event) => {
                  event.stopPropagation();
                  onSelectIndex(prevIndex);
                }}
                aria-label="Opera precedente"
                className="flex size-9 cursor-pointer items-center justify-center rounded-full border transition-all duration-300 hover:scale-105"
                style={{
                  borderColor: ruleColor,
                  color: textPrimary,
                  backgroundColor: isDark ? "rgba(255,255,255,0.05)" : "rgba(255,255,255,0.42)",
                }}
              >
                <ArrowLeft className="size-3.5" strokeWidth={1.3} />
              </button>
              <button
                type="button"
                onClick={(event) => {
                  event.stopPropagation();
                  onSelectIndex(nextIndex);
                }}
                aria-label="Opera successiva"
                className="flex size-9 cursor-pointer items-center justify-center rounded-full border transition-all duration-300 hover:scale-105"
                style={{
                  borderColor: ruleColor,
                  color: textPrimary,
                  backgroundColor: isDark ? "rgba(255,255,255,0.05)" : "rgba(255,255,255,0.42)",
                }}
              >
                <ArrowRight className="size-3.5" strokeWidth={1.3} />
              </button>
              <button
                type="button"
                onClick={(event) => {
                  event.stopPropagation();
                  onClose();
                }}
                aria-label="Torna all’archivio completo"
                className="ml-1 flex h-9 cursor-pointer items-center gap-2 rounded-full border px-3.5 font-mono text-[0.6875rem] font-light uppercase tracking-[var(--label-tracking)] transition-opacity duration-300 hover:opacity-80 sm:px-4"
                style={{
                  borderColor: textPrimary,
                  backgroundColor: textPrimary,
                  color: isDark ? "#121114" : "#f5f2ec",
                }}
              >
                <X className="size-3.5" strokeWidth={1.4} />
                <span>Archivio</span>
              </button>
            </div>
          </div>

          {/* Standardized gallery artwork page content */}
          <AnimatePresence mode="wait">
            <motion.div
              key={`world-content-${selectedWork.id ?? selectedIndex}-${entryCycle}`}
              initial={
                reducedMotion
                  ? { opacity: 0 }
                  : { opacity: 0, scale: isMobile ? 0.985 : 0.96, y: isMobile ? 8 : 16 }
              }
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={
                reducedMotion
                  ? { opacity: 0 }
                  : { opacity: 0, scale: 1.015, y: -8 }
              }
              transition={{
                duration: reducedMotion ? 0 : isMobile ? 0.36 : 0.56,
                ease: EASE_OUT_EXPO,
              }}
              className="relative z-10 mx-auto w-[var(--container)] pb-[clamp(2rem,4svh,3.5rem)] pt-[clamp(2rem,4.5svh,3.75rem)]"
            >
              <div className="grid grid-cols-1 gap-[clamp(2.25rem,5vw,5rem)] lg:min-h-[calc(100svh-14rem)] lg:grid-cols-12 lg:items-start">
                {/* Original artwork column — prominent, untouched proportions, fullscreen zoom + discreet 3D canvas flip */}
                <div className="flex flex-col items-center gap-4 lg:sticky lg:top-[5.5rem] lg:col-span-7">
                  <motion.div
                    initial={
                      shouldUseSimpleMotion
                        ? false
                        : { opacity: 0.4, scale: 0.92, y: 12 }
                    }
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    transition={{
                      duration: shouldUseSimpleMotion ? 0 : 0.92,
                      ease: EASE_OUT_EXPO,
                      delay: shouldUseSimpleMotion ? 0 : 0.08,
                    }}
                    className="relative flex w-full items-center justify-center"
                    style={{
                      height: "clamp(44svh, 64svh, 72svh)",
                      perspective: "1400px",
                    }}
                  >
                    {/* Soft ambient pigment halo behind the physical painting */}
                    <motion.div
                      aria-hidden="true"
                      animate={
                        hasGlowNote && !reducedMotion
                          ? { opacity: [0.38, 0.68, 0.38], scale: [0.96, 1.04, 0.96] }
                          : { opacity: isDark ? 0.3 : 0.2 }
                      }
                      transition={
                        hasGlowNote && !reducedMotion
                          ? { duration: 4.5, repeat: Infinity, ease: "easeInOut" }
                          : { duration: 0.4 }
                      }
                      className="pointer-events-none absolute inset-[10%] rounded-full blur-3xl"
                      style={{
                        background: `radial-gradient(circle, ${glowHex} 0%, transparent 72%)`,
                      }}
                    />

                    {/* Sized container matching the exact original painting proportions */}
                    <div className="relative flex h-full w-full items-center justify-center [container-type:size]">
                      <div
                        className="relative"
                        style={{
                          width: `min(100cqw, ${(selectedAspectRatio * 100).toFixed(4)}cqh)`,
                          height: `min(100cqh, ${(100 / selectedAspectRatio).toFixed(4)}cqw)`,
                          transformStyle: canFlipCanvasBack ? "preserve-3d" : undefined,
                          transform: canFlipCanvasBack
                            ? `rotateY(${isShowingBack ? 180 : 0}deg)`
                            : undefined,
                          transition:
                            reducedMotion || !canFlipCanvasBack
                              ? "none"
                              : "transform 0.95s cubic-bezier(0.19, 1, 0.22, 1)",
                        }}
                      >
                        {/* Front face: untouched original artwork photograph */}
                        <div
                          className="absolute inset-0"
                          style={{
                            backfaceVisibility: canFlipCanvasBack ? "hidden" : undefined,
                            WebkitBackfaceVisibility: canFlipCanvasBack ? "hidden" : undefined,
                            pointerEvents: isShowingBack ? "none" : "auto",
                          }}
                        >
                          <button
                            type="button"
                            onClick={() => setFullscreenOpen(true)}
                            aria-label={`Apri ${selectedWork.category} — ${selectedWork.title} a schermo intero con zoom`}
                            className="group relative block h-full w-full cursor-zoom-in border-0 bg-transparent p-0 outline-none focus-visible:ring-1"
                          >
                            <div className="h-full w-full transition-transform duration-500 ease-[cubic-bezier(0.19,1,0.22,1)] group-hover:scale-[1.018]">
                              <FlatArtworkFrame item={selectedWork} eager className="h-full w-full" />
                            </div>
                          </button>
                        </div>

                        {/* Back face: symbolic stretched artist canvas back (3D Modelbae3b233) */}
                        {canFlipCanvasBack && (
                          <div
                            aria-hidden={!isShowingBack}
                            className="absolute inset-0"
                            style={{
                              transform: "rotateY(180deg)",
                              backfaceVisibility: "hidden",
                              WebkitBackfaceVisibility: "hidden",
                              pointerEvents: isShowingBack ? "auto" : "none",
                            }}
                          >
                            {backMounted && (
                              <ArtworkCanvasBack3D
                                aspectRatio={selectedAspectRatio}
                                depthCm={selectedDepthCm}
                                active={isShowingBack && !fullscreenOpen}
                                reducedMotion={reducedMotion}
                                className="h-full w-full"
                              />
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                  </motion.div>

                  {/* Discreet controls: fullscreen zoom + optional 3D canvas back flip (stretched canvases only) */}
                  <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2">
                    {!isShowingBack && (
                      <button
                        type="button"
                        onClick={() => setFullscreenOpen(true)}
                        className="inline-flex cursor-pointer items-center gap-2 font-mono text-[0.6875rem] font-light uppercase tracking-[var(--label-tracking)] transition-opacity duration-300 hover:opacity-100"
                        style={{ color: textMuted }}
                      >
                        <Maximize2 className="size-3.5" strokeWidth={1.25} />
                        <span>Schermo intero e zoom</span>
                      </button>
                    )}

                    {canFlipCanvasBack && !isShowingBack && (
                      <span
                        aria-hidden="true"
                        className="hidden h-3 w-px sm:inline-block"
                        style={{ backgroundColor: ruleColor }}
                      />
                    )}

                    {canFlipCanvasBack && (
                      <button
                        type="button"
                        onClick={() => setShowBack((prev) => !prev)}
                        aria-pressed={isShowingBack}
                        className="inline-flex cursor-pointer items-center gap-2 font-mono text-[0.6875rem] font-light uppercase tracking-[var(--label-tracking)] transition-opacity duration-300 hover:opacity-100"
                        style={{ color: isShowingBack ? textPrimary : textMuted }}
                      >
                        <Rotate3d className="size-3.5" strokeWidth={1.25} />
                        <span>{isShowingBack ? "Fronte opera" : "Retro tela"}</span>
                      </button>
                    )}
                  </div>

                  {isShowingBack && (
                    <motion.p
                      initial={reducedMotion ? false : { opacity: 0, y: 4 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.35, ease: EASE_OUT_QUART }}
                      className="max-w-[26rem] text-center text-[0.75rem] font-light italic leading-[1.55]"
                      style={{ color: textMuted }}
                    >
                      Rappresentazione simbolica del retro di una tela su telaio in legno.
                    </motion.p>
                  )}
                </div>

                {/* Open, box-free archival documentation column */}
                <div className="flex flex-col lg:col-span-5 lg:pt-2">
                  {/* Header: REBELION number, year & official title with subtle chapter reveal */}
                  <div className="flex flex-col gap-3">
                    <motion.p
                      initial={shouldUseSimpleMotion ? false : { opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{
                        duration: shouldUseSimpleMotion ? 0 : 0.62,
                        ease: EASE_OUT_EXPO,
                        delay: shouldUseSimpleMotion ? 0 : 0.2,
                      }}
                      className="font-mono text-[0.6875rem] font-light uppercase tracking-[0.18em]"
                      style={{ color: textMuted }}
                    >
                      {selectedMeta}
                    </motion.p>
                    <ChapterAnimatedTitle
                      title={selectedWork.title}
                      shouldAnimate={!shouldUseSimpleMotion}
                      delayBase={0.28}
                    />
                  </div>

                  {/* Section A: Technical Documentation (separated from narrative by generous spacing) */}
                  <motion.dl
                    initial={shouldUseSimpleMotion ? false : { opacity: 0, y: 14 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{
                      duration: shouldUseSimpleMotion ? 0 : 0.68,
                      ease: EASE_OUT_EXPO,
                      delay: shouldUseSimpleMotion ? 0 : 0.42,
                    }}
                    className="mt-8 grid grid-cols-1 gap-y-5 border-t pt-6 sm:grid-cols-2 sm:gap-x-6"
                    style={{ borderColor: ruleColor }}
                  >
                    {selectedWork.year && (
                      <div className="flex flex-col gap-1.5">
                        <dt
                          className="font-mono text-[length:var(--text-label)] font-light uppercase tracking-[0.18em]"
                          style={{ color: textMuted }}
                        >
                          Anno
                        </dt>
                        <dd className="text-[0.9375rem] font-light leading-[1.55]" style={{ color: textPrimary }}>
                          {selectedWork.year}
                        </dd>
                      </div>
                    )}

                    {selectedWork.dimensions && (
                      <div className="flex flex-col gap-1.5">
                        <dt
                          className="font-mono text-[length:var(--text-label)] font-light uppercase tracking-[0.18em]"
                          style={{ color: textMuted }}
                        >
                          Dimensioni (H × L × P)
                        </dt>
                        <dd className="text-[0.9375rem] font-light leading-[1.55]" style={{ color: textPrimary }}>
                          {selectedWork.dimensions}
                        </dd>
                      </div>
                    )}

                    {selectedWork.technique && (
                      <div className="flex flex-col gap-1.5 sm:col-span-2">
                        <dt
                          className="font-mono text-[length:var(--text-label)] font-light uppercase tracking-[0.18em]"
                          style={{ color: textMuted }}
                        >
                          Tecnica e materiali
                        </dt>
                        <dd className="text-[0.9375rem] font-light leading-[1.68]" style={{ color: textSecondary }}>
                          {selectedWork.technique}
                        </dd>
                      </div>
                    )}

                    {selectedWork.note && (
                      <div className="flex flex-col gap-1.5 sm:col-span-2">
                        <dt
                          className="font-mono text-[length:var(--text-label)] font-light uppercase tracking-[0.18em]"
                          style={{ color: textMuted }}
                        >
                          Particolarità
                        </dt>
                        <dd className="flex items-center gap-2 text-[0.875rem] font-light leading-[1.55]" style={{ color: textSecondary }}>
                          <span
                            aria-hidden="true"
                            className="size-1.5 shrink-0 rounded-full"
                            style={{
                              backgroundColor: accentColor,
                              boxShadow: hasGlowNote ? `0 0 8px 2px ${glowHex}` : undefined,
                            }}
                          />
                          <span>{selectedWork.note}</span>
                        </dd>
                      </div>
                    )}
                  </motion.dl>

                  {/* Section B: Emotional Narrative & Story (generous breathing space, no heavy boxes, no internal notes) */}
                  <motion.div
                    initial={shouldUseSimpleMotion ? false : { opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{
                      duration: shouldUseSimpleMotion ? 0 : 0.72,
                      ease: EASE_OUT_EXPO,
                      delay: shouldUseSimpleMotion ? 0 : 0.56,
                    }}
                    className="mt-10 flex flex-col gap-7 border-t pt-8 lg:mt-12 lg:pt-10"
                    style={{ borderColor: ruleColor }}
                  >
                    {selectedWork.quote && (
                      <blockquote
                        className="border-l pl-4 text-[0.9375rem] font-light italic leading-[1.72]"
                        style={{ borderColor: accentColor, color: textPrimary }}
                      >
                        {selectedWork.quote}
                      </blockquote>
                    )}

                    {selectedWork.description && (
                      <div className="flex flex-col gap-2">
                        <p
                          className="font-mono text-[length:var(--text-label)] font-light uppercase tracking-[0.18em]"
                          style={{ color: textMuted }}
                        >
                          Descrizione
                        </p>
                        <ExpandableNarrativeText
                          text={selectedWork.description}
                          textColor={textSecondary}
                          mutedColor={textMuted}
                          ruleColor={ruleColor}
                        />
                      </div>
                    )}

                    {selectedWork.howMade && (
                      <div className="flex flex-col gap-2">
                        <p
                          className="font-mono text-[length:var(--text-label)] font-light uppercase tracking-[0.18em]"
                          style={{ color: textMuted }}
                        >
                          Come è stata realizzata
                        </p>
                        <ExpandableNarrativeText
                          text={selectedWork.howMade}
                          textColor={textSecondary}
                          mutedColor={textMuted}
                          ruleColor={ruleColor}
                        />
                      </div>
                    )}

                    {selectedWork.meaning && (
                      <div className="flex flex-col gap-2">
                        <p
                          className="font-mono text-[length:var(--text-label)] font-light uppercase tracking-[0.18em]"
                          style={{ color: textMuted }}
                        >
                          Significato e storia
                        </p>
                        <ExpandableNarrativeText
                          text={selectedWork.meaning}
                          textColor={textSecondary}
                          mutedColor={textMuted}
                          ruleColor={ruleColor}
                        />
                      </div>
                    )}
                  </motion.div>
                </div>
              </div>

              {/* Discreet Opera precedente / Torna all'archivio / Opera successiva navigation */}
              <nav
                aria-label="Navigazione tra le opere"
                className="mt-[clamp(3rem,6svh,5rem)] grid grid-cols-2 items-start gap-4 border-t pt-6 sm:grid-cols-3 sm:items-center"
                style={{ borderColor: ruleColor }}
              >
                <button
                  type="button"
                  onClick={(event) => {
                    event.stopPropagation();
                    onSelectIndex(prevIndex);
                  }}
                  className="group flex w-full min-w-0 cursor-pointer flex-col items-start gap-1 text-left transition-opacity duration-300 hover:opacity-100"
                  style={{ color: textPrimary }}
                >
                  <span
                    className="inline-flex items-center gap-2 font-mono text-[length:var(--text-label)] font-light uppercase tracking-[0.16em] transition-transform duration-300 group-hover:-translate-x-0.5"
                    style={{ color: textMuted }}
                  >
                    <ArrowLeft className="size-3 shrink-0" strokeWidth={1.25} />
                    <span>Opera precedente</span>
                  </span>
                  {prevWork && (
                    <span className="max-w-full truncate text-[0.8125rem] font-light tracking-[0.02em] opacity-85 group-hover:opacity-100">
                      {prevWork.id} — {prevWork.title}
                    </span>
                  )}
                </button>

                <button
                  type="button"
                  onClick={(event) => {
                    event.stopPropagation();
                    onClose();
                  }}
                  className="hidden cursor-pointer justify-self-center font-mono text-[length:var(--text-label)] font-light uppercase tracking-[0.16em] underline underline-offset-4 transition-opacity duration-300 hover:opacity-100 sm:inline-block"
                  style={{ color: textMuted }}
                >
                  Torna all’archivio
                </button>

                <button
                  type="button"
                  onClick={(event) => {
                    event.stopPropagation();
                    onSelectIndex(nextIndex);
                  }}
                  className="group flex w-full min-w-0 cursor-pointer flex-col items-end gap-1 justify-self-end text-right transition-opacity duration-300 hover:opacity-100"
                  style={{ color: textPrimary }}
                >
                  <span
                    className="inline-flex items-center gap-2 font-mono text-[length:var(--text-label)] font-light uppercase tracking-[0.16em] transition-transform duration-300 group-hover:translate-x-0.5"
                    style={{ color: textMuted }}
                  >
                    <span>Opera successiva</span>
                    <ArrowRight className="size-3 shrink-0" strokeWidth={1.25} />
                  </span>
                  {nextWork && (
                    <span className="max-w-full truncate text-[0.8125rem] font-light tracking-[0.02em] opacity-85 group-hover:opacity-100">
                      {nextWork.id} — {nextWork.title}
                    </span>
                  )}
                </button>
              </nav>
            </motion.div>
          </AnimatePresence>

          {/* Numerical archive switcher strip (01–13) at bottom */}
          <div
            className="relative z-20 border-t px-[var(--gutter)] py-3.5 backdrop-blur-md"
            style={{ borderColor: ruleColor, backgroundColor: topBarBg }}
          >
            <div className="mx-auto flex w-[var(--container)] items-center justify-between gap-4">
              <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
                {items.map((item, idx) => {
                  const isCurrent = idx === selectedIndex;
                  const dotColor = item.world?.accentHex ?? item.accentHex ?? textPrimary;
                  return (
                    <button
                      key={`world-switch-${item.id ?? idx}`}
                      type="button"
                      onClick={(event) => {
                        event.stopPropagation();
                        onSelectIndex(idx);
                      }}
                      aria-label={`Vai a ${item.category} — ${item.title}`}
                      className="flex shrink-0 cursor-pointer items-center gap-1.5 border px-2.5 py-1 font-mono text-[0.6875rem] font-light uppercase tracking-[0.1em] transition-all duration-300"
                      style={{
                        borderColor: isCurrent ? textPrimary : ruleColor,
                        backgroundColor: isCurrent ? textPrimary : "transparent",
                        color: isCurrent ? (isDark ? "#121114" : "#f5f2ec") : textMuted,
                      }}
                    >
                      <span
                        aria-hidden="true"
                        className="size-1.5 rounded-full"
                        style={{
                          backgroundColor: isCurrent
                            ? isDark
                              ? "#121114"
                              : "#f5f2ec"
                            : dotColor,
                        }}
                      />
                      <span>{item.id ?? String(idx + 1).padStart(2, "0")}</span>
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={(event) => {
                  event.stopPropagation();
                  onClose();
                }}
                className="shrink-0 cursor-pointer font-mono text-[length:var(--text-label)] font-light uppercase tracking-[0.16em] underline underline-offset-4 transition-opacity hover:opacity-75 sm:hidden"
                style={{ color: textMuted }}
              >
                Archivio
              </button>
            </div>
          </div>

          {/* Dedicated fullscreen zoom lightbox viewer */}
          <AnimatePresence>
            {fullscreenOpen && (
              <FullscreenArtworkViewer
                item={selectedWork}
                onClose={() => setFullscreenOpen(false)}
                reducedMotion={reducedMotion}
              />
            )}
          </AnimatePresence>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );

  if (typeof document === "undefined") return null;
  return createPortal(portalContent, document.body);
}
