"use client";

import { useRef } from "react";
import { useReducedMotion, useScroll, useTransform } from "motion/react";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { MotionMedia } from "@/components/kit/Media";

const cn = (...inputs: ClassValue[]) => twMerge(clsx(inputs));

type ImageScrollParallaxProps = {
  imageSrc?: string;
  imageAlt?: string;
  strength?: number;
  fit?: "cover" | "contain";
  aspectRatio?: number;
  className?: string;
};

const ImageScrollParallax = ({
  imageSrc = "https://images.pexels.com/photos/1179863/pexels-photo-1179863.jpeg?auto=compress&cs=tinysrgb&w=1600",
  imageAlt = "",
  strength = 0.15,
  fit = "cover",
  aspectRatio,
  className = "",
}: ImageScrollParallaxProps) => {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const travel = Math.max(0, strength);
  const shift = (travel / (1 + 2 * travel)) * 100;
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], [`-${shift}%`, `${shift}%`]);

  if (fit === "contain") {
    return (
      <div
        ref={ref}
        style={aspectRatio ? { aspectRatio: String(aspectRatio) } : undefined}
        className={cn("relative flex w-full items-center justify-center rounded-theme", className)}
      >
        <MotionMedia
          src={imageSrc}
          alt={imageAlt}
          aria-hidden={imageAlt === ""}
          loading="lazy"
          decoding="async"
          className="block h-full w-full object-contain"
        />
      </div>
    );
  }

  return (
    <div ref={ref} className={cn("relative aspect-[4/3] w-full overflow-hidden rounded-theme", className)}>
      <MotionMedia
        src={imageSrc}
        alt={imageAlt}
        aria-hidden={imageAlt === ""}
        loading="lazy"
        decoding="async"
        style={{ y: reduce ? 0 : y, top: `${-travel * 100}%`, height: `${(1 + 2 * travel) * 100}%` }}
        className="absolute inset-x-0 w-full object-cover will-change-transform"
      />
    </div>
  );
};

export default ImageScrollParallax;
