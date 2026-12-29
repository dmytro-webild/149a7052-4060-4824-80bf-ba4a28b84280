import type { ArtworkCrop } from "@/data/rebelionArtworks";

export interface ImpastoNormalData {
  canvas: HTMLCanvasElement;
  width: number;
  height: number;
  normals: Float32Array;
}

const MAX_DIM = 420;
const cache = new Map<string, Promise<ImpastoNormalData | null>>();

function cacheKey(imageSrc: string, crop?: ArtworkCrop): string {
  if (!crop) return imageSrc;
  return `${imageSrc}|${crop.top.toFixed(4)},${crop.right.toFixed(4)},${crop.bottom.toFixed(4)},${crop.left.toFixed(4)}`;
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.decoding = "async";
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("Image load failed"));
    img.src = src;
  });
}

async function buildImpastoNormalData(
  imageSrc: string,
  crop?: ArtworkCrop,
): Promise<ImpastoNormalData | null> {
  if (typeof document === "undefined") return null;
  try {
    const img = await loadImage(imageSrc);
    const natW = img.naturalWidth;
    const natH = img.naturalHeight;
    if (!natW || !natH) return null;

    const sx = crop ? Math.floor(crop.left * natW) : 0;
    const sy = crop ? Math.floor(crop.top * natH) : 0;
    const sw = crop ? Math.max(1, Math.floor((1 - crop.left - crop.right) * natW)) : natW;
    const sh = crop ? Math.max(1, Math.floor((1 - crop.top - crop.bottom) * natH)) : natH;

    const scale = Math.min(1, MAX_DIM / Math.max(sw, sh));
    const width = Math.max(32, Math.round(sw * scale));
    const height = Math.max(32, Math.round(sh * scale));

    const srcCanvas = document.createElement("canvas");
    srcCanvas.width = width;
    srcCanvas.height = height;
    const srcCtx = srcCanvas.getContext("2d", { willReadFrequently: true });
    if (!srcCtx) return null;

    srcCtx.drawImage(img, sx, sy, sw, sh, 0, 0, width, height);
    const pixels = srcCtx.getImageData(0, 0, width, height).data;

    // Build perceptual height field from untouched pixel luminance + subtle local contrast
    const rawHeight = new Float32Array(width * height);
    for (let i = 0; i < width * height; i += 1) {
      const p = i * 4;
      const r = pixels[p] / 255;
      const g = pixels[p + 1] / 255;
      const b = pixels[p + 2] / 255;
      const luma = 0.299 * r + 0.587 * g + 0.114 * b;
      // Paint impasto tends to stand proud both on bright thick highlights and rich dark pigment edges
      rawHeight[i] = luma;
    }

    // Light 3x3 smoothing pass to reduce JPEG compression noise while preserving brushstrokes
    const smooth = new Float32Array(width * height);
    for (let y = 0; y < height; y += 1) {
      const y0 = Math.max(0, y - 1);
      const y2 = Math.min(height - 1, y + 1);
      for (let x = 0; x < width; x += 1) {
        const x0 = Math.max(0, x - 1);
        const x2 = Math.min(width - 1, x + 1);
        const c =
          rawHeight[y0 * width + x0] +
          rawHeight[y0 * width + x] * 2 +
          rawHeight[y0 * width + x2] +
          rawHeight[y * width + x0] * 2 +
          rawHeight[y * width + x] * 4 +
          rawHeight[y * width + x2] * 2 +
          rawHeight[y2 * width + x0] +
          rawHeight[y2 * width + x] * 2 +
          rawHeight[y2 * width + x2];
        smooth[y * width + x] = c / 16;
      }
    }

    // Sobel derivative to extract physical brushstroke and palette-knife ridges + raw canvas weave
    const normalCanvas = document.createElement("canvas");
    normalCanvas.width = width;
    normalCanvas.height = height;
    const normalCtx = normalCanvas.getContext("2d");
    if (!normalCtx) return null;

    const out = normalCtx.createImageData(width, height);
    const normals = new Float32Array(width * height * 3);
    const strength = 4.6;
    const weaveFreq = 0.85;
    const weaveAmp = 0.085;

    for (let y = 0; y < height; y += 1) {
      const y0 = Math.max(0, y - 1);
      const y2 = Math.min(height - 1, y + 1);
      const wy = Math.cos(y * weaveFreq);
      for (let x = 0; x < width; x += 1) {
        const x0 = Math.max(0, x - 1);
        const x2 = Math.min(width - 1, x + 1);

        const tl = smooth[y0 * width + x0];
        const tc = smooth[y0 * width + x];
        const tr = smooth[y0 * width + x2];
        const ml = smooth[y * width + x0];
        const mr = smooth[y * width + x2];
        const bl = smooth[y2 * width + x0];
        const bc = smooth[y2 * width + x];
        const br = smooth[y2 * width + x2];

        const gx = (tr + 2 * mr + br - (tl + 2 * ml + bl)) * strength;
        const gy = (bl + 2 * bc + br - (tl + 2 * tc + tr)) * strength;

        const wx = Math.cos(x * weaveFreq);
        const nxRaw = -gx - wx * wy * weaveAmp;
        const nyRaw = gy + wx * wy * weaveAmp;
        const nzRaw = 1.0;

        const invLen = 1 / Math.hypot(nxRaw, nyRaw, nzRaw);
        const nx = nxRaw * invLen;
        const ny = nyRaw * invLen;
        const nz = nzRaw * invLen;

        const idx = y * width + x;
        const nIdx = idx * 3;
        normals[nIdx] = nx;
        normals[nIdx + 1] = ny;
        normals[nIdx + 2] = nz;

        const p = idx * 4;
        out.data[p] = Math.round((nx * 0.5 + 0.5) * 255);
        out.data[p + 1] = Math.round((ny * 0.5 + 0.5) * 255);
        out.data[p + 2] = Math.round((nz * 0.5 + 0.5) * 255);
        out.data[p + 3] = 255;
      }
    }

    normalCtx.putImageData(out, 0, 0);
    return { canvas: normalCanvas, width, height, normals };
  } catch {
    return null;
  }
}

export function getImpastoNormalData(
  imageSrc: string,
  crop?: ArtworkCrop,
): Promise<ImpastoNormalData | null> {
  const key = cacheKey(imageSrc, crop);
  const existing = cache.get(key);
  if (existing) return existing;
  const pending = buildImpastoNormalData(imageSrc, crop);
  cache.set(key, pending);
  return pending;
}
