import {
  REBELION_ORIGINAL_ARTWORKS,
  getCroppedAspectRatio,
  type RebelionArtwork,
} from "@/data/rebelionArtworks";

export const REBELION_CANVAS_HEIGHT = 1.22;
export const REBELION_LANDSCAPE_FACTOR = 0.82;
const MIN_RING_RADIUS = 1.28;
const FRAME_GAP = 0.16;

export function getArtworkSize(artwork: RebelionArtwork) {
  const ratio = getCroppedAspectRatio(artwork);
  const height = ratio > 1 ? REBELION_CANVAS_HEIGHT * REBELION_LANDSCAPE_FACTOR : REBELION_CANVAS_HEIGHT;
  return { width: height * ratio, height, ratio };
}

export function getRebelionRingRadius(artworks: RebelionArtwork[] = REBELION_ORIGINAL_ARTWORKS) {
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
