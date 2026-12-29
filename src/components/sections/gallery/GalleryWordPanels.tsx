"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { ArrowLeft, ArrowRight, Maximize2 } from "lucide-react";
import { useKitMotion, type KitMotion } from "@/components/kit/kitMotion";
import RebelionArchiveStage from "@/components/gallery/RebelionArchiveStage";
import ArtworkWorldPortal, { type WorldWork } from "@/components/gallery/ArtworkWorldPortal";
import {
  REBELION_ORIGINAL_ARTWORKS,
  type ArtworkCrop,
  type RebelionArtworkWorld,
} from "@/data/rebelionArtworks";
import { canUseWebGL } from "@/components/kit/webgl";
import Media from "@/components/kit/Media";

const cn = (...inputs: ClassValue[]) => twMerge(clsx(inputs));

export type Work = {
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

type GalleryWordPanelsProps = {
  label?: string;
  title?: string;
  items?: Work[];
  ariaLabel?: string;
  className?: string;
};

function Header({
  label,
  title,
  kit,
  reduce,
}: {
  label: string;
  title: string;
  kit: KitMotion;
  reduce: boolean | null;
}) {
  const words = title.trim().split(/\s+/).filter(Boolean);
  const steps = Math.max(1, label.length);
  const typed = steps * 0.02;
  return (
    <div className="flex flex-col gap-[0.625rem] lg:flex-row lg:items-end lg:justify-between lg:gap-[var(--gap)]">
      <div className="flex min-w-0 flex-col gap-[0.625rem]">
        {label && (
          <motion.p
            initial={reduce ? false : { clipPath: "inset(0 100% 0 0)" }}
            whileInView={{ clipPath: "inset(0 0% 0 0)" }}
            viewport={{ once: true }}
            transition={{ duration: typed, ease: (t: number) => Math.floor(t * steps) / steps }}
            className="whitespace-nowrap font-mono text-[length:var(--text-label)] uppercase leading-[1.4] tracking-[var(--label-tracking)] text-muted-foreground"
          >
            {label}
          </motion.p>
        )}
        {words.length > 0 && (
          <h2
            aria-label={title}
            className="text-balance text-[length:var(--text-h2)] font-extralight leading-[1.06] tracking-[0.04em]"
          >
            {words.map((word, i) => (
              <div
                key={`${word}-${i}`}
                aria-hidden="true"
                className="mr-[0.25em] -mb-[0.15em] inline-block overflow-hidden pb-[0.15em] align-top last:mr-0"
              >
                <motion.div
                  initial={reduce ? false : { y: "110%" }}
                  whileInView={{ y: "0%" }}
                  viewport={{ once: true }}
                  transition={{ duration: kit.slow, ease: kit.ease, delay: typed * 0.4 + i * 0.04 }}
                >
                  {word}
                </motion.div>
              </div>
            ))}
          </h2>
        )}
      </div>
      <p className="max-w-[26rem] font-mono text-[length:var(--text-label)] uppercase leading-[1.5] tracking-[var(--label-tracking)] text-muted-foreground lg:text-right">
        Trascina per ruotare · Clicca su un’opera per entrare nel suo mondo
      </p>
    </div>
  );
}

function FallbackArtworkPreview({
  item,
  onEnter,
}: {
  item: Work;
  onEnter: () => void;
}) {
  const crop = item.crop;
  const visibleW = crop ? Math.max(0.05, 1 - crop.left - crop.right) : 1;
  const visibleH = crop ? Math.max(0.05, 1 - crop.top - crop.bottom) : 1;
  const ratio = item.aspectRatio ?? 0.76;

  return (
    <button
      type="button"
      onClick={onEnter}
      aria-label={`Entra nel mondo di ${item.category} — ${item.title}`}
      className="pointer-events-auto relative mx-auto flex h-full w-full items-center justify-center border-0 bg-transparent p-4 outline-none focus-visible:ring-1 focus-visible:ring-foreground [container-type:size]"
    >
      <div
        className="relative overflow-hidden transition-transform duration-500 ease-[cubic-bezier(0.19,1,0.22,1)] hover:scale-[1.03]"
        style={{
          width: `min(100cqw, ${(ratio * 84).toFixed(4)}cqh)`,
          height: `min(84cqh, ${(100 / ratio).toFixed(4)}cqw)`,
          filter: "drop-shadow(0 20px 36px rgba(23, 22, 20, 0.22))",
        }}
      >
        <Media
          src={item.imageSrc}
          alt={item.imageAlt ?? item.title}
          loading="eager"
          decoding="async"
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
                  objectFit: "contain",
                }
          }
        />
      </div>
    </button>
  );
}

export default function GalleryWordPanels({
  label = "Opere 01–13 / Archivio 2026",
  title = "Archivio Artistico",
  items = [],
  ariaLabel,
  className,
}: GalleryWordPanelsProps) {
  const reduce = useReducedMotion() ?? false;
  const kit = useKitMotion();
  const slotRef = useRef<HTMLDivElement>(null);
  const enterTimerRef = useRef<number | null>(null);

  const [viewportWidth, setViewportWidth] = useState(
    typeof window !== "undefined" ? window.innerWidth : 1280,
  );
  const [hasWebGL] = useState(() => canUseWebGL());
  const [activeIndex, setActiveIndex] = useState(0);
  const [targetIndex, setTargetIndex] = useState<number | null>(null);
  const [enteringIndex, setEnteringIndex] = useState<number | null>(null);
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);

  const count = items.length;

  useEffect(() => {
    const update = () => setViewportWidth(Math.max(320, window.innerWidth));
    update();
    window.addEventListener("resize", update, { passive: true });
    return () => window.removeEventListener("resize", update);
  }, []);

  useEffect(
    () => () => {
      if (enterTimerRef.current !== null) {
        window.clearTimeout(enterTimerRef.current);
      }
    },
    [],
  );

  const isCompact = viewportWidth < 880;
  const stageBoxH = isCompact
    ? Math.round(Math.min(400, Math.max(310, viewportWidth * 0.88)))
    : Math.round(Math.min(560, Math.max(430, viewportWidth * 0.39)));

  const handleTargetConsumed = useCallback(() => {
    setTargetIndex(null);
  }, []);

  const handleActiveIndexChange = useCallback((idx: number) => {
    setActiveIndex(idx);
  }, []);

  const requestEnterArtwork = useCallback(
    (index: number) => {
      if (count === 0) return;
      const safeIndex = ((index % count) + count) % count;
      if (enterTimerRef.current !== null) {
        window.clearTimeout(enterTimerRef.current);
        enterTimerRef.current = null;
      }
      setActiveIndex(safeIndex);

      if (reduce || !hasWebGL) {
        setEnteringIndex(null);
        setSelectedIndex(safeIndex);
        return;
      }

      // Trigger smooth 3D approach inside the WebGL rotunda before unfolding the chapter-style detail portal
      const isMobile = typeof window !== "undefined" && window.innerWidth < 880;
      const leadMs = isMobile ? 300 : 680;
      setEnteringIndex(safeIndex);
      enterTimerRef.current = window.setTimeout(() => {
        enterTimerRef.current = null;
        setSelectedIndex(safeIndex);
        setEnteringIndex(null);
      }, leadMs);
    },
    [count, reduce, hasWebGL],
  );

  const handleWorldClose = useCallback(() => {
    if (enterTimerRef.current !== null) {
      window.clearTimeout(enterTimerRef.current);
      enterTimerRef.current = null;
    }
    setEnteringIndex(null);
    setSelectedIndex(null);
  }, []);

  const handlePortalSelect = useCallback(
    (index: number) => {
      if (count === 0) return;
      const safeIndex = ((index % count) + count) % count;
      setSelectedIndex(safeIndex);
      setActiveIndex(safeIndex);
      setTargetIndex(safeIndex);
    },
    [count],
  );

  const spinToIndex = useCallback(
    (index: number) => {
      if (count === 0) return;
      const safeIndex = ((index % count) + count) % count;
      setActiveIndex(safeIndex);
      setTargetIndex(safeIndex);
    },
    [count],
  );

  const activeWork = items[activeIndex] ?? items[0];
  const worldItems: WorldWork[] = items;

  return (
    <>
      {/* Single unified real Three.js 3D rotating archive: floats in Hero, glides smoothly on scroll, and docks into Archivio Artistico */}
      {hasWebGL && REBELION_ORIGINAL_ARTWORKS.length > 0 && (
        <RebelionArchiveStage
          artworks={REBELION_ORIGINAL_ARTWORKS}
          slotRef={slotRef}
          targetIndex={targetIndex}
          onTargetConsumed={handleTargetConsumed}
          onActiveIndexChange={handleActiveIndexChange}
          onRequestEnterArtwork={requestEnterArtwork}
          enteringIndex={enteringIndex}
          isPortalOpen={selectedIndex !== null}
          reducedMotion={reduce}
        />
      )}

      {/* Archivio Artistico section: transparent landing zone where the single 3D rotating rotunda docks seamlessly */}
      <section
        aria-label={ariaLabel ?? "Archivio Artistico"}
        className={cn(
          "pointer-events-none relative overflow-x-clip py-[var(--section-space)] text-foreground",
          className,
        )}
      >
        <div className="pointer-events-auto relative z-[45] mx-auto w-[var(--container)]">
          <Header label={label} title={title} kit={kit} reduce={reduce} />
        </div>

        {/* Exact landing slot where the single Three.js 3D rotating archive locks pixel-for-pixel */}
        <div
          ref={slotRef}
          data-archive-slot
          className="pointer-events-none relative mt-[clamp(1.25rem,3vw,2.5rem)] w-full"
          style={{
            height: `${stageBoxH}px`,
          }}
        >
          {!hasWebGL && activeWork && (
            <FallbackArtworkPreview
              item={activeWork}
              onEnter={() => requestEnterArtwork(activeIndex)}
            />
          )}
        </div>

        {/* Active artwork readout & rotating archive controls */}
        {activeWork && (
          <div className="pointer-events-auto relative z-[45] mx-auto mt-[clamp(0.75rem,2vw,1.5rem)] w-[var(--container)]">
            <div className="flex flex-col gap-[1.25rem] border-t border-border pt-[1.25rem] lg:flex-row lg:items-center lg:justify-between">
              <div className="flex min-w-0 flex-col gap-1.5">
                <p className="font-mono text-[length:var(--text-label)] uppercase tracking-[var(--label-tracking)] text-muted-foreground">
                  {[activeWork.category, activeWork.year, activeWork.dimensions]
                    .filter(Boolean)
                    .join("  ·  ")}
                </p>
                <h3 className="truncate text-[length:clamp(1.375rem,2.4vw,2.25rem)] font-extralight leading-[1.1] tracking-[0.04em] text-foreground">
                  {activeWork.title}
                </h3>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => spinToIndex(activeIndex - 1)}
                    aria-label="Opera precedente"
                    className="flex size-10 items-center justify-center rounded-full border border-border bg-background/70 text-foreground transition-colors duration-300 hover:border-foreground hover:bg-foreground hover:text-background"
                  >
                    <ArrowLeft className="size-4" strokeWidth={1.3} />
                  </button>
                  <button
                    type="button"
                    onClick={() => spinToIndex(activeIndex + 1)}
                    aria-label="Opera successiva"
                    className="flex size-10 items-center justify-center rounded-full border border-border bg-background/70 text-foreground transition-colors duration-300 hover:border-foreground hover:bg-foreground hover:text-background"
                  >
                    <ArrowRight className="size-4" strokeWidth={1.3} />
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => requestEnterArtwork(activeIndex)}
                  className="btn-primary gap-2"
                >
                  <Maximize2 className="size-3.5" strokeWidth={1.4} />
                  <span className="btn-label">Entra nell’opera</span>
                </button>
              </div>
            </div>

            {/* Minimal numbered jump strip for all 13 artworks */}
            <div className="mt-[1.125rem] flex items-center gap-1.5 overflow-x-auto pb-1">
              {items.map((item, idx) => {
                const isCurrent = idx === activeIndex;
                return (
                  <button
                    key={`jump-${item.id ?? idx}`}
                    type="button"
                    onClick={() => spinToIndex(idx)}
                    aria-label={`Mostra ${item.category} — ${item.title}`}
                    className={cn(
                      "shrink-0 border px-2.5 py-1.5 font-mono text-[0.6875rem] uppercase tracking-[0.1em] transition-colors duration-300",
                      isCurrent
                        ? "border-foreground bg-foreground text-background"
                        : "border-border bg-transparent text-muted-foreground hover:border-foreground/60 hover:text-foreground",
                    )}
                  >
                    {item.id ?? String(idx + 1).padStart(2, "0")}
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </section>

      {/* Immersive World-of-the-Artwork Portal */}
      <ArtworkWorldPortal
        items={worldItems}
        selectedIndex={selectedIndex}
        onSelectIndex={handlePortalSelect}
        onClose={handleWorldClose}
        reducedMotion={reduce}
      />
    </>
  );
}
