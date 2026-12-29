"use client";

import { Suspense, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { Modelbae3b233 } from "@/components/custom/Modelbae3b233";
import ModelErrorBoundary from "@/components/kit/ModelErrorBoundary";
import { canUseWebGL } from "@/components/kit/webgl";

const MODEL_WIDTH = 0.472;
const MODEL_HEIGHT = 0.611;
const MODEL_ASPECT = MODEL_WIDTH / MODEL_HEIGHT;
const MODEL_DEPTH = 0.03;
const CAMERA_FOV = 34;

type ArtworkCanvasBack3DProps = {
  aspectRatio: number;
  depthCm?: number;
  active: boolean;
  reducedMotion: boolean;
  className?: string;
};

function StretchedBackRig({
  aspectRatio,
  active,
  reducedMotion,
}: {
  aspectRatio: number;
  active: boolean;
  reducedMotion: boolean;
}) {
  const pivotRef = useRef<THREE.Group>(null);
  const pointerTiltRef = useRef({ x: 0, y: 0 });

  // Keep Modelbae3b233 uniformly scaled so wooden stretcher bars, miters, and metal staples are never stretched
  const safeAspect = Number.isFinite(aspectRatio) && aspectRatio > 0.25 && aspectRatio < 4 ? aspectRatio : MODEL_ASPECT;
  const isLandscape = safeAspect > 1;
  const modelW = isLandscape ? MODEL_HEIGHT : MODEL_WIDTH;
  const modelH = isLandscape ? MODEL_WIDTH : MODEL_HEIGHT;

  useFrame((state, delta) => {
    const group = pivotRef.current;
    if (!group) return;
    const dt = Math.min(0.05, Math.max(0.001, delta));
    const persp = state.camera as THREE.PerspectiveCamera;

    const halfFovRad = (CAMERA_FOV * Math.PI) / 360;
    const tanHalfFov = Math.tan(halfFovRad);
    const viewportAspect =
      state.size.height > 0 ? state.size.width / state.size.height : safeAspect;
    const distV = (modelH * 0.5) / tanHalfFov;
    const distH = (modelW * 0.5) / (tanHalfFov * Math.max(0.25, viewportAspect));
    const camZ = Math.max(distV, distH) * 1.12 + MODEL_DEPTH * 0.5;

    if (Math.abs(persp.position.z - camZ) > 0.001) {
      persp.position.set(0, 0, camZ);
      persp.lookAt(0, 0, 0);
    }

    if (reducedMotion || !active) {
      group.rotation.set(0, 0, 0);
      return;
    }

    // Very calm gallery breathing angle so the recessed pine stretcher bars and depth read naturally
    const t = state.clock.getElapsedTime();
    const targetY = Math.sin(t * 0.45) * 0.14 + state.pointer.x * 0.16;
    const targetX = Math.cos(t * 0.34) * 0.045 - state.pointer.y * 0.09;

    pointerTiltRef.current.x += (targetX - pointerTiltRef.current.x) * Math.min(1, dt * 4);
    pointerTiltRef.current.y += (targetY - pointerTiltRef.current.y) * Math.min(1, dt * 4);

    group.rotation.set(pointerTiltRef.current.x, pointerTiltRef.current.y, 0);
  });

  return (
    <group ref={pivotRef}>
      <group rotation={[0, 0, isLandscape ? Math.PI * 0.5 : 0]}>
        <Modelbae3b233 />
      </group>
    </group>
  );
}

export default function ArtworkCanvasBack3D({
  aspectRatio,
  active,
  reducedMotion,
  className,
}: ArtworkCanvasBack3DProps) {
  const [webglReady] = useState(() => canUseWebGL());
  const [webglFailed, setWebglFailed] = useState(false);

  if (!webglReady || webglFailed) {
    // Minimal symbolic linen & stretcher frame fallback when WebGL is unavailable
    return (
      <div
        aria-label="Rappresentazione simbolica del retro della tela"
        className={className}
        style={{
          background: "#b8aa96",
          border: "clamp(14px, 4.5%, 28px) solid #e8e4dc",
          boxShadow: "inset 0 0 0 clamp(6px, 2%, 12px) #a98962, inset 0 10px 24px rgba(34, 24, 14, 0.28), 0 28px 54px rgba(10, 9, 8, 0.34)",
        }}
      />
    );
  }

  return (
    <div
      className={className}
      aria-label="Retro simbolico della tela su telaio in legno"
      style={{
        filter: "drop-shadow(0 28px 54px rgba(10, 9, 8, 0.34))",
      }}
    >
      <ModelErrorBoundary fallback={null} onError={() => setWebglFailed(true)}>
        <Canvas
          dpr={[1, 2]}
          camera={{ position: [0, 0, 1.15], fov: CAMERA_FOV, near: 0.05, far: 15 }}
          gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
          onCreated={({ gl }) => {
            gl.toneMapping = THREE.ACESFilmicToneMapping;
            gl.toneMappingExposure = 1.05;
            gl.outputColorSpace = THREE.SRGBColorSpace;
          }}
          style={{ width: "100%", height: "100%", display: "block" }}
        >
          {/* Natural gallery lighting to reveal weave, pine wood grain, recessed shadow & staples */}
          <ambientLight intensity={0.78} color="#f7f2ea" />
          <directionalLight position={[1.8, 2.2, 2.6]} intensity={1.35} color="#fff9ee" />
          <directionalLight position={[-1.9, -0.6, 1.4]} intensity={0.5} color="#e6dfd5" />
          <directionalLight position={[0.4, 1.2, -1.5]} intensity={0.35} color="#f2ece2" />
          <Suspense fallback={null}>
            <StretchedBackRig
              aspectRatio={aspectRatio}
              active={active}
              reducedMotion={reducedMotion}
            />
          </Suspense>
        </Canvas>
      </ModelErrorBoundary>
    </div>
  );
}
