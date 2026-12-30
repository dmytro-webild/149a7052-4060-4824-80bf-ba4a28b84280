import { useEffect, useMemo, useRef, type MutableRefObject } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import {
  REBELION_ORIGINAL_ARTWORKS,
  getArtworkDepthScale,
  type RebelionArtwork,
} from "@/data/rebelionArtworks";
import { getArtworkSize, getRebelionRingRadius } from "./rebelionGalleryMath";

const Y_OFFSETS = [0.02, 0.12, -0.08, 0.09, -0.1, 0.06, -0.06, 0.11, -0.07, 0.04, -0.09, 0.08, -0.06, 0.1];

const FLAT_VERTEX_SHADER = /* glsl */ `
  varying vec2 vUv;

  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const FLAT_FRAGMENT_SHADER = /* glsl */ `
  uniform sampler2D uMap;
  uniform float uHasMap;
  uniform float uOpacity;
  uniform vec2 uCropOffset;
  uniform vec2 uCropRepeat;

  varying vec2 vUv;

  void main() {
    if (uHasMap < 0.5) {
      gl_FragColor = vec4(0.84, 0.82, 0.78, uOpacity);
      return;
    }

    vec2 imgUv = vUv * uCropRepeat + uCropOffset;
    vec3 baseColor = texture2D(uMap, imgUv).rgb;
    gl_FragColor = vec4(baseColor, uOpacity);
  }
`;

function buildPolygonShape(polygon: [number, number][], width: number, height: number): THREE.Shape {
  const pts = polygon.map(([nx, ny]) => new THREE.Vector2((nx - 0.5) * width, (0.5 - ny) * height));
  if (THREE.ShapeUtils.isClockWise(pts)) {
    pts.reverse();
  }
  const shape = new THREE.Shape();
  pts.forEach((pt, idx) => {
    if (idx === 0) shape.moveTo(pt.x, pt.y);
    else shape.lineTo(pt.x, pt.y);
  });
  shape.closePath();
  return shape;
}

export type RebelionGalleryModelProps = {
  opacityRef?: MutableRefObject<number>;
  hoveredIndexRef?: MutableRefObject<number | null>;
  enteringIndexRef?: MutableRefObject<number | null>;
  enterProgressRef?: MutableRefObject<number>;
  onArtworkHover?: (index: number | null) => void;
  onArtworkSelect?: (index: number) => void;
  interactive?: boolean;
};

function ArtworkCanvas({
  artwork,
  index,
  angle,
  radius,
  yOffset,
  fallbackTex,
  opacityRef,
  hoveredIndexRef,
  enteringIndexRef,
  enterProgressRef,
  onArtworkHover,
  onArtworkSelect,
}: {
  artwork: RebelionArtwork;
  index: number;
  angle: number;
  radius: number;
  yOffset: number;
  fallbackTex: THREE.DataTexture;
  opacityRef?: MutableRefObject<number>;
  hoveredIndexRef?: MutableRefObject<number | null>;
  enteringIndexRef?: MutableRefObject<number | null>;
  enterProgressRef?: MutableRefObject<number>;
  onArtworkHover?: (index: number | null) => void;
  onArtworkSelect?: (index: number) => void;
}) {
  const invalidate = useThree((state) => state.invalidate);
  const groupRef = useRef<THREE.Group>(null);
  const edgeMeshRef = useRef<THREE.Mesh>(null);
  const faceMeshRef = useRef<THREE.Mesh>(null);
  const hoverLiftRef = useRef(0);
  const { width, height, ratio } = getArtworkSize(artwork);
  const canvasDepth = getArtworkDepthScale(artwork);

  const cropOffset = useMemo<[number, number]>(
    () => [artwork.crop?.left ?? 0, artwork.crop?.bottom ?? 0],
    [artwork.crop],
  );
  const cropRepeat = useMemo<[number, number]>(
    () => [
      artwork.crop ? Math.max(0.05, 1 - artwork.crop.left - artwork.crop.right) : 1,
      artwork.crop ? Math.max(0.05, 1 - artwork.crop.top - artwork.crop.bottom) : 1,
    ],
    [artwork.crop],
  );

  const resources = useMemo(() => {
    let face: THREE.BufferGeometry;
    let canvasBody: THREE.BufferGeometry;

    if (artwork.clipPolygon && artwork.clipPolygon.length >= 3) {
      const shape = buildPolygonShape(artwork.clipPolygon, width, height);
      face = new THREE.ShapeGeometry(shape);
      const pos = face.getAttribute("position");
      const uv = face.getAttribute("uv");
      for (let i = 0; i < pos.count; i += 1) {
        uv.setXY(i, pos.getX(i) / width + 0.5, pos.getY(i) / height + 0.5);
      }
      uv.needsUpdate = true;

      canvasBody = new THREE.ExtrudeGeometry(shape, {
        depth: canvasDepth,
        bevelEnabled: false,
      });
      canvasBody.translate(0, 0, -canvasDepth / 2);
    } else {
      face = new THREE.PlaneGeometry(width, height);
      canvasBody = new THREE.BoxGeometry(width, height, canvasDepth);
    }

    const edgeMaterial = new THREE.MeshStandardMaterial({
      name: `gallery-edge-${artwork.id}`,
      color: "#cfc8bc",
      roughness: 0.94,
      metalness: 0.02,
      transparent: true,
      opacity: 1,
    });

    const faceMaterial = new THREE.ShaderMaterial({
      name: `artwork-flat-${artwork.id}`,
      vertexShader: FLAT_VERTEX_SHADER,
      fragmentShader: FLAT_FRAGMENT_SHADER,
      side: THREE.FrontSide,
      transparent: true,
      toneMapped: false,
      uniforms: {
        uMap: { value: fallbackTex },
        uHasMap: { value: 0 },
        uOpacity: { value: 1 },
        uCropOffset: { value: new THREE.Vector2(cropOffset[0], cropOffset[1]) },
        uCropRepeat: { value: new THREE.Vector2(cropRepeat[0], cropRepeat[1]) },
      },
    });
    faceMaterial.opacity = 1;
    faceMaterial.userData.baseOpacity = 1;
    faceMaterial.userData.baseTransparent = true;

    return { face, canvasBody, faceMaterial, edgeMaterial };
  }, [width, height, canvasDepth, artwork.id, artwork.clipPolygon, fallbackTex, cropOffset, cropRepeat]);

  useEffect(() => {
    let active = true;
    const mat = resources.faceMaterial;
    const loader = new THREE.TextureLoader();
    loader.setCrossOrigin("anonymous");
    let loadedTexture: THREE.Texture | null = null;

    loader.load(
      artwork.imageSrc,
      (tex) => {
        if (!active) {
          tex.dispose();
          return;
        }
        tex.colorSpace = THREE.NoColorSpace;
        tex.anisotropy = 4;
        tex.wrapS = THREE.ClampToEdgeWrapping;
        tex.wrapT = THREE.ClampToEdgeWrapping;
        tex.minFilter = THREE.LinearMipmapLinearFilter;
        tex.magFilter = THREE.LinearFilter;
        tex.needsUpdate = true;
        loadedTexture = tex;
        mat.uniforms.uMap.value = tex;
        mat.uniforms.uHasMap.value = 1;
        invalidate();
      },
      undefined,
      () => {},
    );

    return () => {
      active = false;
      if (loadedTexture) loadedTexture.dispose();
      mat.uniforms.uMap.value = fallbackTex;
      mat.uniforms.uHasMap.value = 0;
    };
  }, [artwork.imageSrc, resources.faceMaterial, fallbackTex, invalidate]);

  useEffect(
    () => () => {
      resources.face.dispose();
      resources.canvasBody.dispose();
      resources.faceMaterial.dispose();
      resources.edgeMaterial.dispose();
    },
    [resources],
  );

  useFrame((_, delta) => {
    const dt = Math.min(0.05, Math.max(0.001, delta));
    const group = groupRef.current;
    if (!group) return;

    const baseOpacity = opacityRef ? opacityRef.current : 1;
    const hovered = hoveredIndexRef?.current === index;
    const targetLift = hovered ? 1 : 0;
    hoverLiftRef.current += (targetLift - hoverLiftRef.current) * Math.min(1, dt * 10);

    const enteringIdx = enteringIndexRef?.current ?? null;
    const enterP = enterProgressRef?.current ?? 0;
    const isEntering = enteringIdx === index;

    let itemOpacity = baseOpacity;
    let extraPush = hoverLiftRef.current * 0.14;
    let itemScale = 1 + hoverLiftRef.current * 0.045;
    let targetY = yOffset + hoverLiftRef.current * 0.04;

    if (enteringIdx !== null) {
      if (isEntering) {
        itemOpacity = baseOpacity;
        extraPush += enterP * 0.35;
        itemScale += enterP * 0.12;
        targetY = yOffset * (1 - enterP);
      } else {
        itemOpacity = baseOpacity * Math.max(0, 1 - enterP * 1.4);
      }
    }

    const r = radius + extraPush;
    group.position.set(Math.sin(angle) * r, targetY, Math.cos(angle) * r);
    group.scale.setScalar(itemScale);

    const faceMat = faceMeshRef.current?.material;
    if (faceMat instanceof THREE.ShaderMaterial) {
      faceMat.uniforms.uOpacity.value = itemOpacity;
      faceMat.opacity = itemOpacity;
      faceMat.depthWrite = itemOpacity > 0.35;
    }
    const edgeMat = edgeMeshRef.current?.material;
    if (edgeMat instanceof THREE.MeshStandardMaterial) {
      edgeMat.opacity = itemOpacity;
      edgeMat.depthWrite = itemOpacity > 0.35;
    }
  });

  const x = Math.sin(angle) * radius;
  const z = Math.cos(angle) * radius;

  return (
    <group
      ref={groupRef}
      name={`artwork-${artwork.id}`}
      position={[x, yOffset, z]}
      rotation={[0, angle, 0]}
      userData={{
        artworkId: artwork.id,
        artworkIndex: index,
        title: artwork.title,
        category: artwork.category,
        aspectRatio: ratio,
        worldReady: artwork.world?.ready ?? false,
        accentHex: artwork.world?.accentHex,
        cameraOffset: artwork.world?.cameraOffset,
      }}
      onPointerOver={(event) => {
        if (!onArtworkHover) return;
        event.stopPropagation();
        onArtworkHover(index);
      }}
      onPointerOut={(event) => {
        if (!onArtworkHover) return;
        event.stopPropagation();
        onArtworkHover(null);
      }}
      onClick={(event) => {
        if (!onArtworkSelect) return;
        event.stopPropagation();
        onArtworkSelect(index);
      }}
    >
      <mesh ref={edgeMeshRef} geometry={resources.canvasBody} material={resources.edgeMaterial} />
      <mesh
        ref={faceMeshRef}
        geometry={resources.face}
        material={resources.faceMaterial}
        position={[0, 0, canvasDepth / 2 + 0.002]}
      />
    </group>
  );
}

export default function RebelionGalleryModel({
  opacityRef,
  hoveredIndexRef,
  enteringIndexRef,
  enterProgressRef,
  onArtworkHover,
  onArtworkSelect,
}: RebelionGalleryModelProps = {}) {
  const artworks = REBELION_ORIGINAL_ARTWORKS;
  const ringRadius = useMemo(() => getRebelionRingRadius(artworks), [artworks]);
  const fallbackTex = useMemo(() => {
    const tex = new THREE.DataTexture(new Uint8Array([215, 209, 199, 255]), 1, 1);
    tex.needsUpdate = true;
    return tex;
  }, []);

  useEffect(
    () => () => {
      fallbackTex.dispose();
    },
    [fallbackTex],
  );

  const count = artworks.length;

  return (
    <group name="rebelion-rotunda">
      {artworks.map((artwork, index) => (
        <ArtworkCanvas
          key={artwork.id}
          artwork={artwork}
          index={index}
          angle={(index * Math.PI * 2) / Math.max(1, count)}
          radius={ringRadius}
          yOffset={Y_OFFSETS[index % Y_OFFSETS.length] ?? 0}
          fallbackTex={fallbackTex}
          opacityRef={opacityRef}
          hoveredIndexRef={hoveredIndexRef}
          enteringIndexRef={enteringIndexRef}
          enterProgressRef={enterProgressRef}
          onArtworkHover={onArtworkHover}
          onArtworkSelect={onArtworkSelect}
        />
      ))}
    </group>
  );
}
