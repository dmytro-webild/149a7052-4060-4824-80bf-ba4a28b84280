import { motion, useReducedMotion } from "motion/react";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { useKitMotion } from "@/components/kit/kitMotion";

const cn = (...inputs: ClassValue[]) => twMerge(clsx(inputs));

type Fact = {
  label: string;
  value: string;
};

type AuthorAnonymousSectionProps = {
  tag?: string;
  title?: string;
  subtitle?: string;
  logoSrc?: string;
  originParagraphs?: string[];
  bioParagraphs?: string[];
  keywords?: string[];
  facts?: Fact[];
  ariaLabel?: string;
  className?: string;
};

function MysteriousSilhouette({ logoSrc }: { logoSrc?: string }) {
  return (
    <div className="rebelion-canvas-surface relative flex aspect-[3/4] w-full flex-col items-center justify-end overflow-hidden border border-foreground/15">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse 68% 58% at 50% 34%, color-mix(in srgb, var(--foreground) 14%, transparent) 0%, color-mix(in srgb, var(--foreground) 4%, transparent) 46%, transparent 78%)",
        }}
      />

      <svg
        viewBox="0 0 360 480"
        fill="none"
        role="img"
        aria-label="Sagoma misteriosa anonima con punto interrogativo"
        className="relative z-10 h-full w-full"
      >
        <defs>
          <linearGradient id="rebelion-silhouette-fill" x1="180" y1="88" x2="180" y2="480" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="var(--background)" />
            <stop offset="100%" stopColor="var(--deep)" />
          </linearGradient>
          <linearGradient id="rebelion-silhouette-rim" x1="180" y1="78" x2="180" y2="420" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="var(--foreground)" stopOpacity="0.48" />
            <stop offset="55%" stopColor="var(--foreground)" stopOpacity="0.18" />
            <stop offset="100%" stopColor="var(--foreground)" stopOpacity="0.04" />
          </linearGradient>
        </defs>

        <circle
          cx="180"
          cy="176"
          r="98"
          stroke="var(--foreground)"
          strokeOpacity="0.08"
          strokeWidth="1"
          strokeDasharray="3 7"
        />

        <path
          d="M180 96 C222 96 248 130 248 176 C248 214 231 247 210 264 L214 294 C264 312 318 338 342 404 L356 480 L4 480 L18 404 C42 338 96 312 146 294 L150 264 C129 247 112 214 112 176 C112 130 138 96 180 96 Z"
          fill="url(#rebelion-silhouette-fill)"
          stroke="url(#rebelion-silhouette-rim)"
          strokeWidth="1.25"
        />

        <text
          x="180"
          y="214"
          textAnchor="middle"
          fill="var(--foreground)"
          fillOpacity="0.92"
          fontFamily="var(--font-heading)"
          fontSize="126"
          fontWeight="200"
          letterSpacing="0.04em"
        >
          ?
        </text>
      </svg>

      <div className="absolute inset-x-0 bottom-0 z-20 flex items-center justify-between border-t border-foreground/10 bg-background/80 px-4 py-3 font-mono text-[0.6875rem] uppercase tracking-[var(--label-tracking)] backdrop-blur-sm">
        <span className="flex items-center gap-2 text-foreground">
          {logoSrc && (
            <img
              src={logoSrc}
              alt=""
              aria-hidden="true"
              loading="lazy"
              decoding="async"
              className="h-[1.25rem] w-auto shrink-0 object-contain opacity-90"
            />
          )}
          <span>REBELION</span>
        </span>
        <span className="text-muted-foreground">Identità anonima</span>
      </div>
    </div>
  );
}

export default function AuthorAnonymousSection({
  tag = "03 / L'AUTORE",
  title = "L’autore",
  subtitle = "Identità anonima — REBELION",
  logoSrc,
  originParagraphs = [],
  bioParagraphs = [],
  keywords = [],
  facts = [],
  ariaLabel,
  className,
}: AuthorAnonymousSectionProps) {
  const reduce = useReducedMotion() ?? false;
  const kit = useKitMotion();
  const labelSteps = Math.max(1, tag.length);

  return (
    <section
      aria-label={ariaLabel ?? title}
      className={cn("relative overflow-x-clip py-[var(--section-space)] text-foreground", className)}
    >
      <div className="kit-glass mx-auto w-[var(--container)] p-[1.375rem] lg:p-[clamp(2rem,3.5vw,3.5rem)]">
        <div className="flex flex-col gap-[0.875rem]">
          <motion.p
            initial={reduce ? false : { clipPath: "inset(0% 100% 0% 0%)" }}
            whileInView={{ clipPath: "inset(0% 0% 0% 0%)" }}
            viewport={{ once: true }}
            transition={{ duration: labelSteps * 0.02, ease: (t: number) => Math.ceil(t * labelSteps) / labelSteps }}
            className="whitespace-nowrap font-mono text-[length:var(--text-label)] uppercase leading-[1.5] tracking-[var(--label-tracking)]"
          >
            {tag}
          </motion.p>

          <div className="flex flex-col gap-[0.75rem] lg:flex-row lg:items-end lg:justify-between">
            <motion.h2
              initial={reduce ? false : { opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: kit.base, ease: kit.ease }}
              className="text-balance text-[length:var(--text-h2)] font-extralight leading-[1.06] tracking-[0.04em]"
            >
              {title}
            </motion.h2>
            {subtitle && (
              <p className="font-mono text-[length:var(--text-label)] uppercase tracking-[var(--label-tracking)] text-muted-foreground">
                {subtitle}
              </p>
            )}
          </div>
        </div>

        <div className="mt-[clamp(1.75rem,3.5vw,3.25rem)] grid grid-cols-1 gap-[clamp(1.75rem,3.5vw,3.5rem)] lg:grid-cols-12 lg:items-start">
          <motion.div
            initial={reduce ? false : { opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: kit.slow * 0.8, ease: kit.ease }}
            className="mx-auto w-full max-w-[26rem] lg:sticky lg:top-[6rem] lg:col-span-5 lg:max-w-none"
          >
            <MysteriousSilhouette logoSrc={logoSrc} />
          </motion.div>

          <div className="flex flex-col gap-[clamp(1.5rem,2.8vw,2.5rem)] lg:col-span-7">
            {originParagraphs.length > 0 && (
              <motion.div
                initial={reduce ? false : { opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: kit.base, ease: kit.ease, delay: 0.05 }}
                className="flex flex-col gap-[1rem]"
              >
                <p className="font-mono text-[length:var(--text-label)] uppercase tracking-[var(--label-tracking)] text-muted-foreground">
                  Le origini di REBELION
                </p>
                {originParagraphs.map((paragraph, index) => (
                  <p
                    key={`origin-${index}`}
                    className="text-[length:var(--text-body)] font-light leading-[1.68] text-foreground/90 lg:text-[length:var(--text-body-lg)] lg:leading-[1.58]"
                  >
                    {paragraph}
                  </p>
                ))}
              </motion.div>
            )}

            {bioParagraphs.length > 0 && (
              <motion.div
                initial={reduce ? false : { opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: kit.base, ease: kit.ease, delay: 0.1 }}
                className="flex flex-col gap-[1rem] border-t border-border pt-[clamp(1.25rem,2.5vw,2rem)]"
              >
                <p className="font-mono text-[length:var(--text-label)] uppercase tracking-[var(--label-tracking)] text-muted-foreground">
                  Biografia artistica
                </p>
                {bioParagraphs.map((paragraph, index) => (
                  <p
                    key={`bio-${index}`}
                    className="text-[length:var(--text-body)] font-light leading-[1.68] text-foreground/85"
                  >
                    {paragraph}
                  </p>
                ))}
              </motion.div>
            )}

            {keywords.length > 0 && (
              <div className="border-t border-border pt-[clamp(1rem,2vw,1.5rem)]">
                <p className="font-mono text-[length:var(--text-label)] uppercase tracking-[var(--label-tracking)] text-foreground">
                  {keywords.join("  ·  ")}
                </p>
              </div>
            )}

            {facts.length > 0 && (
              <dl className="grid grid-cols-1 gap-y-0 border-t border-border">
                {facts.map((fact) => (
                  <div
                    key={fact.label}
                    className="grid grid-cols-1 gap-1 border-b border-border py-[0.875rem] sm:grid-cols-12 sm:gap-4"
                  >
                    <dt className="font-mono text-[length:var(--text-label)] uppercase tracking-[var(--label-tracking)] text-muted-foreground sm:col-span-4">
                      {fact.label}
                    </dt>
                    <dd className="text-[length:var(--text-small)] font-light leading-[1.55] text-foreground/90 sm:col-span-8 lg:text-[length:var(--text-body)]">
                      {fact.value}
                    </dd>
                  </div>
                ))}
              </dl>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
