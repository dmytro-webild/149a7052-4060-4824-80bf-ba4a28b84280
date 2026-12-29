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
    <div className="rebelion-canvas-surface relative flex aspect-[3/4] w-full flex-col items-center justify-end overflow-hidden border border-foreground/15 shadow-[0_22px_48px_rgba(23,22,20,0.08)]">
      {/* Subtle limewash daylight variation matching a painted plaster wall */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse 76% 62% at 50% 24%, rgba(255,253,248,0.68) 0%, rgba(236,232,225,0.18) 54%, rgba(176,169,157,0.22) 100%)",
        }}
      />

      <svg
        viewBox="0 0 360 480"
        fill="none"
        role="img"
        aria-label="Punto interrogativo dipinto a pennello largo su un muro chiaro"
        className="relative z-10 h-full w-full"
      >
        <defs>
          {/* Organic plaster-absorption & bristle edge roughness */}
          <filter id="rebelion-brush-wall" x="-12%" y="-12%" width="124%" height="124%">
            <feTurbulence
              type="fractalNoise"
              baseFrequency="0.032 0.055"
              numOctaves="4"
              seed="14"
              result="noise"
            />
            <feDisplacementMap
              in="SourceGraphic"
              in2="noise"
              scale="5.5"
              xChannelSelector="R"
              yChannelSelector="G"
              result="displaced"
            />
            <feTurbulence
              type="fractalNoise"
              baseFrequency="0.38 0.06"
              numOctaves="2"
              seed="8"
              result="bristle"
            />
            <feDisplacementMap
              in="displaced"
              in2="bristle"
              scale="2.1"
              xChannelSelector="G"
              yChannelSelector="R"
            />
          </filter>

          {/* Soft dry-brush bleed for outer halo */}
          <filter id="rebelion-brush-bleed" x="-15%" y="-15%" width="130%" height="130%">
            <feTurbulence
              type="fractalNoise"
              baseFrequency="0.045 0.09"
              numOctaves="3"
              seed="21"
              result="n"
            />
            <feDisplacementMap in="SourceGraphic" in2="n" scale="9" />
          </filter>

          <linearGradient id="rebelion-paint-main" x1="115" y1="68" x2="255" y2="375" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#1b1a18" stopOpacity="0.95" />
            <stop offset="38%" stopColor="#23211e" stopOpacity="0.92" />
            <stop offset="72%" stopColor="#181715" stopOpacity="0.88" />
            <stop offset="100%" stopColor="#2b2824" stopOpacity="0.8" />
          </linearGradient>

          <linearGradient id="rebelion-paint-dry" x1="100" y1="90" x2="260" y2="360" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#3c3731" stopOpacity="0.34" />
            <stop offset="52%" stopColor="#1f1e1c" stopOpacity="0.48" />
            <stop offset="100%" stopColor="#464038" stopOpacity="0.22" />
          </linearGradient>
        </defs>

        {/* Faint wall trowel haze behind the mark */}
        <g filter="url(#rebelion-brush-bleed)" opacity="0.22">
          <path
            d="M114 148 C114 88 158 72 198 76 C246 81 268 118 260 162 C252 204 204 222 184 256 C174 274 176 292 178 308"
            stroke="#3a352f"
            strokeWidth="46"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M168 352 C176 346 196 346 202 356 C206 365 194 377 177 376 C163 374 159 360 168 352 Z"
            fill="#3a352f"
          />
        </g>

        {/* Main broad-brush question mark painted on the plaster */}
        <g filter="url(#rebelion-brush-wall)">
          {/* Wide under-stroke laying down matte acrylic body */}
          <path
            d="M108 154 C104 106 138 78 188 76 C236 74 266 106 261 152 C256 198 214 217 190 248 C176 266 177 288 181 308"
            stroke="url(#rebelion-paint-main)"
            strokeWidth="36"
            strokeLinecap="butt"
            strokeLinejoin="round"
          />

          {/* Secondary overlapping flat-brush pass slightly offset for hand-painted asymmetry */}
          <path
            d="M116 146 C117 104 146 82 191 81 C231 80 256 111 251 150 C246 191 206 211 186 244 C174 263 176 286 184 304"
            stroke="url(#rebelion-paint-dry)"
            strokeWidth="42"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {/* Loaded-brush core sweep adding darker pigment density */}
          <path
            d="M114 148 C114 106 146 83 189 82 C230 81 254 111 250 150 C246 189 208 209 185 245 C175 261 177 282 179 302"
            stroke="#161513"
            strokeWidth="22"
            strokeOpacity="0.88"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {/* Tapered dry-brush start edge & pull-off bristles */}
          <path
            d="M104 162 C102 152 104 140 109 130"
            stroke="#2a2723"
            strokeWidth="12"
            strokeOpacity="0.52"
            strokeLinecap="round"
          />
          <path
            d="M174 292 C175 304 176 314 179 321"
            stroke="#1b1a18"
            strokeWidth="8"
            strokeOpacity="0.62"
            strokeLinecap="round"
          />
          <path
            d="M188 289 C189 302 190 310 193 317"
            stroke="#24221f"
            strokeWidth="5"
            strokeOpacity="0.46"
            strokeLinecap="round"
          />

          {/* Subtle plaster peek-through lines mimicking coarse flat-brush hairs */}
          <path
            d="M114 142 C116 104 147 85 189 84 C228 83 252 111 247 149 C243 187 206 207 184 242 C175 257 176 277 178 296"
            stroke="#eae6df"
            strokeWidth="1.9"
            strokeOpacity="0.32"
            strokeLinecap="round"
            fill="none"
          />
          <path
            d="M126 150 C128 116 153 96 190 95 C220 94 241 116 237 148 C233 179 201 198 189 233"
            stroke="#eae6df"
            strokeWidth="1.4"
            strokeOpacity="0.26"
            strokeLinecap="round"
            fill="none"
          />
          <path
            d="M107 148 C108 100 144 74 189 74 C236 73 263 105 258 153"
            stroke="#eae6df"
            strokeWidth="1.5"
            strokeOpacity="0.24"
            strokeLinecap="round"
            fill="none"
          />

          {/* Broad-brush dab for the question mark dot */}
          <path
            d="M161 356 C168 341 193 336 205 349 C215 360 207 381 186 383 C168 385 155 370 161 356 Z"
            fill="url(#rebelion-paint-main)"
          />
          <path
            d="M166 364 C178 357 195 356 206 362"
            stroke="#eae6df"
            strokeWidth="1.6"
            strokeOpacity="0.22"
            strokeLinecap="round"
          />
          <path
            d="M158 370 C166 376 177 382 188 381"
            stroke="#1b1a18"
            strokeWidth="5"
            strokeOpacity="0.55"
            strokeLinecap="round"
          />

          {/* Tiny organic brush flecks */}
          <circle cx="241" cy="186" r="2.2" fill="#1d1b19" fillOpacity="0.52" />
          <circle cx="256" cy="196" r="1.3" fill="#1d1b19" fillOpacity="0.38" />
          <circle cx="152" cy="338" r="1.8" fill="#1d1b19" fillOpacity="0.45" />
          <circle cx="216" cy="378" r="1.9" fill="#1d1b19" fillOpacity="0.42" />
          <circle cx="122" cy="96" r="1.4" fill="#1d1b19" fillOpacity="0.36" />
          <circle cx="272" cy="128" r="1.6" fill="#1d1b19" fillOpacity="0.34" />
        </g>
      </svg>

      <div className="absolute inset-x-0 bottom-0 z-20 flex items-center justify-between border-t border-foreground/12 bg-background/82 px-4 py-3 font-mono text-[0.6875rem] uppercase tracking-[var(--label-tracking)] backdrop-blur-sm">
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
