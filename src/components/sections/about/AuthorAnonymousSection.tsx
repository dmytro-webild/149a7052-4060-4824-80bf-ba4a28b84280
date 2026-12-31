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

export default function AuthorAnonymousSection({
  tag = "03 / L'AUTORE",
  title = "L’autore",
  subtitle = "Identità anonima — REBELION",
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
  const visibleOriginParagraphs = originParagraphs.filter((paragraph) => paragraph.trim().length > 0);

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

        <div className="mt-[clamp(1.75rem,3.5vw,3.25rem)] flex flex-col gap-[clamp(1.5rem,2.8vw,2.5rem)]">
          {visibleOriginParagraphs.length > 0 && (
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
              {visibleOriginParagraphs.map((paragraph, index) => (
                <p
                  key={`origin-${index}`}
                  className="max-w-[52rem] whitespace-pre-line text-[length:var(--text-body)] font-light leading-[1.68] text-foreground/90 lg:text-[length:var(--text-body-lg)] lg:leading-[1.58]"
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
                  className="max-w-[52rem] whitespace-pre-line text-[length:var(--text-body)] font-light leading-[1.68] text-foreground/85"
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
    </section>
  );
}
