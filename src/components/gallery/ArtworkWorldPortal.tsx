"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "motion/react";
import { useLenis } from "lenis/react";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { ArrowLeft, ArrowRight, Maximize2, Minimize2, X } from "lucide-react";
import Media from "@/components/kit/Media";
import type { ArtworkCrop, RebelionArtworkWorld } from "@/data/rebelionArtworks";

const cn = (...inputs: ClassValue[]) => twMerge(clsx(inputs));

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

function FlatArtworkFrame({
  item,
  eager = true,
  className,
}: {
  item: WorldWork;
  eager?: boolean;
  className?: string;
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
        filter: "drop-shadow(0 28px 54px rgba(10, 9, 8, 0.34))",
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

const GRAIN_SVG = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='260' height='260'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.018 0.024' numOctaves='4' seed='9' stitchTiles='stitch'/%3E%3CfeColorMatrix type='saturate' values='0'/%3E%3CfeComponentTransfer%3E%3CfeFuncA type='linear' slope='0.095'/%3E%3C/feComponentTransfer%3E%3C/filter%3E%3Crect width='260' height='260' filter='url(%23n)'/%3E%3C/svg%3E")`;

export default function ArtworkWorldPortal({
  items,
  selectedIndex,
  onSelectIndex,
  onClose,
  reducedMotion,
}: ArtworkWorldPortalProps) {
  const [zoomedIn, setZoomedIn] = useState(false);
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const lenis = useLenis();
  const count = items.length;
  const selectedWork = selectedIndex !== null ? items[selectedIndex] : null;

  useEffect(() => {
    setZoomedIn(false);
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollTop = 0;
    }
  }, [selectedIndex]);

  useEffect(() => {
    if (selectedIndex === null) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    lenis?.stop();

    const onKeyDown = (event: KeyboardEvent) => {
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
  }, [selectedIndex, count, onClose, onSelectIndex, lenis]);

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
  const textMuted = isDark ? "rgba(244, 241, 235, 0.72)" : "rgba(23, 22, 20, 0.68)";
  const ruleColor = isDark ? "rgba(244, 241, 235, 0.16)" : "rgba(23, 22, 20, 0.14)";
  const panelBg = isDark ? "rgba(18, 16, 20, 0.42)" : "rgba(248, 245, 240, 0.56)";
  const topBarBg = isDark ? "rgba(14, 13, 16, 0.64)" : "rgba(244, 240, 234, 0.68)";

  const selectedMeta = selectedWork
    ? [selectedWork.category, selectedWork.year, selectedWork.dimensions]
        .filter(Boolean)
        .join("  ·  ")
    : "";

  const storyText = selectedWork?.meaning || selectedWork?.description;
  const showShortSummary =
    Boolean(selectedWork?.shortSummary) &&
    selectedWork?.shortSummary !== storyText &&
    Boolean(selectedWork?.meaning);

  const portalContent = (
    <AnimatePresence>
      {selectedWork && selectedIndex !== null && (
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
              : { opacity: 0, scale: 0.84, filter: "blur(14px)" }
          }
          animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
          exit={
            reducedMotion
              ? { opacity: 0 }
              : { opacity: 0, scale: 1.07, filter: "blur(10px)" }
          }
          transition={{ duration: reducedMotion ? 0 : 0.52, ease: [0.19, 1, 0.22, 1] }}
          className="pointer-events-auto fixed inset-0 z-[95] overflow-y-auto overscroll-contain transition-colors duration-700"
          style={{
            backgroundColor: bgHex,
            color: textPrimary,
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
                      ? "blur(46px) saturate(1.38) brightness(0.68)"
                      : "blur(52px) saturate(1.22) brightness(1.06)",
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
                  : `radial-gradient(ellipse 76% 68% at 24% 46%, color-mix(in srgb, ${glowHex} ${isDark ? "34%" : "28%"}, transparent) 0%, transparent 70%), radial-gradient(ellipse 68% 60% at 86% 78%, color-mix(in srgb, ${highlightHex} ${isDark ? "28%" : "24%"}, transparent) 0%, transparent 72%), linear-gradient(155deg, color-mix(in srgb, ${bgHex} 66%, transparent) 0%, color-mix(in srgb, ${bgSecondaryHex} 76%, transparent) 100%)`,
              }}
            />

            {/* Layer 3: Subtle painted-wall / canvas grain texture */}
            <div
              className="absolute inset-0"
              style={{
                backgroundImage: GRAIN_SVG,
                backgroundSize: "340px 340px",
                opacity: isDark ? 0.65 : 0.8,
                mixBlendMode: isDark ? "overlay" : "multiply",
              }}
            />

            {/* Layer 4: Vignette framing the inner world */}
            <div
              className="absolute inset-0"
              style={{
                background: isDark
                  ? "radial-gradient(ellipse 92% 88% at 50% 48%, transparent 42%, rgba(6, 5, 8, 0.56) 100%)"
                  : "radial-gradient(ellipse 92% 88% at 50% 48%, transparent 48%, rgba(28, 25, 22, 0.14) 100%)",
              }}
            />

            {/* Layer 5: Giant translucent archival numeral deep in the space */}
            <div
              className="absolute -bottom-8 right-[4vw] select-none font-[family-name:var(--font-heading)] text-[clamp(8rem,26vw,24rem)] font-extralight leading-none tracking-[-0.05em]"
              style={{
                color: highlightHex,
                opacity: isDark ? 0.11 : 0.085,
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
            <div className="flex min-w-0 items-center gap-3 font-mono text-[length:var(--text-label)] uppercase tracking-[var(--label-tracking)]">
              <span
                aria-hidden="true"
                className="size-2.5 shrink-0 rounded-full"
                style={{
                  backgroundColor: accentColor,
                  boxShadow: hasGlowNote ? `0 0 12px 2px ${glowHex}` : undefined,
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
                  onSelectIndex((selectedIndex - 1 + count) % count);
                }}
                aria-label="Opera precedente"
                className="flex size-10 cursor-pointer items-center justify-center rounded-full border transition-all duration-300 hover:scale-105"
                style={{
                  borderColor: ruleColor,
                  color: textPrimary,
                  backgroundColor: isDark ? "rgba(255,255,255,0.08)" : "rgba(255,255,255,0.48)",
                }}
              >
                <ArrowLeft className="size-4" strokeWidth={1.3} />
              </button>
              <button
                type="button"
                onClick={(event) => {
                  event.stopPropagation();
                  onSelectIndex((selectedIndex + 1) % count);
                }}
                aria-label="Opera successiva"
                className="flex size-10 cursor-pointer items-center justify-center rounded-full border transition-all duration-300 hover:scale-105"
                style={{
                  borderColor: ruleColor,
                  color: textPrimary,
                  backgroundColor: isDark ? "rgba(255,255,255,0.08)" : "rgba(255,255,255,0.48)",
                }}
              >
                <ArrowRight className="size-4" strokeWidth={1.3} />
              </button>
              <button
                type="button"
                onClick={(event) => {
                  event.stopPropagation();
                  onClose();
                }}
                aria-label="Torna all’archivio 3D"
                className="ml-1 flex h-10 cursor-pointer items-center gap-2 rounded-full border px-3.5 font-mono text-[0.6875rem] uppercase tracking-[var(--label-tracking)] transition-opacity duration-300 hover:opacity-80 sm:px-4"
                style={{
                  borderColor: textPrimary,
                  backgroundColor: textPrimary,
                  color: isDark ? "#121114" : "#f5f2ec",
                }}
              >
                <X className="size-3.5" strokeWidth={1.5} />
                <span>Archivio</span>
              </button>
            </div>
          </div>

          {/* World interior content */}
          <AnimatePresence mode="wait">
            <motion.div
              key={`world-content-${selectedWork.id ?? selectedIndex}`}
              initial={
                reducedMotion
                  ? { opacity: 0 }
                  : { opacity: 0, scale: 0.96, y: 14 }
              }
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={
                reducedMotion
                  ? { opacity: 0 }
                  : { opacity: 0, scale: 1.02, y: -10 }
              }
              transition={{ duration: reducedMotion ? 0 : 0.28, ease: [0.19, 1, 0.22, 1] }}
              className="relative z-10 mx-auto grid w-[var(--container)] grid-cols-1 gap-[clamp(1.75rem,4vw,4rem)] pb-[clamp(1.5rem,3svh,2.5rem)] pt-[clamp(1.5rem,4svh,3rem)] lg:min-h-[calc(100svh-9.25rem)] lg:grid-cols-12 lg:items-center"
            >
              {/* Artwork column */}
              <div className="flex flex-col items-center justify-center gap-4 lg:col-span-7">
                <button
                  type="button"
                  onClick={() => setZoomedIn((z) => !z)}
                  aria-label={zoomedIn ? "Riduci zoom opera" : "Ingrandisci dettagli opera"}
                  className={cn(
                    "group relative flex w-full items-center justify-center border-0 bg-transparent p-0 outline-none focus-visible:ring-1",
                    zoomedIn ? "cursor-zoom-out" : "cursor-zoom-in",
                  )}
                  style={{
                    height: zoomedIn ? "76svh" : "clamp(46svh, 64svh, 72svh)",
                  }}
                >
                  {/* Soft ambient pigment halo behind the physical painting */}
                  <motion.div
                    aria-hidden="true"
                    animate={
                      hasGlowNote && !reducedMotion
                        ? { opacity: [0.42, 0.72, 0.42], scale: [0.96, 1.04, 0.96] }
                        : { opacity: isDark ? 0.34 : 0.22 }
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

                  <motion.div
                    animate={{ scale: zoomedIn ? 1.09 : 1 }}
                    transition={{ duration: reducedMotion ? 0 : 0.55, ease: [0.19, 1, 0.22, 1] }}
                    className="relative flex h-full w-full items-center justify-center [container-type:size]"
                  >
                    <div
                      style={{
                        width: `min(100cqw, ${((selectedWork.aspectRatio ?? 0.76) * 100).toFixed(4)}cqh)`,
                        height: `min(100cqh, ${(100 / (selectedWork.aspectRatio ?? 0.76)).toFixed(4)}cqw)`,
                      }}
                    >
                      <FlatArtworkFrame item={selectedWork} eager className="h-full w-full" />
                    </div>
                  </motion.div>
                </button>

                <button
                  type="button"
                  onClick={() => setZoomedIn((z) => !z)}
                  className="inline-flex items-center gap-2 font-mono text-[0.6875rem] uppercase tracking-[var(--label-tracking)] transition-opacity duration-300 hover:opacity-100"
                  style={{ color: textMuted }}
                >
                  {zoomedIn ? (
                    <>
                      <Minimize2 className="size-3.5" strokeWidth={1.3} />
                      <span>Riduci vista</span>
                    </>
                  ) : (
                    <>
                      <Maximize2 className="size-3.5" strokeWidth={1.3} />
                      <span>Osserva più da vicino</span>
                    </>
                  )}
                </button>
              </div>

              {/* Archival narrative & technical sheet column */}
              <div
                className="flex flex-col gap-[clamp(1.125rem,2.2vw,1.75rem)] border p-[clamp(1.375rem,2.5vw,2.5rem)] backdrop-blur-xl lg:col-span-5"
                style={{
                  backgroundColor: panelBg,
                  borderColor: ruleColor,
                }}
              >
                <div className="flex flex-col gap-2">
                  <p
                    className="font-mono text-[length:var(--text-label)] uppercase tracking-[var(--label-tracking)]"
                    style={{ color: textMuted }}
                  >
                    {selectedMeta}
                  </p>
                  <h3 className="text-balance text-[length:var(--text-h2)] font-extralight leading-[1.06] tracking-[0.04em]">
                    {selectedWork.title}
                  </h3>
                </div>

                {selectedWork.quote && (
                  <blockquote
                    className="border-l-2 pl-4 text-[length:var(--text-body)] font-light italic leading-[1.6]"
                    style={{ borderColor: accentColor, color: textPrimary }}
                  >
                    {selectedWork.quote}
                  </blockquote>
                )}

                {selectedWork.dimensions && (
                  <div className="flex flex-col gap-1 border-t pt-4" style={{ borderColor: ruleColor }}>
                    <p
                      className="font-mono text-[0.6875rem] uppercase tracking-[var(--label-tracking)]"
                      style={{ color: textMuted }}
                    >
                      Dimensioni (H × L × P)
                    </p>
                    <p className="text-[length:var(--text-body)] font-light">
                      {selectedWork.dimensions}
                    </p>
                  </div>
                )}

                {selectedWork.technique && (
                  <div className="flex flex-col gap-1 border-t pt-4" style={{ borderColor: ruleColor }}>
                    <p
                      className="font-mono text-[0.6875rem] uppercase tracking-[var(--label-tracking)]"
                      style={{ color: textMuted }}
                    >
                      Tecnica e materiali
                    </p>
                    <p className="text-[length:var(--text-small)] font-light leading-[1.65] lg:text-[length:var(--text-body)]">
                      {selectedWork.technique}
                    </p>
                  </div>
                )}

                {selectedWork.howMade && (
                  <div className="flex flex-col gap-1 border-t pt-4" style={{ borderColor: ruleColor }}>
                    <p
                      className="font-mono text-[0.6875rem] uppercase tracking-[var(--label-tracking)]"
                      style={{ color: textMuted }}
                    >
                      Come è stata realizzata
                    </p>
                    <p className="text-[length:var(--text-small)] font-light leading-[1.65] lg:text-[length:var(--text-body)]">
                      {selectedWork.howMade}
                    </p>
                  </div>
                )}

                {storyText && (
                  <div className="flex flex-col gap-1 border-t pt-4" style={{ borderColor: ruleColor }}>
                    <p
                      className="font-mono text-[0.6875rem] uppercase tracking-[var(--label-tracking)]"
                      style={{ color: textMuted }}
                    >
                      {selectedWork.meaning ? "Significato dichiarato dall’autore" : "Descrizione"}
                    </p>
                    <p className="text-[length:var(--text-small)] font-light leading-[1.68] lg:text-[length:var(--text-body)]">
                      {storyText}
                    </p>
                  </div>
                )}

                {showShortSummary && selectedWork.shortSummary && (
                  <div className="flex flex-col gap-1 border-t pt-4" style={{ borderColor: ruleColor }}>
                    <p
                      className="font-mono text-[0.6875rem] uppercase tracking-[var(--label-tracking)]"
                      style={{ color: textMuted }}
                    >
                      Presentazione breve
                    </p>
                    <p className="text-[length:var(--text-small)] font-light leading-[1.6]" style={{ color: textMuted }}>
                      {selectedWork.shortSummary}
                    </p>
                  </div>
                )}

                {selectedWork.note && (
                  <p
                    className="flex items-center gap-2 border-t pt-4 font-mono text-[0.6875rem] uppercase tracking-[var(--label-tracking)]"
                    style={{ borderColor: ruleColor }}
                  >
                    <span
                      aria-hidden="true"
                      className="size-2 shrink-0 rounded-full"
                      style={{
                        backgroundColor: accentColor,
                        boxShadow: hasGlowNote ? `0 0 10px 2px ${glowHex}` : undefined,
                      }}
                    />
                    <span>{selectedWork.note}</span>
                  </p>
                )}

                {selectedWork.materialsNote && (
                  <p
                    className="text-[0.75rem] font-light italic leading-[1.5]"
                    style={{ color: textMuted }}
                  >
                    Nota d’archivio: {selectedWork.materialsNote}
                  </p>
                )}
              </div>
            </motion.div>
          </AnimatePresence>

          {/* World switcher strip at bottom */}
          <div
            className="relative z-20 border-t px-[var(--gutter)] py-4 backdrop-blur-md"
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
                      aria-label={`Entra in ${item.category} — ${item.title}`}
                      className="flex shrink-0 cursor-pointer items-center gap-1.5 border px-2.5 py-1.5 font-mono text-[0.6875rem] uppercase tracking-[0.1em] transition-all duration-300"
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
                className="hidden shrink-0 cursor-pointer font-mono text-[0.6875rem] uppercase tracking-[var(--label-tracking)] underline underline-offset-4 transition-opacity hover:opacity-75 md:inline"
                style={{ color: textMuted }}
              >
                Esci dal mondo
              </button>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );

  if (typeof document === "undefined") return null;
  return createPortal(portalContent, document.body);
}
