"use client";

import {
  Suspense,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type MutableRefObject,
  type PointerEvent as ReactPointerEvent,
  type RefObject,
} from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";
import RebelionGalleryModel from "@/components/models/RebelionGalleryModel";
import {
  REBELION_CANVAS_HEIGHT,
  getRebelionRingRadius,
} from "@/components/models/rebelionGalleryMath";
import ModelErrorBoundary from "@/components/kit/ModelErrorBoundary";
import { canUseWebGL } from "@/components/kit/webgl";
import type { RebelionArtwork } from "@/data/rebelionArtworks";

type RebelionArchiveStageProps = {
  artworks: RebelionArtwork[];
  slotRef: RefObject<HTMLDivElement | null>;
  targetIndex: number | null;
  onTargetConsumed: () => void;
  onActiveIndexChange: (index: number) => void;
  onRequestEnterArtwork: (index: number) => void;
  enteringIndex: number | null;
  isPortalOpen: boolean;
  reducedMotion: boolean;
};

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const smoothstep = (t: number) => {
  const c = clamp01(t);
  return c * c * (3 - 2 * c);
};

function shortestAngleDelta(from: number, to: number): number {
  let diff = ((to - from + Math.PI) % (Math.PI * 2)) - Math.PI;
  if (diff < -Math.PI) diff += Math.PI * 2;
  return diff;
}

type SceneControllerProps = {
  count: number;
  ringRadius: number;
  slotRef: RefObject<HTMLDivElement | null>;
  wrapperRef: RefObject<HTMLDivElement | null>;
  rotRef: MutableRefObject<number>;
  velRef: MutableRefObject<number>;
  targetRotRef: MutableRefObject<number | null>;
  draggingRef: MutableRefObject<boolean>;
  hoveredIndexRef: MutableRefObject<number | null>;
  opacityRef: MutableRefObject<number>;
  enteringIndexRef: MutableRefObject<number | null>;
  enterProgressRef: MutableRefObject<number>;
  pointerModeRef: MutableRefObject<"hero" | "archive" | "none">;
  isPortalOpenRef: MutableRefObject<boolean>;
  reducedMotion: boolean;
  onActiveIndexChange: (index: number) => void;
  onArtworkHover: (index: number | null) => void;
  onArtworkSelect: (index: number) => void;
};

function ArchiveSceneController({
  count,
  ringRadius,
  slotRef,
  wrapperRef,
  rotRef,
  velRef,
  targetRotRef,
  draggingRef,
  hoveredIndexRef,
  opacityRef,
  enteringIndexRef,
  enterProgressRef,
  pointerModeRef,
  isPortalOpenRef,
  reducedMotion,
  onActiveIndexChange,
  onArtworkHover,
  onArtworkSelect,
}: SceneControllerProps) {
  const groupRef = useRef<THREE.Group>(null);
  const lastScrollPRef = useRef<number | null>(null);
  const activeIdxRef = useRef<number>(-1);
  const stepRad = count > 0 ? (Math.PI * 2) / count : Math.PI * 2;

  useFrame((state, delta) => {
    const dt = Math.min(0.05, Math.max(0.001, delta));
    const group = groupRef.current;
    const wrapper = wrapperRef.current;
    const slot = slotRef.current;
    const persp = state.camera as THREE.PerspectiveCamera;

    const vw = state.size.width || window.innerWidth;
    const vh = state.size.height || window.innerHeight;
    const compact = vw < 880;
    const scrollY = window.scrollY;

    let rawP = 0;
    let slotCenterX = vw * 0.5;
    let slotCenterY = vh * 0.5;
    let slotH = vh * 0.55;
    let slotBottom = vh;

    if (slot) {
      const rect = slot.getBoundingClientRect();
      slotCenterX = rect.left + rect.width / 2;
      slotCenterY = rect.top + rect.height / 2;
      slotH = Math.max(180, rect.height);
      slotBottom = rect.bottom;
      const slotCenterDocY = slotCenterY + scrollY;
      const landScrollY = Math.max(1, slotCenterDocY - vh * 0.5);
      rawP = clamp01(scrollY / landScrollY);
    }

    // Subtle scroll-linked swirl as the ring travels from Hero to Archive
    if (lastScrollPRef.current === null) {
      lastScrollPRef.current = rawP;
    } else {
      const deltaP = rawP - lastScrollPRef.current;
      lastScrollPRef.current = rawP;
      if (
        !reducedMotion &&
        !draggingRef.current &&
        enteringIndexRef.current === null &&
        !isPortalOpenRef.current &&
        Math.abs(deltaP) > 0.0001
      ) {
        rotRef.current -= deltaP * 2.1;
      }
    }

    const offscreenAbove = rawP >= 0.999 && slotBottom < -220;
    const enteringIdx = enteringIndexRef.current;
    const portalOpen = isPortalOpenRef.current;
    const visible = !offscreenAbove && !portalOpen;

    // Update cinematic forward dive-in progress when entering an artwork
    if (enteringIdx !== null) {
      const targetAngle = -enteringIdx * stepRad;
      const diff = shortestAngleDelta(rotRef.current, targetAngle);
      rotRef.current += diff * Math.min(1, dt * (compact ? 11 : 7.2));
      velRef.current = 0;
      const enterRate = compact ? 1.85 : 1.08;
      enterProgressRef.current = clamp01(enterProgressRef.current + dt * enterRate);
    } else if (enterProgressRef.current > 0) {
      enterProgressRef.current = Math.max(0, enterProgressRef.current - dt * (compact ? 2.8 : 1.85));
    }

    if (portalOpen && targetRotRef.current !== null) {
      rotRef.current = targetRotRef.current;
      targetRotRef.current = null;
      velRef.current = 0;
    }

    // Smooth ease-out-expo curve echoing ChapterVideoPlayer's cinematic opening momentum
    const rawEnter = enterProgressRef.current;
    const enterP = compact ? smoothstep(rawEnter) : 1 - Math.pow(1 - rawEnter, 3.2);

    // Rotation update when idling / spinning / dragging
    if (visible && !draggingRef.current && enteringIdx === null) {
      if (targetRotRef.current !== null) {
        const diff = targetRotRef.current - rotRef.current;
        if (Math.abs(diff) < 0.002) {
          rotRef.current = targetRotRef.current;
          targetRotRef.current = null;
        } else {
          rotRef.current += diff * Math.min(1, dt * 7.5);
        }
      } else if (Math.abs(velRef.current) > 0.01) {
        rotRef.current += velRef.current * dt;
        velRef.current *= Math.pow(0.055, dt);
      } else if (hoveredIndexRef.current === null && !reducedMotion) {
        velRef.current = 0;
        const speed = rawP < 0.5 ? 0.085 : 0.095;
        rotRef.current -= speed * dt;
      }
    }

    // Determine active frontmost artwork index
    let bestIdx = 0;
    let bestAbs = Infinity;
    for (let i = 0; i < count; i += 1) {
      const diff = Math.abs(shortestAngleDelta(i * stepRad + rotRef.current, 0));
      if (diff < bestAbs) {
        bestAbs = diff;
        bestIdx = i;
      }
    }
    if (bestIdx !== activeIdxRef.current) {
      activeIdxRef.current = bestIdx;
      onActiveIndexChange(bestIdx);
    }

    // Camera distance & framing computed accurately from viewport & slot height
    const easeP = smoothstep(rawP);
    const baseFov = compact ? 34 : 30;
    const fov = lerp(baseFov, compact ? 38 : 42, enterP);
    if (Math.abs(persp.fov - fov) > 0.02) {
      persp.fov = fov;
      persp.updateProjectionMatrix();
    }

    const tanHalfFov = Math.tan((fov * Math.PI) / 360);
    // In archive, fit front canvas comfortably inside slotH (~66% of slot height on desktop, ~62% mobile)
    const desiredFillFraction = compact ? 0.62 : 0.68;
    const frontFractionOfVh = (slotH / vh) * desiredFillFraction;
    const neededDistFront = REBELION_CANVAS_HEIGHT / (2 * tanHalfFov * Math.max(0.28, frontFractionOfVh));
    const archiveCamZ = ringRadius + Math.max(compact ? 3.2 : 2.95, Math.min(5.6, neededDistFront));
    const heroCamZ = archiveCamZ + (compact ? 1.15 : 1.05);
    const diveCamZ = ringRadius + (compact ? 1.65 : 1.05);

    const baseCamZ = lerp(heroCamZ, archiveCamZ, easeP);
    persp.position.set(0, 0, lerp(baseCamZ, diveCamZ, enterP));
    persp.lookAt(0, 0, 0);

    // Compute world-space coordinates at the ring's front plane for exact pixel docking
    const planeDist = Math.max(1, baseCamZ - ringRadius);
    const worldH = 2 * planeDist * tanHalfFov;
    const worldW = worldH * (vw / Math.max(1, vh));

    const heroScreenX = compact ? vw * 0.5 : vw * 0.725;
    const heroScreenY = compact ? vh * 0.78 : vh * 0.5;
    const targetScreenX = rawP < 0.999 ? lerp(heroScreenX, slotCenterX, easeP) : slotCenterX;
    const targetScreenY = rawP < 0.999 ? lerp(heroScreenY, vh * 0.5, easeP) : slotCenterY;

    const screenToWorldX = (px: number) => (px / vw - 0.5) * worldW;
    const screenToWorldY = (py: number) => (0.5 - py / vh) * worldH;

    const gx = lerp(screenToWorldX(targetScreenX), 0, enterP);
    const gy = lerp(screenToWorldY(targetScreenY), 0, enterP);

    const heroScale = compact ? 0.84 : 0.76;
    const archiveScale = 1.0;
    const gScale = lerp(lerp(heroScale, archiveScale, easeP), compact ? 1.06 : 1.16, enterP);
    const gTiltX = lerp(lerp(compact ? -0.09 : -0.11, -0.02, easeP), 0, enterP);

    // Dim gracefully while passing behind the Manifesto glass panel so copy stays razor-sharp
    let manifestoDim = 0;
    if (rawP > 0.02 && rawP < 0.96 && enteringIdx === null) {
      const aboutGlass = document.querySelector<HTMLElement>("#about .kit-glass");
      if (aboutGlass) {
        const aRect = aboutGlass.getBoundingClientRect();
        const aCenterY = aRect.top + aRect.height / 2;
        const dist = Math.abs(aCenterY - targetScreenY);
        const halfSpan = aRect.height * 0.5 + 110;
        manifestoDim = clamp01(1 - dist / halfSpan);
      }
    }

    const baseOpacity = visible ? 1 - manifestoDim * 0.62 : 0;
    opacityRef.current = baseOpacity;

    if (group) {
      group.visible = visible && baseOpacity > 0.01;
      group.position.set(gx, gy, 0);
      group.scale.setScalar(gScale);
      group.rotation.set(gTiltX, rotRef.current, 0);
    }

    // Pointer interaction mode: active in Hero right-side (desktop) & docked Archive slot
    let mode: "hero" | "archive" | "none" = "none";
    if (visible && enteringIdx === null && !portalOpen) {
      if (rawP >= 0.72) {
        mode = "archive";
      } else if (!compact && rawP <= 0.14) {
        mode = "hero";
      }
    }
    pointerModeRef.current = mode;

    if (wrapper) {
      wrapper.style.visibility = visible ? "visible" : "hidden";
      wrapper.style.pointerEvents = mode !== "none" ? "auto" : "none";
      if (draggingRef.current) {
        wrapper.style.cursor = "grabbing";
      } else if (hoveredIndexRef.current !== null && mode !== "none") {
        wrapper.style.cursor = "pointer";
      } else if (mode === "archive") {
        wrapper.style.cursor = "grab";
      } else {
        wrapper.style.cursor = "default";
      }
    }
  });

  return (
    <group ref={groupRef}>
      <RebelionGalleryModel
        opacityRef={opacityRef}
        hoveredIndexRef={hoveredIndexRef}
        enteringIndexRef={enteringIndexRef}
        enterProgressRef={enterProgressRef}
        onArtworkHover={onArtworkHover}
        onArtworkSelect={onArtworkSelect}
      />
    </group>
  );
}

export default function RebelionArchiveStage({
  artworks,
  slotRef,
  targetIndex,
  onTargetConsumed,
  onActiveIndexChange,
  onRequestEnterArtwork,
  enteringIndex,
  isPortalOpen,
  reducedMotion,
}: RebelionArchiveStageProps) {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const rotRef = useRef(0);
  const velRef = useRef(0);
  const targetRotRef = useRef<number | null>(null);
  const draggingRef = useRef(false);
  const dragStartXRef = useRef(0);
  const dragStartYRef = useRef(0);
  const dragLastXRef = useRef(0);
  const dragLastTRef = useRef(0);
  const dragMovedRef = useRef(false);
  const hoveredIndexRef = useRef<number | null>(null);
  const opacityRef = useRef(1);
  const enteringIndexRef = useRef<number | null>(enteringIndex);
  const enterProgressRef = useRef(0);
  const pointerModeRef = useRef<"hero" | "archive" | "none">("hero");
  const isPortalOpenRef = useRef(isPortalOpen);

  const [webglReady] = useState(() => canUseWebGL());
  const [webglFailed, setWebglFailed] = useState(false);

  const count = artworks.length;
  const stepRad = count > 0 ? (Math.PI * 2) / count : Math.PI * 2;
  const ringRadius = useMemo(() => getRebelionRingRadius(artworks), [artworks]);

  useEffect(() => {
    enteringIndexRef.current = enteringIndex;
  }, [enteringIndex]);

  useEffect(() => {
    isPortalOpenRef.current = isPortalOpen;
    if (!isPortalOpen && enteringIndex === null) {
      hoveredIndexRef.current = null;
    }
  }, [isPortalOpen, enteringIndex]);

  useEffect(() => {
    if (targetIndex === null || count === 0) return;
    const normalized = ((targetIndex % count) + count) % count;
    const desired = -normalized * stepRad;
    const delta = shortestAngleDelta(rotRef.current, desired);
    velRef.current = 0;
    targetRotRef.current = rotRef.current + delta;
    onTargetConsumed();
  }, [targetIndex, count, stepRad, onTargetConsumed]);

  const handleArtworkHover = useCallback((index: number | null) => {
    if (pointerModeRef.current === "none" || isPortalOpenRef.current) {
      hoveredIndexRef.current = null;
      return;
    }
    hoveredIndexRef.current = index;
  }, []);

  const handleArtworkSelect = useCallback(
    (index: number) => {
      if (dragMovedRef.current || isPortalOpenRef.current || enteringIndexRef.current !== null) {
        return;
      }
      if (pointerModeRef.current === "none") return;
      const desired = -index * stepRad;
      const delta = shortestAngleDelta(rotRef.current, desired);
      velRef.current = 0;
      targetRotRef.current = rotRef.current + delta;
      onRequestEnterArtwork(index);
    },
    [onRequestEnterArtwork, stepRad],
  );

  const handlePointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (isPortalOpenRef.current || enteringIndexRef.current !== null) return;
    if (pointerModeRef.current === "none") return;
    dragMovedRef.current = false;
    dragStartXRef.current = event.clientX;
    dragStartYRef.current = event.clientY;
    dragLastXRef.current = event.clientX;
    dragLastTRef.current = performance.now();
    if (pointerModeRef.current === "archive") {
      draggingRef.current = true;
      targetRotRef.current = null;
      velRef.current = 0;
    }
  };

  const handlePointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    const totalDx = event.clientX - dragStartXRef.current;
    const totalDy = event.clientY - dragStartYRef.current;
    if (Math.hypot(totalDx, totalDy) > 8) {
      dragMovedRef.current = true;
    }
    if (!draggingRef.current) return;
    const now = performance.now();
    const dt = Math.max(0.008, (now - dragLastTRef.current) / 1000);
    const dx = event.clientX - dragLastXRef.current;
    const sensitivity = window.innerWidth < 880 ? 0.0062 : 0.0042;
    rotRef.current += dx * sensitivity;
    velRef.current = (dx * sensitivity) / dt;
    dragLastXRef.current = event.clientX;
    dragLastTRef.current = now;
  };

  const handlePointerUp = () => {
    draggingRef.current = false;
    if (dragMovedRef.current) {
      window.setTimeout(() => {
        dragMovedRef.current = false;
      }, 40);
    }
  };

  if (!webglReady || webglFailed) {
    return null;
  }

  return (
    <div
      ref={wrapperRef}
      data-rebelion-3d-stage
      aria-label="Archivio tridimensionale rotante REBELION"
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      onPointerLeave={() => {
        draggingRef.current = false;
        hoveredIndexRef.current = null;
      }}
      className="fixed inset-0 z-[40] select-none overflow-hidden"
      style={{
        touchAction: "pan-y",
      }}
    >
      <ModelErrorBoundary fallback={null} onError={() => setWebglFailed(true)}>
        <Canvas
          dpr={[1, 2]}
          camera={{ position: [0, 0, 7.2], fov: 30, near: 0.1, far: 45 }}
          gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
          style={{ width: "100%", height: "100%", display: "block" }}
        >
          <ambientLight intensity={0.95} />
          <directionalLight position={[5, 6, 8]} intensity={1.1} color="#fffaf2" />
          <directionalLight position={[-6, -2, -4]} intensity={0.45} color="#e8e2d8" />
          <Suspense fallback={null}>
            <ArchiveSceneController
              count={count}
              ringRadius={ringRadius}
              slotRef={slotRef}
              wrapperRef={wrapperRef}
              rotRef={rotRef}
              velRef={velRef}
              targetRotRef={targetRotRef}
              draggingRef={draggingRef}
              hoveredIndexRef={hoveredIndexRef}
              opacityRef={opacityRef}
              enteringIndexRef={enteringIndexRef}
              enterProgressRef={enterProgressRef}
              pointerModeRef={pointerModeRef}
              isPortalOpenRef={isPortalOpenRef}
              reducedMotion={reducedMotion}
              onActiveIndexChange={onActiveIndexChange}
              onArtworkHover={handleArtworkHover}
              onArtworkSelect={handleArtworkSelect}
            />
          </Suspense>
        </Canvas>
      </ModelErrorBoundary>
    </div>
  );
}
