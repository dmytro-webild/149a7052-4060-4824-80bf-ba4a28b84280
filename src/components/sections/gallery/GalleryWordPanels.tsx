"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
} from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { ArrowLeft, ArrowRight, Maximize2, Minimize2, X } from "lucide-react";
import Media from "@/components/kit/Media";
import { useKitMotion, type KitMotion } from "@/components/kit/kitMotion";
import type { ArtworkCrop } from "@/data/rebelionArtworks";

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
};

type GalleryWordPanelsProps = {
  label?: string;
  title?: string;
  items?: Work[];
  ariaLabel?: string;
  className?: string;
};

function FlatArtworkFrame({
  item,
  eager = false,
  className,
  shadow = true,
}: {
  item: Work;
  eager?: boolean;
  className?: string;
  shadow?: boolean;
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
        filter: shadow ? "drop-shadow(0 20px 32px rgba(23, 22, 20, 0.2))" : undefined,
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
      <p className="max-w-[24rem] font-mono text-[length:var(--text-label)] uppercase leading-[1.5] tracking-[var(--label-tracking)] text-muted-foreground lg:text-right">
        Trascina per ruotare · Clicca su un’opera per entrare nel suo mondo
      </p>
    </div>
  );
}

function clamp01(value: number): number {
  return Math.min(1, Math.max(0, value));
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function smoothstep(t: number): number {
  const c = clamp01(t);
  return c * c * (3 - 2 * c);
}

function normalizeDeg(deg: number): number {
  const m = deg % 360;
  return m < 0 ? m + 360 : m;
}

function signedAngleDiff(angleDeg: number, targetDeg: number): number {
  let diff = ((angleDeg - targetDeg + 180) % 360) - 180;
  if (diff < -180) diff += 360;
  return diff;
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
  const overlayRef = useRef<HTMLDivElement>(null);
  const stagePosRef = useRef<HTMLDivElement>(null);
  const shadowRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const count = items.length;
  const stepDeg = count > 0 ? 360 / count : 360;

  // Rotation & scroll-choreography state stored in refs for silky 60fps updates
  const rotRef = useRef(0);
  const targetRotRef = useRef<number | null>(null);
  const velRef = useRef(0);
  const lastScrollPRef = useRef<number | null>(null);
  const draggingRef = useRef(false);
  const dragStartXRef = useRef(0);
  const dragLastXRef = useRef(0);
  const dragLastTRef = useRef(0);
  const dragMovedRef = useRef(false);
  const resetDragTimerRef = useRef<number | null>(null);
  const hoveredRef = useRef(false);
  const interactiveModeRef = useRef<"archive" | "hero" | "none">("hero");
  const isCompactRef = useRef(false);

  const [viewportWidth, setViewportWidth] = useState(
    typeof window !== "undefined" ? window.innerWidth : 1280,
  );
  const [activeIndex, setActiveIndex] = useState(0);
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const [zoomedIn, setZoomedIn] = useState(false);

  const activeIndexRef = useRef(0);
  const selectedIndexRef = useRef<number | null>(null);
  useEffect(() => {
    selectedIndexRef.current = selectedIndex;
    if (selectedIndex === null) setZoomedIn(false);
  }, [selectedIndex]);

  // Measure viewport so the single ring fits gracefully from phone to desktop
  useEffect(() => {
    const update = () => {
      const w = Math.max(320, window.innerWidth);
      setViewportWidth(w);
      isCompactRef.current = w < 880;
    };
    update();
    window.addEventListener("resize", update, { passive: true });
    return () => window.removeEventListener("resize", update);
  }, []);

  const isCompact = viewportWidth < 880;
  const baseCardHeight = isCompact
    ? Math.min(245, Math.max(185, viewportWidth * 0.52))
    : Math.min(350, Math.max(260, viewportWidth * 0.255));
  const stageBoxH = Math.round(baseCardHeight * 1.48);
  const stageBoxW = Math.min(viewportWidth, isCompact ? viewportWidth : 1440);
  const ringRadius = useMemo(() => {
    if (count <= 2) return isCompact ? 180 : 320;
    const avgChord = isCompact ? baseCardHeight * 0.78 : baseCardHeight * 0.88;
    const minRadius = isCompact ? 275 : 460;
    const computed = avgChord / (2 * Math.sin(Math.PI / count));
    return Math.max(minRadius, computed);
  }, [count, baseCardHeight, isCompact]);

  // Unified 60fps loop: morphs the single rotating ring smoothly from Hero -> Manifesto -> Archive
  useEffect(() => {
    if (count === 0) return;
    let rafId = 0;
    let lastTime = performance.now();

    const applyCardAndRingState = (rotDeg: number, tiltXDeg: number, pointerMode: "archive" | "hero" | "none") => {
      const ring = ringRef.current;
      if (ring) {
        ring.style.transform = `translateZ(-${ringRadius.toFixed(1)}px) rotateX(${tiltXDeg.toFixed(3)}deg) rotateY(${rotDeg.toFixed(3)}deg)`;
      }

      let bestIdx = 0;
      let bestAbs = Infinity;

      for (let i = 0; i < count; i += 1) {
        const cardAngle = i * stepDeg;
        const diff = signedAngleDiff(cardAngle + rotDeg, 0);
        const absDiff = Math.abs(diff);
        if (absDiff < bestAbs) {
          bestAbs = absDiff;
          bestIdx = i;
        }
        const card = cardRefs.current[i];
        if (!card) continue;
        const frontness = Math.max(0, Math.cos((diff * Math.PI) / 180));
        const opacity = 0.2 + frontness * 0.8;
        card.style.opacity = opacity.toFixed(3);
        card.style.zIndex = String(Math.round(frontness * 100));
        card.style.filter = `brightness(${(0.86 + frontness * 0.14).toFixed(3)})`;
        card.style.pointerEvents =
          pointerMode === "archive" || (pointerMode === "hero" && frontness > 0.15)
            ? "auto"
            : "none";
      }

      if (bestIdx !== activeIndexRef.current) {
        activeIndexRef.current = bestIdx;
        setActiveIndex(bestIdx);
      }
    };

    const tick = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;

      const overlay = overlayRef.current;
      const stagePos = stagePosRef.current;
      const shadow = shadowRef.current;
      const slot = slotRef.current;
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const compact = vw < 880;
      const scrollY = window.scrollY;

      let rawP = 0;
      let slotCenterX = vw * 0.5;
      let slotCenterY = vh * 0.5;
      let slotBottom = vh;

      if (slot) {
        const rect = slot.getBoundingClientRect();
        slotCenterX = rect.left + rect.width / 2;
        slotCenterY = rect.top + rect.height / 2;
        slotBottom = rect.bottom;
        const slotCenterDocY = slotCenterY + scrollY;
        const landViewportY = vh * 0.5;
        const landScrollY = Math.max(1, slotCenterDocY - landViewportY);
        rawP = clamp01(scrollY / landScrollY);
      }

      // Apply smooth scroll-linked swirl only while transitioning between Hero and Archive
      if (lastScrollPRef.current === null) {
        lastScrollPRef.current = rawP;
      } else {
        const deltaP = rawP - lastScrollPRef.current;
        lastScrollPRef.current = rawP;
        if (!reduce && !draggingRef.current && selectedIndexRef.current === null && Math.abs(deltaP) > 0.0001) {
          rotRef.current -= deltaP * 145;
        }
      }

      const offscreenAbove = rawP >= 0.999 && slotBottom < -180;
      const visible = !offscreenAbove;

      if (overlay) {
        overlay.style.visibility = visible ? "visible" : "hidden";
      }

      // Update rotation angle when visible and modal closed
      if (visible && !draggingRef.current && selectedIndexRef.current === null) {
        if (targetRotRef.current !== null) {
          const diff = targetRotRef.current - rotRef.current;
          if (Math.abs(diff) < 0.08) {
            rotRef.current = targetRotRef.current;
            targetRotRef.current = null;
          } else {
            rotRef.current += diff * Math.min(1, dt * 7.5);
          }
        } else if (Math.abs(velRef.current) > 0.25) {
          rotRef.current += velRef.current * dt;
          velRef.current *= Math.pow(0.06, dt);
        } else if (!hoveredRef.current && !reduce) {
          velRef.current = 0;
          rotRef.current -= (rawP < 0.5 ? 4.4 : 5.2) * dt;
        }
      }

      const easeP = smoothstep(rawP);
      const heroX = compact ? vw * 0.5 : vw * 0.735;
      const heroY = compact ? vh * 0.79 : vh * 0.5;
      const heroScale = compact ? 0.68 : 0.62;
      const heroTiltX = compact ? -5 : -7;

      const x = rawP < 0.999 ? lerp(heroX, slotCenterX, easeP) : slotCenterX;
      const y = rawP < 0.999 ? lerp(heroY, vh * 0.5, easeP) : slotCenterY;
      const scale = lerp(heroScale, 1, easeP);
      const tiltX = lerp(heroTiltX, 0, easeP);

      // Soften slightly only while passing behind the Manifesto glass card so text stays crisp
      let manifestoDim = 0;
      if (rawP > 0.02 && rawP < 0.96) {
        const aboutGlass = document.querySelector<HTMLElement>("#about .kit-glass");
        if (aboutGlass) {
          const aRect = aboutGlass.getBoundingClientRect();
          const aCenterY = aRect.top + aRect.height / 2;
          const dist = Math.abs(aCenterY - y);
          const halfSpan = aRect.height * 0.52 + 120;
          manifestoDim = clamp01(1 - dist / halfSpan);
        }
      }
      const stageOpacity = 1 - manifestoDim * 0.52;

      // Determine interactivity zone
      let pointerMode: "archive" | "hero" | "none" = "none";
      if (selectedIndexRef.current === null && visible) {
        if (rawP >= 0.76) {
          pointerMode = "archive";
        } else if (!compact && rawP <= 0.1) {
          pointerMode = "hero";
        }
      }
      if (pointerMode === "none" && !draggingRef.current) {
        hoveredRef.current = false;
      }
      interactiveModeRef.current = pointerMode;

      if (stagePos) {
        stagePos.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) scale(${scale.toFixed(4)})`;
        stagePos.style.opacity = stageOpacity.toFixed(3);
        stagePos.style.pointerEvents = pointerMode === "archive" ? "auto" : "none";
        stagePos.style.cursor =
          pointerMode === "archive" ? (draggingRef.current ? "grabbing" : "grab") : "default";
      }

      if (shadow) {
        shadow.style.opacity = (smoothstep((easeP - 0.5) / 0.5) * 0.42).toFixed(3);
      }

      if (visible) {
        applyCardAndRingState(rotRef.current, tiltX, pointerMode);
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [count, stepDeg, ringRadius, reduce]);

  // Lock body scroll & keyboard navigation when inside an artwork's world
  useEffect(() => {
    if (selectedIndex === null) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setSelectedIndex(null);
      } else if (event.key === "ArrowRight") {
        setZoomedIn(false);
        setSelectedIndex((prev) => {
          if (prev === null) return null;
          const next = (prev + 1) % count;
          const desired = -next * stepDeg;
          const currentNorm = normalizeDeg(rotRef.current);
          let delta = normalizeDeg(desired) - currentNorm;
          if (delta > 180) delta -= 360;
          if (delta < -180) delta += 360;
          targetRotRef.current = rotRef.current + delta;
          return next;
        });
      } else if (event.key === "ArrowLeft") {
        setZoomedIn(false);
        setSelectedIndex((prev) => {
          if (prev === null) return null;
          const next = (prev - 1 + count) % count;
          const desired = -next * stepDeg;
          const currentNorm = normalizeDeg(rotRef.current);
          let delta = normalizeDeg(desired) - currentNorm;
          if (delta > 180) delta -= 360;
          if (delta < -180) delta += 360;
          targetRotRef.current = rotRef.current + delta;
          return next;
        });
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [selectedIndex, count, stepDeg]);

  const spinToIndex = useCallback(
    (index: number) => {
      if (count === 0) return;
      const normalized = ((index % count) + count) % count;
      const desired = -normalized * stepDeg;
      const currentNorm = normalizeDeg(rotRef.current);
      const desiredNorm = normalizeDeg(desired);
      let delta = desiredNorm - currentNorm;
      if (delta > 180) delta -= 360;
      if (delta < -180) delta += 360;
      velRef.current = 0;
      targetRotRef.current = rotRef.current + delta;
    },
    [count, stepDeg],
  );

  const clearResetDragTimer = useCallback(() => {
    if (resetDragTimerRef.current !== null) {
      window.clearTimeout(resetDragTimerRef.current);
      resetDragTimerRef.current = null;
    }
  }, []);

  useEffect(() => clearResetDragTimer, [clearResetDragTimer]);

  useEffect(() => {
    const onWindowPointerUp = () => {
      if (!draggingRef.current) return;
      draggingRef.current = false;
      clearResetDragTimer();
      if (dragMovedRef.current) {
        resetDragTimerRef.current = window.setTimeout(() => {
          dragMovedRef.current = false;
          resetDragTimerRef.current = null;
        }, 0);
      }
    };
    window.addEventListener("pointerup", onWindowPointerUp);
    window.addEventListener("pointercancel", onWindowPointerUp);
    return () => {
      window.removeEventListener("pointerup", onWindowPointerUp);
      window.removeEventListener("pointercancel", onWindowPointerUp);
    };
  }, [clearResetDragTimer]);

  const handlePointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (selectedIndex !== null || interactiveModeRef.current !== "archive") return;
    clearResetDragTimer();
    draggingRef.current = true;
    dragMovedRef.current = false;
    targetRotRef.current = null;
    velRef.current = 0;
    dragStartXRef.current = event.clientX;
    dragLastXRef.current = event.clientX;
    dragLastTRef.current = performance.now();
  };

  const handlePointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current) return;
    const dx = event.clientX - dragLastXRef.current;
    const totalDx = event.clientX - dragStartXRef.current;
    if (Math.abs(totalDx) > 8) {
      dragMovedRef.current = true;
    }
    const now = performance.now();
    const dt = Math.max(0.008, (now - dragLastTRef.current) / 1000);
    const sensitivity = isCompactRef.current ? 0.24 : 0.16;
    rotRef.current += dx * sensitivity;
    velRef.current = (dx * sensitivity) / dt;
    dragLastXRef.current = event.clientX;
    dragLastTRef.current = now;
  };

  const handlePointerUp = () => {
    draggingRef.current = false;
    clearResetDragTimer();
    if (dragMovedRef.current) {
      resetDragTimerRef.current = window.setTimeout(() => {
        dragMovedRef.current = false;
        resetDragTimerRef.current = null;
      }, 0);
    }
  };

  const openArtworkWorld = (index: number) => {
    clearResetDragTimer();
    dragMovedRef.current = false;
    spinToIndex(index);
    setZoomedIn(false);
    setSelectedIndex(index);
  };

  const handleCardClick = (index: number) => {
    if (dragMovedRef.current) {
      clearResetDragTimer();
      dragMovedRef.current = false;
      return;
    }
    openArtworkWorld(index);
  };

  const activeWork = items[activeIndex] ?? items[0];
  const selectedWork = selectedIndex !== null ? items[selectedIndex] : null;
  const accentColor = selectedWork?.accentHex ?? "#171614";
  const selectedMeta = selectedWork
    ? [selectedWork.category, selectedWork.year, selectedWork.dimensions].filter(Boolean).join("  ·  ")
    : "";

  const storyText = selectedWork?.meaning || selectedWork?.description;
  const showShortSummary =
    Boolean(selectedWork?.shortSummary) &&
    selectedWork?.shortSummary !== storyText &&
    Boolean(selectedWork?.meaning);

  return (
    <>
      {/* Single unified 3D rotating artwork ring: floats in Hero, glides smoothly on scroll, and becomes the Archivio Artistico */}
      <div
        ref={overlayRef}
        aria-label="Galleria rotante delle opere REBELION"
        className="pointer-events-none fixed inset-0 z-[38] overflow-hidden"
      >
        <div
          ref={stagePosRef}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          onPointerLeave={() => {
            hoveredRef.current = false;
            handlePointerUp();
          }}
          onPointerEnter={() => {
            hoveredRef.current = true;
          }}
          className="absolute left-0 top-0 select-none"
          style={{
            width: `${stageBoxW}px`,
            height: `${stageBoxH}px`,
            marginLeft: `${-stageBoxW / 2}px`,
            marginTop: `${-stageBoxH / 2}px`,
            perspective: isCompact ? "1050px" : "1550px",
            perspectiveOrigin: "50% 48%",
            transformOrigin: "50% 50%",
            touchAction: "pan-y",
            willChange: "transform, opacity",
          }}
        >
          {/* Subtle studio wall floor shadow beneath the floating archive */}
          <div
            ref={shadowRef}
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-[12%] bottom-[6%] h-[2.5rem] rounded-full opacity-0 blur-2xl"
            style={{
              background: "radial-gradient(ellipse at 50% 50%, rgba(23,22,20,0.24) 0%, transparent 72%)",
            }}
          />

          <div
            ref={ringRef}
            className="relative h-full w-full"
            style={{
              transformStyle: "preserve-3d",
              transform: `translateZ(-${ringRadius.toFixed(1)}px) rotateX(0deg) rotateY(0deg)`,
            }}
          >
            {items.map((item, index) => {
              const angle = index * stepDeg;
              const ratio = item.aspectRatio ?? 0.76;
              const isLandscape = ratio > 1.05;
              const h = isLandscape ? baseCardHeight * 0.8 : baseCardHeight;
              const w = h * ratio;
              const yShift = ((index % 3) - 1) * (isCompact ? 8 : 14);

              return (
                <button
                  key={item.id ?? item.title}
                  ref={(el) => {
                    cardRefs.current[index] = el;
                  }}
                  type="button"
                  onClick={() => handleCardClick(index)}
                  onPointerEnter={() => {
                    hoveredRef.current = true;
                  }}
                  onPointerLeave={() => {
                    if (interactiveModeRef.current === "hero") {
                      hoveredRef.current = false;
                    }
                  }}
                  aria-label={`Entra nel mondo di ${item.category} — ${item.title}`}
                  className="group absolute left-1/2 top-1/2 cursor-pointer border-0 bg-transparent p-0 outline-none focus-visible:ring-1 focus-visible:ring-foreground"
                  style={{
                    width: `${w.toFixed(1)}px`,
                    height: `${h.toFixed(1)}px`,
                    transform: `translate(-50%, -50%) rotateY(${angle.toFixed(3)}deg) translateZ(${ringRadius.toFixed(1)}px) translateY(${yShift}px)`,
                    backfaceVisibility: "hidden",
                    WebkitBackfaceVisibility: "hidden",
                  }}
                >
                  <div className="relative h-full w-full transition-transform duration-500 ease-[cubic-bezier(0.19,1,0.22,1)] group-hover:scale-[1.045]">
                    <FlatArtworkFrame item={item} eager={index < 6} className="h-full w-full" />
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Archivio Artistico section: transparent landing zone where the single rotating ring docks seamlessly */}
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

        {/* Exact landing slot where the single rotating ring locks pixel-for-pixel */}
        <div
          ref={slotRef}
          data-archive-slot
          aria-hidden="true"
          className="pointer-events-none relative mt-[clamp(1.25rem,3vw,2.5rem)] w-full"
          style={{
            height: `${stageBoxH}px`,
          }}
        />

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
                  onClick={() => openArtworkWorld(activeIndex)}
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

      {/* Zoom-Into-Its-World Fullscreen Modal */}
      <AnimatePresence>
        {selectedWork && selectedIndex !== null && (
          <motion.div
            key="artwork-world-portal"
            role="dialog"
            aria-modal="true"
            aria-label={`${selectedWork.category} — ${selectedWork.title}`}
            data-lenis-prevent
            initial={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.88 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={reduce ? { opacity: 0 } : { opacity: 0, scale: 1.06 }}
            transition={{ duration: reduce ? 0 : 0.65, ease: [0.19, 1, 0.22, 1] }}
            className="rebelion-canvas-surface fixed inset-0 z-[95] overflow-y-auto overscroll-contain text-foreground"
          >
            {/* Symbolic world ambient wash derived from the artwork's dominant color */}
            <div
              aria-hidden="true"
              className="pointer-events-none fixed inset-0 transition-colors duration-700"
              style={{
                background: `radial-gradient(ellipse 72% 68% at 28% 48%, color-mix(in srgb, ${accentColor} 18%, transparent) 0%, transparent 72%), radial-gradient(ellipse 56% 52% at 88% 82%, color-mix(in srgb, ${accentColor} 12%, transparent) 0%, transparent 70%)`,
              }}
            />

            {/* Giant subtle archival numeral in the world background */}
            <div
              aria-hidden="true"
              className="pointer-events-none fixed -bottom-10 right-[4vw] select-none font-[family-name:var(--font-heading)] text-[clamp(8rem,24vw,22rem)] font-extralight leading-none tracking-[-0.04em] opacity-[0.045]"
              style={{ color: accentColor }}
            >
              {selectedWork.id ?? String(selectedIndex + 1).padStart(2, "0")}
            </div>

            {/* Top bar inside the painting's world */}
            <div className="sticky top-0 z-30 flex items-center justify-between border-b border-foreground/10 bg-background/72 px-[var(--gutter)] py-4 backdrop-blur-md">
              <div className="flex min-w-0 items-center gap-3 font-mono text-[length:var(--text-label)] uppercase tracking-[var(--label-tracking)]">
                <span
                  aria-hidden="true"
                  className="size-2.5 shrink-0 rounded-full"
                  style={{ backgroundColor: accentColor }}
                />
                <span className="truncate text-foreground">{selectedWork.category}</span>
                <span className="hidden text-muted-foreground sm:inline">
                  {String(selectedIndex + 1).padStart(2, "0")} / {String(count).padStart(2, "0")}
                </span>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setZoomedIn(false);
                    const nextIdx = (selectedIndex - 1 + count) % count;
                    spinToIndex(nextIdx);
                    setSelectedIndex(nextIdx);
                  }}
                  aria-label="Opera precedente"
                  className="flex size-10 items-center justify-center rounded-full border border-foreground/20 bg-background/70 text-foreground transition-colors duration-300 hover:bg-foreground hover:text-background"
                >
                  <ArrowLeft className="size-4" strokeWidth={1.3} />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setZoomedIn(false);
                    const nextIdx = (selectedIndex + 1) % count;
                    spinToIndex(nextIdx);
                    setSelectedIndex(nextIdx);
                  }}
                  aria-label="Opera successiva"
                  className="flex size-10 items-center justify-center rounded-full border border-foreground/20 bg-background/70 text-foreground transition-colors duration-300 hover:bg-foreground hover:text-background"
                >
                  <ArrowRight className="size-4" strokeWidth={1.3} />
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedIndex(null)}
                  aria-label="Chiudi e torna alla galleria"
                  className="ml-1 flex h-10 items-center gap-2 rounded-full border border-foreground bg-foreground px-4 font-mono text-[0.6875rem] uppercase tracking-[var(--label-tracking)] text-background transition-colors duration-300 hover:bg-transparent hover:text-foreground"
                >
                  <X className="size-3.5" strokeWidth={1.5} />
                  <span className="hidden sm:inline">Chiudi</span>
                </button>
              </div>
            </div>

            {/* World interior: zooming artwork stage + full archival sheet */}
            <AnimatePresence mode="wait">
              <motion.div
                key={`world-${selectedWork.id ?? selectedIndex}`}
                initial={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.94 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={reduce ? { opacity: 0 } : { opacity: 0, scale: 1.03 }}
                transition={{ duration: reduce ? 0 : 0.45, ease: [0.19, 1, 0.22, 1] }}
                className="relative z-10 mx-auto grid w-[var(--container)] grid-cols-1 gap-[clamp(1.75rem,4vw,4rem)] py-[clamp(1.5rem,4svh,3.5rem)] lg:min-h-[calc(100svh-4.75rem)] lg:grid-cols-12 lg:items-center"
              >
                {/* Artwork column */}
                <div className="flex flex-col items-center justify-center gap-4 lg:col-span-7">
                  <button
                    type="button"
                    onClick={() => setZoomedIn((z) => !z)}
                    aria-label={zoomedIn ? "Riduci zoom opera" : "Ingrandisci dettagli opera"}
                    className={cn(
                      "group relative flex w-full items-center justify-center border-0 bg-transparent p-0 outline-none focus-visible:ring-1 focus-visible:ring-foreground",
                      zoomedIn ? "cursor-zoom-out" : "cursor-zoom-in",
                    )}
                    style={{
                      height: zoomedIn ? "78svh" : "clamp(46svh, 66svh, 74svh)",
                    }}
                  >
                    <motion.div
                      animate={{ scale: zoomedIn ? 1.08 : 1 }}
                      transition={{ duration: reduce ? 0 : 0.55, ease: [0.19, 1, 0.22, 1] }}
                      className="flex h-full w-full items-center justify-center [container-type:size]"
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
                    className="inline-flex items-center gap-2 font-mono text-[0.6875rem] uppercase tracking-[var(--label-tracking)] text-muted-foreground transition-colors duration-300 hover:text-foreground"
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

                {/* Archival sheet column */}
                <div className="flex flex-col gap-[clamp(1.25rem,2.4vw,1.875rem)] border-t border-foreground/15 pt-[1.5rem] lg:col-span-5 lg:border-l lg:border-t-0 lg:pl-[clamp(1.75rem,3.5vw,3rem)] lg:pt-0">
                  <div className="flex flex-col gap-2">
                    <p className="font-mono text-[length:var(--text-label)] uppercase tracking-[var(--label-tracking)] text-muted-foreground">
                      {selectedMeta}
                    </p>
                    <h3 className="text-balance text-[length:var(--text-h2)] font-extralight leading-[1.06] tracking-[0.04em] text-foreground">
                      {selectedWork.title}
                    </h3>
                  </div>

                  {selectedWork.quote && (
                    <blockquote
                      className="border-l-2 pl-4 text-[length:var(--text-body)] font-light italic leading-[1.6] text-foreground/90"
                      style={{ borderColor: accentColor }}
                    >
                      {selectedWork.quote}
                    </blockquote>
                  )}

                  {selectedWork.dimensions && (
                    <div className="flex flex-col gap-1 border-t border-foreground/12 pt-4">
                      <p className="font-mono text-[0.6875rem] uppercase tracking-[var(--label-tracking)] text-muted-foreground">
                        Dimensioni (H × L × P)
                      </p>
                      <p className="text-[length:var(--text-body)] font-light text-foreground">
                        {selectedWork.dimensions}
                      </p>
                    </div>
                  )}

                  {selectedWork.technique && (
                    <div className="flex flex-col gap-1 border-t border-foreground/12 pt-4">
                      <p className="font-mono text-[0.6875rem] uppercase tracking-[var(--label-tracking)] text-muted-foreground">
                        Tecnica e materiali
                      </p>
                      <p className="text-[length:var(--text-small)] font-light leading-[1.65] text-foreground/90 lg:text-[length:var(--text-body)]">
                        {selectedWork.technique}
                      </p>
                    </div>
                  )}

                  {selectedWork.howMade && (
                    <div className="flex flex-col gap-1 border-t border-foreground/12 pt-4">
                      <p className="font-mono text-[0.6875rem] uppercase tracking-[var(--label-tracking)] text-muted-foreground">
                        Come è stata realizzata
                      </p>
                      <p className="text-[length:var(--text-small)] font-light leading-[1.65] text-foreground/90 lg:text-[length:var(--text-body)]">
                        {selectedWork.howMade}
                      </p>
                    </div>
                  )}

                  {storyText && (
                    <div className="flex flex-col gap-1 border-t border-foreground/12 pt-4">
                      <p className="font-mono text-[0.6875rem] uppercase tracking-[var(--label-tracking)] text-muted-foreground">
                        {selectedWork.meaning ? "Significato dichiarato dall’autore" : "Descrizione"}
                      </p>
                      <p className="text-[length:var(--text-small)] font-light leading-[1.68] text-foreground/90 lg:text-[length:var(--text-body)]">
                        {storyText}
                      </p>
                    </div>
                  )}

                  {showShortSummary && selectedWork.shortSummary && (
                    <div className="flex flex-col gap-1 border-t border-foreground/12 pt-4">
                      <p className="font-mono text-[0.6875rem] uppercase tracking-[var(--label-tracking)] text-muted-foreground">
                        Presentazione breve
                      </p>
                      <p className="text-[length:var(--text-small)] font-light leading-[1.6] text-foreground/80">
                        {selectedWork.shortSummary}
                      </p>
                    </div>
                  )}

                  {selectedWork.note && (
                    <p className="border-t border-foreground/12 pt-4 font-mono text-[0.6875rem] uppercase tracking-[var(--label-tracking)] text-foreground/85">
                      ✦ {selectedWork.note}
                    </p>
                  )}

                  {selectedWork.materialsNote && (
                    <p className="text-[0.75rem] font-light italic leading-[1.5] text-muted-foreground">
                      Nota d’archivio: {selectedWork.materialsNote}
                    </p>
                  )}
                </div>
              </motion.div>
            </AnimatePresence>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
