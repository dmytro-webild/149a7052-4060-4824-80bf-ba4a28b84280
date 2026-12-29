import { useEffect, useMemo } from "react";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { REBELION_ORIGINAL_ARTWORKS, type RebelionArtwork } from "@/data/rebelionArtworks";

const MIN_RING_RADIUS = 1.28;
const CANVAS_HEIGHT = 1.18;
const LANDSCAPE_HEIGHT_FACTOR = 0.82;
const CANVAS_DEPTH = 0.042;
const BACKING_PAD = 0.012;
const FRAME_GAP = 0.14;
const Y_OFFSETS = [0.02, 0.14, -0.09, 0.1, -0.11, 0.06, -0.06, 0.12, -0.08, 0.04, -0.1, 0.09, -0.07];

function getArtworkSize(artwork: RebelionArtwork) {
  const ratio = artwork.aspectRatio ?? 0.75;
  const height = ratio > 1 ? CANVAS_HEIGHT * LANDSCAPE_HEIGHT_FACTOR : CANVAS_HEIGHT;
  return { width: height * ratio, height, ratio };
}

function getRingRadius(artworks: RebelionArtwork[]) {
  const count = artworks.length;
  if (count <= 2) return MIN_RING_RADIUS;
  let maxChord = 0;
  for (let i = 0; i < count; i += 1) {
    const curr = getArtworkSize(artworks[i]).width + BACKING_PAD * 2;
    const next = getArtworkSize(artworks[(i + 1) % count]).width + BACKING_PAD * 2;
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
  backingMaterial,
  edgeMaterial,
}: {
  artwork: RebelionArtwork;
  angle: number;
  radius: number;
  yOffset: number;
  backingMaterial: THREE.MeshStandardMaterial;
  edgeMaterial: THREE.MeshStandardMaterial;
}) {
  const invalidate = useThree((state) => state.invalidate);
  const { width, height, ratio } = getArtworkSize(artwork);

  const resources = useMemo(() => {
    const face = new THREE.PlaneGeometry(width, height);
    const backing = new THREE.BoxGeometry(
      width + BACKING_PAD * 2,
      height + BACKING_PAD * 2,
      CANVAS_DEPTH,
    );
    const trim = new THREE.BoxGeometry(
      width + BACKING_PAD * 2 + 0.01,
      0.008,
      CANVAS_DEPTH + 0.006,
    );
    const faceMaterial = new THREE.MeshBasicMaterial({
      color: "#ffffff",
      toneMapped: false,
      side: THREE.FrontSide,
    });
    faceMaterial.name = `artwork-face-${artwork.id}`;
    return { face, backing, trim, faceMaterial };
  }, [width, height, artwork.id]);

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
        tex.needsUpdate = true;
        loadedTexture = tex;
        mat.map = tex;
        mat.needsUpdate = true;
        invalidate();
      },
      undefined,
      () => {
        // Retain clean matte canvas backing when texture cannot load
      },
    );

    return () => {
      active = false;
      if (loadedTexture) {
        loadedTexture.dispose();
      }
      mat.map = null;
    };
  }, [artwork.imageSrc, resources.faceMaterial, invalidate]);

  useEffect(
    () => () => {
      resources.face.dispose();
      resources.backing.dispose();
      resources.trim.dispose();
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
      <mesh geometry={resources.backing} material={backingMaterial} />
      <mesh
        geometry={resources.face}
        material={resources.faceMaterial}
        position={[0, 0, CANVAS_DEPTH / 2 + 0.003]}
      />
      <mesh
        geometry={resources.trim}
        material={edgeMaterial}
        position={[0, height / 2 + BACKING_PAD, 0]}
      />
      <mesh
        geometry={resources.trim}
        material={edgeMaterial}
        position={[0, -(height / 2 + BACKING_PAD), 0]}
      />
    </group>
  );
}

export default function RebelionGalleryModel() {
  const artworks = REBELION_ORIGINAL_ARTWORKS;
  const ringRadius = useMemo(() => getRingRadius(artworks), [artworks]);
  const shared = useMemo(() => {
    const backingMaterial = new THREE.MeshStandardMaterial({
      name: "gallery-backing",
      color: "#161618",
      roughness: 0.82,
      metalness: 0.12,
    });
    const edgeMaterial = new THREE.MeshStandardMaterial({
      name: "gallery-trim",
      color: "#6e6e73",
      roughness: 0.42,
      metalness: 0.65,
    });
    const ringMaterial = new THREE.MeshStandardMaterial({
      name: "gallery-ring",
      color: "#a8a8ad",
      roughness: 0.35,
      metalness: 0.78,
    });
    const railUpper = new THREE.TorusGeometry(ringRadius - 0.14, 0.006, 12, 128);
    const railLower = new THREE.TorusGeometry(ringRadius - 0.14, 0.006, 12, 128);
    const coreHalo = new THREE.TorusGeometry(ringRadius * 0.32, 0.005, 12, 64);
    return { backingMaterial, edgeMaterial, ringMaterial, railUpper, railLower, coreHalo };
  }, [ringRadius]);

  useEffect(
    () => () => {
      shared.backingMaterial.dispose();
      shared.edgeMaterial.dispose();
      shared.ringMaterial.dispose();
      shared.railUpper.dispose();
      shared.railLower.dispose();
      shared.coreHalo.dispose();
    },
    [shared],
  );

  const count = artworks.length;

  return (
    <group name="rebelion-rotunda" rotation={[-0.08, 0, 0]}>
      <mesh
        geometry={shared.railUpper}
        material={shared.ringMaterial}
        position={[0, 0.56, 0]}
        rotation={[Math.PI / 2, 0, 0]}
      />
      <mesh
        geometry={shared.railLower}
        material={shared.ringMaterial}
        position={[0, -0.56, 0]}
        rotation={[Math.PI / 2, 0, 0]}
      />
      <mesh
        geometry={shared.coreHalo}
        material={shared.edgeMaterial}
        rotation={[Math.PI / 2, 0, 0]}
      />
      {artworks.map((artwork, index) => (
        <ArtworkCanvas
          key={artwork.id}
          artwork={artwork}
          angle={(index * Math.PI * 2) / Math.max(1, count)}
          radius={ringRadius}
          yOffset={Y_OFFSETS[index % Y_OFFSETS.length] ?? 0}
          backingMaterial={shared.backingMaterial}
          edgeMaterial={shared.edgeMaterial}
        />
      ))}
    </group>
  );
}
