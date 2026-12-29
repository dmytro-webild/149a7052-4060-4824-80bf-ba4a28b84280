import { useEffect, useMemo, useRef } from "react";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import {
  REBELION_ORIGINAL_ARTWORKS,
  getArtworkDepthScale,
  getCroppedAspectRatio,
  type RebelionArtwork,
} from "@/data/rebelionArtworks";
import { getImpastoNormalData } from "@/utils/impastoMap";

const MIN_RING_RADIUS = 1.28;
const CANVAS_HEIGHT = 1.22;
const LANDSCAPE_HEIGHT_FACTOR = 0.82;
const FRAME_GAP = 0.16;
const Y_OFFSETS = [0.02, 0.12, -0.08, 0.09, -0.1, 0.06, -0.06, 0.11, -0.07, 0.04, -0.09, 0.08, -0.06];

const IMPASTO_VERTEX_SHADER = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vWorldPos;
  varying vec3 vNormalW;
  varying vec3 vTangentW;
  varying vec3 vBitangentW;

  void main() {
    vUv = uv;
    vec4 worldPos = modelMatrix * vec4(position, 1.0);
    vWorldPos = worldPos.xyz;
    mat3 normalMat = mat3(modelMatrix);
    vNormalW = normalize(normalMat * vec3(0.0, 0.0, 1.0));
    vTangentW = normalize(normalMat * vec3(1.0, 0.0, 0.0));
    vBitangentW = normalize(normalMat * vec3(0.0, 1.0, 0.0));
    gl_Position = projectionMatrix * viewMatrix * worldPos;
  }
`;

const IMPASTO_FRAGMENT_SHADER = /* glsl */ `
  uniform sampler2D uMap;
  uniform sampler2D uNormalMap;
  uniform float uHasMap;
  uniform float uHasNormal;
  uniform float uOpacity;
  uniform vec2 uCropOffset;
  uniform vec2 uCropRepeat;

  varying vec2 vUv;
  varying vec3 vWorldPos;
  varying vec3 vNormalW;
  varying vec3 vTangentW;
  varying vec3 vBitangentW;

  void main() {
    if (uHasMap < 0.5) {
      gl_FragColor = vec4(0.09, 0.08, 0.07, uOpacity);
      return;
    }

    vec2 imgUv = vUv * uCropRepeat + uCropOffset;
    vec3 baseColor = texture2D(uMap, imgUv).rgb;

    if (uHasNormal > 0.5) {
      vec3 nSample = texture2D(uNormalMap, vUv).rgb * 2.0 - 1.0;
      float slope = length(nSample.xy);
      vec3 nLocal = normalize(vec3(nSample.xy * 1.18, max(0.25, nSample.z)));
      vec3 N = normalize(vTangentW * nLocal.x + vBitangentW * nLocal.y + vNormalW * nLocal.z);

      vec3 V = normalize(cameraPosition - vWorldPos);
      vec3 L1 = normalize(vec3(0.55, 0.62, 0.56));
      vec3 L2 = normalize(vec3(-0.60, -0.22, 0.77));

      float baseD1 = dot(vNormalW, L1);
      float baseD2 = dot(vNormalW, L2);
      float relief = (dot(N, L1) - baseD1) * 0.75 + (dot(N, L2) - baseD2) * 0.35;

      vec3 H1 = normalize(L1 + V);
      vec3 H2 = normalize(L2 + V);
      float ridgeMask = smoothstep(0.04, 0.38, slope);
      float spec1 = pow(max(dot(N, H1), 0.0), 28.0) * ridgeMask * 0.11;
      float spec2 = pow(max(dot(N, H2), 0.0), 22.0) * ridgeMask * 0.05;

      vec3 lit = clamp(
        baseColor * (1.0 + clamp(relief * 0.32, -0.10, 0.10)) +
          vec3(1.0, 0.985, 0.95) * spec1 +
          vec3(0.92, 0.95, 1.0) * spec2,
        0.0,
        1.0
      );
      gl_FragColor = vec4(lit, uOpacity);
      return;
    }

    gl_FragColor = vec4(baseColor, uOpacity);
  }
`;

function getArtworkSize(artwork: RebelionArtwork) {
  const ratio = getCroppedAspectRatio(artwork);
  const height = ratio > 1 ? CANVAS_HEIGHT * LANDSCAPE_HEIGHT_FACTOR : CANVAS_HEIGHT;
  return { width: height * ratio, height, ratio };
}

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

function getRingRadius(artworks: RebelionArtwork[]) {
  const count = artworks.length;
  if (count <= 2) return MIN_RING_RADIUS;
  let maxChord = 0;
  for (let i = 0; i < count; i += 1) {
    const curr = getArtworkSize(artworks[i]).width;
    const next = getArtworkSize(artworks[(i + 1) % count]).width;
    const chord = (curr + next) / 2 + FRAME_GAP;
    if (chord > maxChord) maxChord = chord;
  }
  const needed = maxChord / (2 * Math.sin(Math.PI / count));
  return Math.max(MIN_RING_RADIUS, needed);
}

function ArtworkCanvas({
  artwork,
  angle,
  radius,
  yOffset,
  edgeMaterial,
  fallbackTex,
}: {
  artwork: RebelionArtwork;
  angle: number;
  radius: number;
  yOffset: number;
  edgeMaterial: THREE.MeshStandardMaterial;
  fallbackTex: THREE.DataTexture;
}) {
  const invalidate = useThree((state) => state.invalidate);
  const faceMeshRef = useRef<THREE.Mesh>(null);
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

    const faceMaterial = new THREE.ShaderMaterial({
      name: `artwork-impasto-${artwork.id}`,
      vertexShader: IMPASTO_VERTEX_SHADER,
      fragmentShader: IMPASTO_FRAGMENT_SHADER,
      side: THREE.FrontSide,
      transparent: false,
      toneMapped: false,
      uniforms: {
        uMap: { value: fallbackTex },
        uNormalMap: { value: fallbackTex },
        uHasMap: { value: 0 },
        uHasNormal: { value: 0 },
        uOpacity: { value: 1 },
        uCropOffset: { value: new THREE.Vector2(cropOffset[0], cropOffset[1]) },
        uCropRepeat: { value: new THREE.Vector2(cropRepeat[0], cropRepeat[1]) },
      },
    });
    faceMaterial.opacity = 1;
    faceMaterial.userData.baseOpacity = 1;
    faceMaterial.userData.baseTransparent = false;

    return { face, canvasBody, faceMaterial };
  }, [width, height, canvasDepth, artwork.id, artwork.clipPolygon, fallbackTex, cropOffset, cropRepeat]);

  useEffect(() => {
    let active = true;
    const mat = resources.faceMaterial;
    const loader = new THREE.TextureLoader();
    loader.setCrossOrigin("anonymous");
    let loadedTexture: THREE.Texture | null = null;
    let normalTexture: THREE.CanvasTexture | null = null;

    loader.load(
      artwork.imageSrc,
      (tex) => {
        if (!active) {
          tex.dispose();
          return;
        }
        // Keep raw sRGB bytes untouched so the ShaderMaterial reproduces exact original photo colors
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
      () => {
        // Keep clean dark canvas edge when texture cannot load
      },
    );

    void getImpastoNormalData(artwork.imageSrc, artwork.crop).then((data) => {
      if (!active || !data) return;
      const nTex = new THREE.CanvasTexture(data.canvas);
      nTex.colorSpace = THREE.NoColorSpace;
      nTex.wrapS = THREE.ClampToEdgeWrapping;
      nTex.wrapT = THREE.ClampToEdgeWrapping;
      nTex.minFilter = THREE.LinearMipmapLinearFilter;
      nTex.magFilter = THREE.LinearFilter;
      nTex.anisotropy = 4;
      nTex.needsUpdate = true;
      normalTexture = nTex;
      mat.uniforms.uNormalMap.value = nTex;
      mat.uniforms.uHasNormal.value = 1;
      invalidate();
    });

    return () => {
      active = false;
      if (loadedTexture) loadedTexture.dispose();
      if (normalTexture) normalTexture.dispose();
      mat.uniforms.uMap.value = fallbackTex;
      mat.uniforms.uNormalMap.value = fallbackTex;
      mat.uniforms.uHasMap.value = 0;
      mat.uniforms.uHasNormal.value = 0;
    };
  }, [artwork.imageSrc, artwork.crop, resources.faceMaterial, fallbackTex, invalidate]);

  useEffect(() => {
    const mesh = faceMeshRef.current;
    const mat = resources.faceMaterial;
    if (!mesh) return undefined;
    const syncOpacity = () => {
      mat.uniforms.uOpacity.value = mat.opacity;
    };
    mesh.onBeforeRender = syncOpacity;
    return () => {
      if (mesh.onBeforeRender === syncOpacity) {
        mesh.onBeforeRender = () => {};
      }
    };
  }, [resources.faceMaterial]);

  useEffect(
    () => () => {
      resources.face.dispose();
      resources.canvasBody.dispose();
      resources.faceMaterial.dispose();
    },
    [resources],
  );

  const x = Math.sin(angle) * radius;
  const z = Math.cos(angle) * radius;

  return (
    <group
      name={`artwork-${artwork.id}`}
      position={[x, yOffset, z]}
      rotation={[0, angle, 0]}
      userData={{
        artworkId: artwork.id,
        title: artwork.title,
        category: artwork.category,
        aspectRatio: ratio,
        worldReady: artwork.world?.ready ?? false,
        accentHex: artwork.world?.accentHex,
        cameraOffset: artwork.world?.cameraOffset,
      }}
    >
      <mesh geometry={resources.canvasBody} material={edgeMaterial} />
      <mesh
        ref={faceMeshRef}
        geometry={resources.face}
        material={resources.faceMaterial}
        position={[0, 0, canvasDepth / 2 + 0.002]}
      />
    </group>
  );
}

export default function RebelionGalleryModel() {
  const artworks = REBELION_ORIGINAL_ARTWORKS;
  const ringRadius = useMemo(() => getRingRadius(artworks), [artworks]);
  const shared = useMemo(() => {
    const edgeMaterial = new THREE.MeshStandardMaterial({
      name: "gallery-edge",
      color: "#1a1714",
      roughness: 0.92,
      metalness: 0.04,
    });
    const fallbackTex = new THREE.DataTexture(new Uint8Array([128, 128, 255, 255]), 1, 1);
    fallbackTex.needsUpdate = true;
    return { edgeMaterial, fallbackTex };
  }, []);

  useEffect(
    () => () => {
      shared.edgeMaterial.dispose();
      shared.fallbackTex.dispose();
    },
    [shared],
  );

  const count = artworks.length;

  return (
    <group name="rebelion-rotunda" rotation={[-0.08, 0, 0]}>
      {artworks.map((artwork, index) => (
        <ArtworkCanvas
          key={artwork.id}
          artwork={artwork}
          angle={(index * Math.PI * 2) / Math.max(1, count)}
          radius={ringRadius}
          yOffset={Y_OFFSETS[index % Y_OFFSETS.length] ?? 0}
          edgeMaterial={shared.edgeMaterial}
          fallbackTex={shared.fallbackTex}
        />
      ))}
    </group>
  );
}
