import { useEffect, useState } from "react";
import { AnimatePresence, motion, useMotionValue, useReducedMotion } from "motion/react";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { Maximize2, X } from "lucide-react";
import HorizontalScrollSection from "@/components/animation/HorizontalScrollSection";
import { MotionMedia } from "@/components/kit/Media";
import { useKitMotion, type KitMotion } from "@/components/kit/kitMotion";
import type { ArtworkCrop } from "@/data/rebelionArtworks";

const cn = (...inputs: ClassValue[]) => twMerge(clsx(inputs));

type Work = {
  id?: string;
  title: string;
  category: string;
  year?: string;
  dimensions?: string;
  technique?: string;
  description?: string;
  quote?: string;
  note?: string;
  imageSrc: string;
  imageAlt?: string;
  contain?: boolean;
  aspectRatio?: number;
  crop?: ArtworkCrop;
  clipPolygon?: [number, number][];
};

function polygonToCss(polygon?: [number, number][]): string | undefined {
  if (!polygon || polygon.length < 3) return undefined;
  return `polygon(${polygon.map(([x, y]) => `${(x * 100).toFixed(2)}% ${(y * 100).toFixed(2)}%`).join(", ")})`;
}

function CroppedArtwork({
  item,
  lazy = true,
  className,
}: {
  item: Work;
  lazy?: boolean;
  className?: string;
}) {
  const ratio = item.aspectRatio ?? 0.75;
  const crop = item.crop;
  const clipPath = polygonToCss(item.clipPolygon);

  if (!crop) {
    return (
      <img
        src={item.imageSrc}
        alt={item.imageAlt ?? item.title}
        loading={lazy ? "lazy" : undefined}
        decoding="async"
        style={{ clipPath }}
        className={cn("block h-auto max-h-full w-auto max-w-full object-contain", className)}
      />
    );
  }

  const visibleW = Math.max(0.05, 1 - crop.left - crop.right);
  const visibleH = Math.max(0.05, 1 - crop.top - crop.bottom);

  return (
    <div
      style={{
        width: `min(100cqw, ${(ratio * 100).toFixed(4)}cqh)`,
        height: `min(100cqh, ${(100 / ratio).toFixed(4)}cqw)`,
        clipPath,
      }}
      className={cn("relative shrink-0 overflow-hidden", className)}
    >
      <MotionMedia
        src={item.imageSrc}
        alt={item.imageAlt ?? item.title}
        loading={lazy ? "lazy" : undefined}
        decoding="async"
        draggable={false}
        style={{
          position: "absolute",
          width: `${(100 / visibleW).toFixed(4)}%`,
          height: `${(100 / visibleH).toFixed(4)}%`,
          left: `${((-crop.left / visibleW) * 100).toFixed(4)}%`,
          top: `${((-crop.top / visibleH) * 100).toFixed(4)}%`,
          maxWidth: "none",
          maxHeight: "none",
        }}
        className="block select-none"
      />
    </div>
  );
}

type GalleryWordPanelsProps = {
  label?: string;
  title?: string;
  items?: Work[];
  ariaLabel?: string;
  className?: string;
};

function Header({ label, title, kit, reduce }: { label: string; title: string; kit: KitMotion; reduce: boolean | null }) {
  const words = title.trim().split(/\s+/).filter(Boolean);
  const steps = Math.max(1, label.length);
  const typed = steps * 0.02;
  return (
    <div className="flex flex-col gap-[0.5rem] lg:flex-row lg:items-end lg:justify-between lg:gap-[var(--gap)]">
      <div className="flex min-w-0 flex-col gap-[0.625rem]">
        {label && (
          <div className="flex items-center gap-[14px] font-mono text-[length:var(--text-label)] uppercase leading-[1.4] tracking-[var(--label-tracking)]">
            <motion.p
              initial={reduce ? false : { clipPath: "inset(0 100% 0 0)" }}
              whileInView={{ clipPath: "inset(0 0% 0 0)" }}
              viewport={{ once: true }}
              transition={{ duration: typed, ease: (t: number) => Math.floor(t * steps) / steps }}
              className="whitespace-nowrap text-muted-foreground"
            >
              {label}
            </motion.p>
          </div>
        )}
        {words.length > 0 && (
          <h2 aria-label={title} className="text-balance text-[length:clamp(1.75rem,3vw,3rem)] font-extralight leading-[1.08] tracking-[0.04em]">
            {words.map((word, i) => (
              <div key={`${word}-${i}`} aria-hidden="true" className="mr-[0.25em] -mb-[0.15em] inline-block overflow-hidden pb-[0.15em] align-top last:mr-0">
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
      <p className="hidden font-mono text-[length:var(--text-label)] uppercase tracking-[var(--label-tracking)] text-muted-foreground lg:block">
        Scorri per sfogliare · Clicca sull’opera per ingrandire
      </p>
    </div>
  );
}

function Panel({
  item,
  index,
  total,
  kit,
  reduce,
  onSelect,
}: {
  item: Work;
  index: number;
  total: number;
  kit: KitMotion;
  reduce: boolean | null;
  onSelect: (work: Work) => void;
}) {
  const number = item.id ?? String(index + 1).padStart(2, "0");
  const count = String(total).padStart(2, "0");
  const ratio = item.aspectRatio ?? 0.78;
  const isLandscape = ratio > 1.05;
  const metaLine = [item.year, item.dimensions].filter(Boolean).join("  |  ");
  const hasMoreOnMobile = Boolean(
    (item.description && item.description.length > 90) || item.quote || item.technique,
  );

  return (
    <article
      data-artwork-id={item.id}
      className="h-[calc(100svh-9.5rem)] w-[100vw] px-[var(--gutter)] lg:h-[calc(100svh-10.5rem)]"
    >
      <div className="mx-auto flex h-full w-[var(--container)] flex-col gap-[0.875rem] border-t border-border/80 py-[clamp(0.75rem,2svh,1.75rem)] lg:grid lg:grid-cols-12 lg:grid-rows-1 lg:items-center lg:gap-[clamp(2rem,4vw,4.5rem)] lg:py-[clamp(1rem,2.5svh,2rem)]">
        <div
          className={cn(
            "relative flex min-h-[55%] w-full flex-1 items-center justify-center lg:h-full lg:min-h-0 lg:flex-none",
            isLandscape ? "lg:col-span-8" : "lg:col-span-7",
          )}
        >
          <button
            type="button"
            onClick={() => onSelect(item)}
            aria-label={`Ingrandisci ${item.category} — ${item.title}`}
            className="group relative flex h-full max-h-full w-full items-center justify-center overflow-hidden bg-transparent text-left outline-none focus-visible:ring-1 focus-visible:ring-foreground"
          >
            <motion.div
              initial={reduce ? false : { opacity: 0, scale: 0.985 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: kit.slow * 0.85, ease: kit.ease }}
              className="relative flex h-full w-full items-center justify-center [container-type:size]"
            >
              <CroppedArtwork item={item} />
            </motion.div>
            <div
              aria-hidden="true"
              className="pointer-events-none absolute bottom-3 right-3 flex items-center gap-1.5 border border-foreground/20 bg-background/80 px-2.5 py-1.5 font-mono text-[0.65rem] uppercase tracking-[var(--label-tracking)] text-foreground opacity-0 backdrop-blur-sm transition-opacity duration-300 group-hover:opacity-100 group-focus-visible:opacity-100"
            >
              <Maximize2 className="size-3" strokeWidth={1.3} />
              <span>Ingrandisci</span>
            </div>
          </button>
        </div>

        <div
          className={cn(
            "flex max-h-[38%] min-h-0 min-w-0 shrink-0 flex-col gap-[0.625rem] overflow-y-auto overscroll-contain lg:h-full lg:max-h-none lg:justify-center lg:gap-[1.5rem] lg:overflow-visible lg:border-l lg:border-border/70 lg:pl-[clamp(1.5rem,3vw,3rem)]",
            isLandscape ? "lg:col-span-4" : "lg:col-span-5",
          )}
        >
          <div className="flex items-center justify-between gap-4 font-mono text-[length:var(--text-label)] font-light uppercase leading-[1.5] tracking-[var(--label-tracking)] text-muted-foreground">
            <p className="truncate">{item.category}</p>
            <p className="shrink-0 whitespace-nowrap">
              {number} / {count}
            </p>
          </div>

          <div className="flex flex-col gap-[0.5rem] lg:gap-[1rem]">
            <h3 className="text-balance text-[length:clamp(1.375rem,2.75vw,3rem)] font-extralight leading-[1.08] tracking-[0.04em] text-foreground [overflow-wrap:anywhere]">
              {item.title}
            </h3>

            {metaLine && (
              <p className="border-b border-border/80 pb-[0.5rem] font-mono text-[length:var(--text-label)] font-light uppercase tracking-[var(--label-tracking)] text-muted-foreground lg:pb-[0.625rem]">
                {metaLine}
              </p>
            )}

            {item.description && (
              <p className="line-clamp-3 max-w-[34rem] text-[length:var(--text-small)] font-light leading-[1.55] text-foreground/90 lg:line-clamp-none lg:text-[length:var(--text-body)] lg:leading-[1.65]">
                {item.description}
              </p>
            )}

            {item.quote && (
              <blockquote className="hidden max-w-[34rem] border-l border-foreground/30 pl-4 text-[length:var(--text-small)] font-light italic leading-[1.55] text-foreground/85 lg:block lg:text-[length:var(--text-body)]">
                {item.quote}
              </blockquote>
            )}

            {item.technique && (
              <p className="hidden max-w-[34rem] text-[length:var(--text-small)] font-light leading-[1.55] text-muted-foreground lg:block">
                {item.technique}
              </p>
            )}

            {item.note && (
              <p className="font-mono text-[0.6875rem] uppercase tracking-[var(--label-tracking)] text-foreground/75">
                ✦ {item.note}
              </p>
            )}

            {hasMoreOnMobile && (
              <button
                type="button"
                onClick={() => onSelect(item)}
                className="mt-0.5 inline-flex self-start font-mono text-[0.6875rem] uppercase tracking-[var(--label-tracking)] text-foreground underline underline-offset-4 lg:hidden"
              >
                Scheda completa
              </button>
            )}
          </div>
        </div>
      </div>
    </article>
  );
}

export default function GalleryWordPanels({
  label = "Opere 01–13 / Archivio",
  title = "Archivio Artistico",
  items = [],
  ariaLabel,
  className,
}: GalleryWordPanelsProps) {
  const reduce = useReducedMotion();
  const kit = useKitMotion();
  const x = useMotionValue(0);
  const [selected, setSelected] = useState<Work | null>(null);

  useEffect(() => {
    if (!selected) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setSelected(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [selected]);

  return (
    <section
      aria-label={ariaLabel ?? "Archivio Artistico"}
      className={cn("relative overflow-x-clip bg-background text-foreground", className)}
    >
      <HorizontalScrollSection
        compact
        progress
        x={x}
        header={<Header label={label} title={title} kit={kit} reduce={reduce} />}
        headerClassName="w-[var(--container)] max-w-none px-0 pt-[clamp(3.75rem,7svh,5rem)]"
        bodyClassName="mt-[clamp(0.5rem,1.5svh,1.25rem)]"
        trackClassName="gap-0 px-0 md:gap-0"
        className="py-0"
      >
        {items.map((item, index) => (
          <Panel
            key={item.id ?? item.title}
            item={item}
            index={index}
            total={items.length}
            kit={kit}
            reduce={reduce}
            onSelect={setSelected}
          />
        ))}
      </HorizontalScrollSection>

      <AnimatePresence>
        {selected && (
          <motion.div
            key="artwork-lightbox"
            role="dialog"
            aria-modal="true"
            aria-label={`${selected.category} — ${selected.title}`}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: reduce ? 0 : 0.3 }}
            onClick={() => setSelected(null)}
            className="fixed inset-0 z-[90] flex flex-col items-center justify-start overflow-y-auto bg-background p-[clamp(1rem,3vw,2.5rem)] lg:justify-center"
          >
            <button
              type="button"
              onClick={() => setSelected(null)}
              aria-label="Chiudi visualizzazione opera"
              className="fixed right-[clamp(1rem,3vw,2rem)] top-[clamp(1rem,3vw,2rem)] z-10 flex size-11 items-center justify-center rounded-full border border-foreground/25 bg-background text-foreground transition-colors duration-300 hover:bg-foreground hover:text-background"
            >
              <X className="size-4" strokeWidth={1.3} />
            </button>

            <div
              onClick={(event) => event.stopPropagation()}
              className="my-auto flex w-full max-w-[1400px] flex-col items-center justify-center gap-5 py-10 lg:py-0"
            >
              <div className="flex h-[56svh] w-full items-center justify-center [container-type:size] lg:h-[70svh]">
                <CroppedArtwork item={selected} lazy={false} />
              </div>

              <div className="flex max-w-[44rem] flex-col items-center gap-2.5 text-center">
                <p className="font-mono text-[length:var(--text-label)] uppercase tracking-[var(--label-tracking)] text-muted-foreground">
                  {[selected.category, selected.year, selected.dimensions].filter(Boolean).join("  |  ")}
                </p>
                <h3 className="text-[length:var(--text-h3)] font-extralight leading-[1.1] tracking-[0.04em] text-foreground">
                  {selected.title}
                </h3>
                {selected.description && (
                  <p className="text-[length:var(--text-small)] font-light leading-[1.6] text-foreground/90 lg:text-[length:var(--text-body)]">
                    {selected.description}
                  </p>
                )}
                {selected.quote && (
                  <blockquote className="max-w-[38rem] border-l border-foreground/30 pl-4 text-left text-[length:var(--text-small)] font-light italic leading-[1.55] text-foreground/85 lg:text-center lg:border-l-0 lg:pl-0">
                    {selected.quote}
                  </blockquote>
                )}
                {selected.technique && (
                  <p className="text-[length:var(--text-small)] font-light leading-[1.55] text-muted-foreground">
                    {selected.technique}
                  </p>
                )}
                {selected.note && (
                  <p className="font-mono text-[0.6875rem] uppercase tracking-[var(--label-tracking)] text-foreground/75">
                    ✦ {selected.note}
                  </p>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
