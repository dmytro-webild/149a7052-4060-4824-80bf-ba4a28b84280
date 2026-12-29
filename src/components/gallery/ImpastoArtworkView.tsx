"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { motion, useMotionValue, useReducedMotion, useSpring } from "motion/react";
import { MotionMedia } from "@/components/kit/Media";
import {
  getCroppedAspectRatio,
  type RebelionArtwork,
} from "@/data/rebelionArtworks";
import { getImpastoNormalData, type ImpastoNormalData } from "@/utils/impastoMap";

function getPolygonClipPath(polygon?: [number, number][]): string | undefined {
  if (!polygon || polygon.length < 3) return undefined;
  return `polygon(${polygon
    .map(([x, y]) => `${(x * 100).toFixed(2)}% ${(y * 100).toFixed(2)}%`)
    .join(", ")})`;
}

function getCroppedImgStyle(crop?: RebelionArtwork["crop"]): React.CSSProperties {
  if (!crop) return { width: "100%", height: "100%", objectFit: "cover" };
  const visibleW = Math.max(0.05, 1 - crop.left - crop.right);
  const visibleH = Math.max(0.05, 1 - crop.top - crop.bottom);
  return {
    position: "absolute",
    width: `${(100 / visibleW).toFixed(3)}%`,
    height: `${(100 / visibleH).toFixed(3)}%`,
    left: `${((-crop.left / visibleW) * 100).toFixed(3)}%`,
    top: `${((-crop.top / visibleH) * 100).toFixed(3)}%`,
    maxWidth: "none",
    maxHeight: "none",
  };
}

function renderRakingLight(
  canvas: HTMLCanvasElement,
  data: ImpastoNormalData,
  lightX: number,
  lightY: number,
  intensity: number,
) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  const { width, height, normals } = data;
  if (canvas.width !== width || canvas.height !== height) {
    canvas.width = width;
    canvas.height = height;
  }

  const out = ctx.createImageData(width, height);
  const d = out.data;

  // Raking directional light vector controlled by pointer position.
  // impastoMap.ts stores upward-positive ny (WebGL convention), while pointer lightY is downward-positive.
  const lxRaw = lightX * 1.15;
  const lyRaw = -lightY * 1.15;
  const lzRaw = 0.62;
  const invL = 1 / Math.hypot(lxRaw, lyRaw, lzRaw);
  const lx = lxRaw * invL;
  const ly = lyRaw * invL;
  const lz = lzRaw * invL;

  // Half-vector with frontal view (0, 0, 1) for crisp impasto ridge glint
  const hxRaw = lx;
  const hyRaw = ly;
  const hzRaw = lz + 1;
  const invH = 1 / Math.hypot(hxRaw, hyRaw, hzRaw);
  const hx = hxRaw * invH;
  const hy = hyRaw * invH;
  const hz = hzRaw * invH;

  const baseDot = lz;
  const total = width * height;

  for (let i = 0; i < total; i += 1) {
    const nIdx = i * 3;
    const nx = normals[nIdx];
    const ny = normals[nIdx + 1];
    const nz = normals[nIdx + 2];

    const slopeSq = nx * nx + ny * ny;
    if (slopeSq < 0.0025) continue;

    const diff = nx * lx + ny * ly + nz * lz - baseDot;
    const hDot = nx * hx + ny * hy + nz * hz;
    const p = i * 4;

    if (diff > 0) {
      // Subtle warm highlight along the light-facing edge of brushstrokes / spatolate
      const spec = hDot > 0.72 ? Math.pow((hDot - 0.72) / 0.28, 2.2) : 0;
      const alpha = Math.min(1, (diff * 0.42 + spec * 0.55) * intensity);
      d[p] = 255;
      d[p + 1] = 250;
      d[p + 2] = 242;
      d[p + 3] = Math.round(alpha * 210);
    } else {
      // Delicate shadow tucked behind raised paint ridges for true tactile relief
      const alpha = Math.min(1, -diff * 0.34 * intensity);
      d[p] = 8;
      d[p + 1] = 7;
      d[p + 2] = 6;
      d[p + 3] = Math.round(alpha * 175);
    }
  }

  ctx.putImageData(out, 0, 0);
}

const REST_LIGHT = { x: 0.42, y: -0.52 };
const REST_INTENSITY_FACTOR = 0.62;

interface ImpastoArtworkViewProps {
  artwork: RebelionArtwork;
  className?: string;
  imageClassName?: string;
  style?: React.CSSProperties;
  maxTilt?: number;
  sheenIntensity?: number;
  eager?: boolean;
}

export default function ImpastoArtworkView({
  artwork,
  className = "",
  imageClassName = "",
  style,
  maxTilt = 4.2,
  sheenIntensity = 0.78,
  eager = false,
}: ImpastoArtworkViewProps) {
  const reduce = useReducedMotion();
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const normalDataRef = useRef<ImpastoNormalData | null>(null);
  const rafRef = useRef<number | null>(null);
  const pointerPosRef = useRef<{ x: number; y: number }>({ ...REST_LIGHT });
  const activeRef = useRef(false);
  const [inView, setInView] = useState(eager);
  const [reliefReady, setReliefReady] = useState(false);

  const rotateXRaw = useMotionValue(0);
  const rotateYRaw = useMotionValue(0);
  const rotateX = useSpring(rotateXRaw, { stiffness: 190, damping: 24, mass: 0.5 });
  const rotateY = useSpring(rotateYRaw, { stiffness: 190, damping: 24, mass: 0.5 });

  const aspectRatio = getCroppedAspectRatio(artwork);
  const clipPath = getPolygonClipPath(artwork.clipPolygon);
  const restingIntensity = sheenIntensity * REST_INTENSITY_FACTOR;

  useEffect(() => {
    if (eager || inView) return;
    const el = containerRef.current;
    if (!el || typeof IntersectionObserver === "undefined") {
      setInView(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setInView(true);
          observer.disconnect();
        }
      },
      { rootMargin: "320px" },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [eager, inView]);

  useEffect(() => {
    if (!inView) return;
    let active = true;
    void getImpastoNormalData(artwork.imageSrc, artwork.crop).then((data) => {
      if (!active || !data || !canvasRef.current) return;
      normalDataRef.current = data;
      const intensity = activeRef.current ? sheenIntensity : restingIntensity;
      const pos = activeRef.current ? pointerPosRef.current : REST_LIGHT;
      renderRakingLight(canvasRef.current, data, pos.x, pos.y, intensity);
      setReliefReady(true);
    });
    return () => {
      active = false;
    };
  }, [inView, artwork.imageSrc, artwork.crop, sheenIntensity, restingIntensity]);

  useEffect(
    () => () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    },
    [],
  );

  const scheduleLight = useCallback(
    (intensity: number) => {
      if (rafRef.current !== null) return;
      rafRef.current = requestAnimationFrame(() => {
        rafRef.current = null;
        if (!canvasRef.current || !normalDataRef.current) return;
        renderRakingLight(
          canvasRef.current,
          normalDataRef.current,
          pointerPosRef.current.x,
          pointerPosRef.current.y,
          intensity,
        );
      });
    },
    [],
  );

  const handlePointerMove = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      if (reduce || e.pointerType === "touch") return;
      const el = containerRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      if (!rect.width || !rect.height) return;

      const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      const ny = ((e.clientY - rect.top) / rect.height) * 2 - 1;
      pointerPosRef.current = { x: nx, y: ny };

      rotateYRaw.set(nx * maxTilt);
      rotateXRaw.set(-ny * maxTilt);
      scheduleLight(sheenIntensity);
    },
    [reduce, maxTilt, rotateXRaw, rotateYRaw, scheduleLight, sheenIntensity],
  );

  const handlePointerEnter = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      if (reduce || e.pointerType === "touch") return;
      activeRef.current = true;
      setInView(true);
      handlePointerMove(e);
    },
    [reduce, handlePointerMove],
  );

  const handlePointerLeave = useCallback(() => {
    activeRef.current = false;
    pointerPosRef.current = { ...REST_LIGHT };
    rotateXRaw.set(0);
    rotateYRaw.set(0);
    if (!reduce) {
      scheduleLight(restingIntensity);
    }
  }, [reduce, rotateXRaw, rotateYRaw, scheduleLight, restingIntensity]);

  return (
    <div
      ref={containerRef}
      onPointerEnter={handlePointerEnter}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className={`relative [perspective:1200px] ${className}`}
      style={{
        aspectRatio: String(aspectRatio),
        filter: "drop-shadow(0 28px 46px rgba(0, 0, 0, 0.72)) drop-shadow(0 6px 14px rgba(0, 0, 0, 0.56))",
        ...style,
      }}
    >
      <motion.div
        style={{
          rotateX: reduce ? 0 : rotateX,
          rotateY: reduce ? 0 : rotateY,
          transformStyle: "preserve-3d",
          clipPath,
        }}
        className="relative h-full w-full overflow-hidden will-change-transform"
      >
        {/* Exact untouched original photograph with zero color filters */}
        <MotionMedia
          src={artwork.imageSrc}
          alt={artwork.imageAlt}
          loading={eager ? "eager" : "lazy"}
          decoding="async"
          style={getCroppedImgStyle(artwork.crop)}
          className={`pointer-events-none select-none ${imageClassName}`}
        />

        {/* Photo-derived brushstroke & palette-knife raking-light relief overlay (visible at rest on desktop and mobile) */}
        <canvas
          ref={canvasRef}
          aria-hidden="true"
          className={`pointer-events-none absolute inset-0 h-full w-full ${
            reduce ? "" : "transition-opacity duration-500 ease-out"
          }`}
          style={{
            opacity: reliefReady ? 1 : 0,
          }}
        />
      </motion.div>
    </div>
  );
}
