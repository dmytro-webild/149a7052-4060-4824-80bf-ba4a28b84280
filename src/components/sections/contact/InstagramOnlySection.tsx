import { motion, useReducedMotion } from "motion/react";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { ArrowUpRight, Instagram } from "lucide-react";
import { useKitMotion } from "@/components/kit/kitMotion";

const cn = (...inputs: ClassValue[]) => twMerge(clsx(inputs));

type InstagramOnlySectionProps = {
  tag?: string;
  title?: string;
  description?: string;
  handle?: string;
  href?: string;
  buttonText?: string;
  logoSrc?: string;
  ariaLabel?: string;
  className?: string;
};

export default function InstagramOnlySection({
  tag = "05 / INSTAGRAM",
  title = "Ogni opera nasce da una storia.",
  description = "Nessun modulo, nessun indirizzo pubblico: l’unico punto di riferimento per seguire REBELION e mettersi in contatto è la pagina ufficiale Instagram.",
  handle = "@rebelion.work",
  href = "https://www.instagram.com/rebelion.work/",
  buttonText = "Vai a @rebelion.work",
  logoSrc,
  ariaLabel,
  className,
}: InstagramOnlySectionProps) {
  const reduce = useReducedMotion() ?? false;
  const kit = useKitMotion();
  const labelSteps = Math.max(1, tag.length);

  return (
    <section
      aria-label={ariaLabel ?? "Instagram ufficiale REBELION"}
      className={cn("relative py-[var(--section-space)] text-foreground", className)}
    >
      <div className="kit-glass mx-auto flex w-[var(--container)] flex-col gap-[clamp(1.75rem,3.5vw,3rem)] p-[1.375rem] lg:p-[clamp(2rem,3.5vw,3.5rem)]">
        <motion.p
          initial={reduce ? false : { clipPath: "inset(0% 100% 0% 0%)" }}
          whileInView={{ clipPath: "inset(0% 0% 0% 0%)" }}
          viewport={{ once: true }}
          transition={{ duration: labelSteps * 0.02, ease: (t: number) => Math.ceil(t * labelSteps) / labelSteps }}
          className="self-start whitespace-nowrap font-mono text-[length:var(--text-label)] uppercase leading-[1.5] tracking-[var(--label-tracking)]"
        >
          {tag}
        </motion.p>

        <div className="flex flex-col gap-[clamp(1.5rem,3vw,2.5rem)] lg:flex-row lg:items-end lg:justify-between">
          <div className="flex max-w-[38rem] flex-col gap-[1rem]">
            <motion.h2
              initial={reduce ? false : { opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: kit.base, ease: kit.ease }}
              className="text-balance text-[length:var(--text-h2)] font-extralight leading-[1.06] tracking-[0.04em]"
            >
              {title}
            </motion.h2>
            {description && (
              <motion.p
                initial={reduce ? false : { opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: kit.base, ease: kit.ease, delay: 0.1 }}
                className="max-w-[32rem] text-[length:var(--text-body)] font-light leading-[1.6] text-muted-foreground lg:text-[length:var(--text-body-lg)]"
              >
                {description}
              </motion.p>
            )}
          </div>

          <motion.div
            initial={reduce ? false : { opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: kit.base, ease: kit.ease, delay: 0.16 }}
            className="flex flex-col items-start gap-[0.875rem] border-t border-border pt-[1.25rem] lg:items-end lg:border-t-0 lg:pt-0"
          >
            {logoSrc && (
              <img
                src={logoSrc}
                alt=""
                aria-hidden="true"
                loading="lazy"
                decoding="async"
                className="h-[2.75rem] w-auto shrink-0 object-contain opacity-85"
              />
            )}
            <p className="font-mono text-[length:var(--text-label)] uppercase tracking-[var(--label-tracking)] text-muted-foreground">
              Pagina ufficiale · {handle}
            </p>
            <a
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-primary w-full justify-between gap-4 sm:w-auto sm:min-w-[16rem]"
            >
              <span className="inline-flex items-center gap-2">
                <Instagram className="size-4" strokeWidth={1.5} />
                <span className="btn-label">{buttonText}</span>
              </span>
              <ArrowUpRight className="size-4 shrink-0" strokeWidth={1.4} />
            </a>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
