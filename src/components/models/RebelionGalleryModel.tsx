import { useEffect, useMemo } from "react";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import {
  REBELION_ORIGINAL_ARTWORKS,
  getCroppedAspectRatio,
  type RebelionArtwork,
} from "@/data/rebelionArtworks";

const MIN_RING_RADIUS = 1.28;
const CANVAS_HEIGHT = 1.22;
const LANDSCAPE_HEIGHT_FACTOR = 0.82;
const CANVAS_DEPTH = 0.022;
const FRAME_GAP = 0.16;
const Y_OFFSETS = [0.02, 0.12, -0.08, 0.09, -0.1, 0.06, -0.06, 0.11, -0.07, 0.04, -0.09, 0.08, -0.06];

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
}: {
  artwork: RebelionArtwork;
  angle: number;
  radius: number;
  yOffset: number;
  edgeMaterial: THREE.MeshStandardMaterial;
}) {
  const invalidate = useThree((state) => state.invalidate);
  const { width, height, ratio } = getArtworkSize(artwork);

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
        depth: CANVAS_DEPTH,
        bevelEnabled: false,
      });
      canvasBody.translate(0, 0, -CANVAS_DEPTH / 2);
    } else {
      face = new THREE.PlaneGeometry(width, height);
      canvasBody = new THREE.BoxGeometry(width, height, CANVAS_DEPTH);
    }

    const faceMaterial = new THREE.MeshBasicMaterial({
      color: "#ffffff",
      toneMapped: false,
      side: THREE.FrontSide,
    });
    faceMaterial.name = `artwork-face-${artwork.id}`;
    return { face, canvasBody, faceMaterial };
  }, [width, height, artwork.id, artwork.clipPolygon]);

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
        tex.colorSpace = THREE.SRGBColorSpace;
        tex.anisotropy = 4;
        tex.minFilter = THREE.LinearMipmapLinearFilter;
        tex.magFilter = THREE.LinearFilter;
        if (artwork.crop) {
          const visibleW = Math.max(0.05, 1 - artwork.crop.left - artwork.crop.right);
          const visibleH = Math.max(0.05, 1 - artwork.crop.top - artwork.crop.bottom);
          tex.repeat.set(visibleW, visibleH);
          tex.offset.set(artwork.crop.left, artwork.crop.bottom);
        }
        tex.needsUpdate = true;
        loadedTexture = tex;
        mat.map = tex;
        mat.needsUpdate = true;
        invalidate();
      },
      undefined,
      () => {
        // Retain clean dark edge when texture cannot load
      },
    );

    return () => {
      active = false;
      if (loadedTexture) {
        loadedTexture.dispose();
      }
      mat.map = null;
    };
  }, [artwork.imageSrc, artwork.crop, resources.faceMaterial, invalidate]);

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
        geometry={resources.face}
        material={resources.faceMaterial}
        position={[0, 0, CANVAS_DEPTH / 2 + 0.002]}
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
      color: "#09090b",
      roughness: 0.9,
      metalness: 0.05,
    });
    return { edgeMaterial };
  }, []);

  useEffect(
    () => () => {
      shared.edgeMaterial.dispose();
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
        />
      ))}
    </group>
  );
}
