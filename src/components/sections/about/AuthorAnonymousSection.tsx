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

function PaintedQuestionMark({ logoSrc }: { logoSrc?: string }) {
  return (
    <div className="relative flex aspect-[3/4] w-full flex-col items-center justify-end overflow-hidden bg-transparent">
      <svg
        viewBox="0 0 360 480"
        fill="none"
        role="img"
        aria-hidden="true"
        className="pointer-events-none relative z-10 h-full w-full"
        style={{ opacity: 0.08 }}
      >
        <defs>
          {/* Thin irregular hand-painted bristle edge */}
          <filter id="rebelion-red-brush" x="-14%" y="-14%" width="128%" height="128%">
            <feTurbulence
              type="fractalNoise"
              baseFrequency="0.036 0.068"
              numOctaves="3"
              seed="17"
              result="noise"
            />
            <feDisplacementMap
              in="SourceGraphic"
              in2="noise"
              scale="6"
              xChannelSelector="R"
              yChannelSelector="G"
              result="displaced"
            />
            <feTurbulence
              type="fractalNoise"
              baseFrequency="0.42 0.055"
              numOctaves="2"
              seed="12"
              result="bristle"
            />
            <feDisplacementMap
              in="displaced"
              in2="bristle"
              scale="2.4"
              xChannelSelector="G"
              yChannelSelector="R"
            />
          </filter>

          <linearGradient id="rebelion-crimson-stroke" x1="120" y1="68" x2="245" y2="380" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#8d1f1b" stopOpacity="0.95" />
            <stop offset="48%" stopColor="#7a1b18" stopOpacity="0.82" />
            <stop offset="100%" stopColor="#631613" stopOpacity="0.72" />
          </linearGradient>
        </defs>

        <g filter="url(#rebelion-red-brush)">
          {/* Thin, irregular primary red brushstroke sweeping the curve */}
          <path
            d="M122 146 C118 98 150 74 190 73 C232 72 257 104 251 146 C245 189 208 209 186 242 C175 260 176 284 180 306"
            stroke="url(#rebelion-crimson-stroke)"
            strokeWidth="12"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {/* Dry-brush secondary hairline trailing slightly off axis */}
          <path
            d="M128 139 C130 99 157 81 193 80 C228 79 249 109 243 145 C238 181 203 203 183 237 C174 253 175 276 177 298"
            stroke="#9a2622"
            strokeWidth="4.5"
            strokeOpacity="0.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {/* Subtle frayed brush entry & pull-off tails */}
          <path
            d="M116 154 C115 144 117 134 123 125"
            stroke="#8d1f1b"
            strokeWidth="3.2"
            strokeOpacity="0.48"
            strokeLinecap="round"
          />
          <path
            d="M180 296 C181 305 182 313 185 320"
            stroke="#7a1b18"
            strokeWidth="2.8"
            strokeOpacity="0.54"
            strokeLinecap="round"
          />
          <path
            d="M174 292 C175 301 175 309 177 315"
            stroke="#9a2622"
            strokeWidth="1.6"
            strokeOpacity="0.42"
            strokeLinecap="round"
          />

          {/* Irregular tapered dot dab */}
          <path
            d="M170 361 C174 352 190 350 197 358 C203 366 196 378 183 378 C172 378 166 369 170 361 Z"
            fill="url(#rebelion-crimson-stroke)"
          />
          <path
            d="M167 368 C176 374 186 377 195 373"
            stroke="#7a1b18"
            strokeWidth="2.2"
            strokeOpacity="0.48"
            strokeLinecap="round"
          />

          {/* Tiny organic splatter specks */}
          <circle cx="242" cy="182" r="1.4" fill="#8d1f1b" fillOpacity="0.55" />
          <circle cx="158" cy="339" r="1.1" fill="#8d1f1b" fillOpacity="0.48" />
          <circle cx="209" cy="375" r="1.2" fill="#8d1f1b" fillOpacity="0.44" />
        </g>
      </svg>

      <div className="relative z-20 flex w-full items-center justify-between border-t border-border px-1 py-3 font-mono text-[0.6875rem] uppercase tracking-[var(--label-tracking)]">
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
        <span className="text-muted-foreground">Identità ignota</span>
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
            <PaintedQuestionMark logoSrc={logoSrc} />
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
