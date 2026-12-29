/* eslint-disable */
import { useEffect, useMemo } from 'react';
import * as THREE from 'three';

function hash2(x: number, y: number): number {
  let h = (x * 374761393 + y * 668265263) | 0;
  h = ((h ^ (h >> 13)) * 1274126177) | 0;
  return ((h ^ (h >> 16)) >>> 0) / 4294967295;
}

function hash1(n: number): number {
  let h = (n * 747796405 + 2891336453) | 0;
  h = ((h ^ (h >> 15)) * 277803737) | 0;
  return ((h ^ (h >> 16)) >>> 0) / 4294967295;
}

function smoothNoise(x: number, y: number): number {
  const xi = Math.floor(x);
  const yi = Math.floor(y);
  const xf = x - xi;
  const yf = y - yi;
  const u = xf * xf * (3 - 2 * xf);
  const v = yf * yf * (3 - 2 * yf);

  const a = hash2(xi, yi);
  const b = hash2(xi + 1, yi);
  const c = hash2(xi, yi + 1);
  const d = hash2(xi + 1, yi + 1);

  return (a * (1 - u) + b * u) * (1 - v) + (c * (1 - u) + d * u) * v;
}

function fbm(x: number, y: number, octaves = 3): number {
  let val = 0;
  let amp = 0.5;
  let freq = 1;
  let norm = 0;
  for (let i = 0; i < octaves; i++) {
    val += amp * smoothNoise(x * freq, y * freq);
    norm += amp;
    amp *= 0.5;
    freq *= 2.03;
  }
  return val / norm;
}

function clampByte(v: number): number {
  return v < 0 ? 0 : v > 255 ? 255 : v | 0;
}

function createRawCanvasTextures(uMargin: number, vMargin: number) {
  const width = 768;
  const height = 1024;

  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = width;
  colorCanvas.height = height;
  const colorCtx = colorCanvas.getContext('2d')!;
  const colorImg = colorCtx.createImageData(width, height);
  const cData = colorImg.data;

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = width;
  bumpCanvas.height = height;
  const bumpCtx = bumpCanvas.getContext('2d')!;
  const bumpImg = bumpCtx.createImageData(width, height);
  const bData = bumpImg.data;

  const threadProfile = [0.68, 1.0, 0.76];

  for (let y = 0; y < height; y++) {
    const v = 1 - y / (height - 1);
    const ty = (y / 3) | 0;
    const fy = y % 3;
    const pWeft = threadProfile[fy];
    const weftYarnTone = (hash1(ty * 43 + 17) - 0.5) * 9;

    const distBottom = (v - vMargin) / 0.055;
    const distTop = (1 - vMargin - v) / 0.055;
    const aoV =
      (distBottom < 0 ? 0 : distBottom > 1 ? 1 : distBottom * distBottom * (3 - 2 * distBottom)) *
      (distTop < 0 ? 0 : distTop > 1 ? 1 : distTop * distTop * (3 - 2 * distTop));

    for (let x = 0; x < width; x++) {
      const u = x / (width - 1);
      const tx = (x / 3) | 0;
      const fx = x % 3;
      const pWarp = threadProfile[fx];
      const warpYarnTone = (hash1(tx * 29 + 7) - 0.5) * 9;

      const warpOnTop = ((tx + ty) & 1) === 0;
      const weaveHeight = warpOnTop
        ? pWarp * (0.78 + 0.22 * pWeft)
        : pWeft * (0.78 + 0.22 * pWarp);

      const cloud = (fbm(x * 0.007, y * 0.007, 3) - 0.5) * 14;
      const slubWarp = smoothNoise(tx * 1.9, y * 0.055) > 0.81 ? -7 : 0;
      const slubWeft = smoothNoise(x * 0.055, ty * 1.9) > 0.82 ? 6 : 0;

      const fleckNoise = hash2(x, y);
      const isFleck = fleckNoise > 0.9986;

      const distLeft = (u - uMargin) / 0.07;
      const distRight = (1 - uMargin - u) / 0.07;
      const aoU =
        (distLeft < 0 ? 0 : distLeft > 1 ? 1 : distLeft * distLeft * (3 - 2 * distLeft)) *
        (distRight < 0 ? 0 : distRight > 1 ? 1 : distRight * distRight * (3 - 2 * distRight));

      const recessAO = 0.84 + 0.16 * (aoU * aoV);

      const yarnDelta =
        (warpOnTop ? warpYarnTone : weftYarnTone) +
        (weaveHeight - 0.72) * 26 +
        cloud +
        slubWarp +
        slubWeft;

      let r = (183 + yarnDelta) * recessAO;
      let g = (164 + yarnDelta * 0.93) * recessAO;
      let b = (139 + yarnDelta * 0.85) * recessAO;

      if (isFleck) {
        r -= 36;
        g -= 38;
        b -= 36;
      }

      const idx = (y * width + x) * 4;
      cData[idx] = clampByte(r);
      cData[idx + 1] = clampByte(g);
      cData[idx + 2] = clampByte(b);
      cData[idx + 3] = 255;

      const bumpVal = clampByte(weaveHeight * 215 + (warpOnTop ? 20 : 0) + (fleckNoise - 0.5) * 18);
      bData[idx] = bumpVal;
      bData[idx + 1] = bumpVal;
      bData[idx + 2] = bumpVal;
      bData[idx + 3] = 255;
    }
  }

  colorCtx.putImageData(colorImg, 0, 0);
  bumpCtx.putImageData(bumpImg, 0, 0);

  const map = new THREE.CanvasTexture(colorCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 8;

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.anisotropy = 8;

  return { map, bumpMap };
}

function createPrimedAndFlapTextures() {
  const size = 512;

  const frontColorCanvas = document.createElement('canvas');
  frontColorCanvas.width = size;
  frontColorCanvas.height = size;
  const frontCtx = frontColorCanvas.getContext('2d')!;
  const frontImg = frontCtx.createImageData(size, size);
  const fData = frontImg.data;

  const flapColorCanvas = document.createElement('canvas');
  flapColorCanvas.width = size;
  flapColorCanvas.height = size;
  const flapCtx = flapColorCanvas.getContext('2d')!;
  const flapImg = flapCtx.createImageData(size, size);
  const flData = flapImg.data;

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bumpCtx = bumpCanvas.getContext('2d')!;
  const bumpImg = bumpCtx.createImageData(size, size);
  const bData = bumpImg.data;

  const profile = [0.76, 1.0, 0.82];

  for (let y = 0; y < size; y++) {
    const ty = (y / 3) | 0;
    const pWeft = profile[y % 3];

    for (let x = 0; x < size; x++) {
      const u = x / (size - 1);
      const tx = (x / 3) | 0;
      const pWarp = profile[x % 3];
      const warpOnTop = ((tx + ty) & 1) === 0;
      const weave = warpOnTop ? pWarp * (0.82 + 0.18 * pWeft) : pWeft * (0.82 + 0.18 * pWarp);

      const brush =
        (Math.sin((x / size) * Math.PI * 10 + smoothNoise(x * 0.03, y * 0.03) * 2.5) * 0.5 +
          (smoothNoise(x * 0.04, y * 0.16) - 0.5)) *
        3.2;

      const delta = (weave - 0.82) * 14 + brush;

      const fr = 241 + delta;
      const fg = 239 + delta * 0.98;
      const fb = 233 + delta * 0.94;

      const idx = (y * size + x) * 4;
      fData[idx] = clampByte(fr);
      fData[idx + 1] = clampByte(fg);
      fData[idx + 2] = clampByte(fb);
      fData[idx + 3] = 255;

      // On the folded flap texture, u near 1.0 is the raw cut fabric inner edge on the back
      const frayWave = (smoothNoise(y * 0.35, x * 0.2) - 0.5) * 0.022;
      const rawBlendRaw = (u - (0.958 + frayWave)) / 0.032;
      const rawBlend = rawBlendRaw < 0 ? 0 : rawBlendRaw > 1 ? 1 : rawBlendRaw;

      // Slight studio handling variation on the back flap
      const studioDirt = (fbm(x * 0.025, y * 0.025, 2) - 0.5) * 8;
      const flapWhiteR = fr - 3 + studioDirt;
      const flapWhiteG = fg - 3 + studioDirt * 0.96;
      const flapWhiteB = fb - 4 + studioDirt * 0.92;

      const rawEdgeR = 186 + (weave - 0.8) * 24;
      const rawEdgeG = 168 + (weave - 0.8) * 22;
      const rawEdgeB = 143 + (weave - 0.8) * 20;

      flData[idx] = clampByte(flapWhiteR * (1 - rawBlend) + rawEdgeR * rawBlend);
      flData[idx + 1] = clampByte(flapWhiteG * (1 - rawBlend) + rawEdgeG * rawBlend);
      flData[idx + 2] = clampByte(flapWhiteB * (1 - rawBlend) + rawEdgeB * rawBlend);
      flData[idx + 3] = 255;

      const bv = clampByte(weave * 205 + brush * 4 + rawBlend * 22);
      bData[idx] = bv;
      bData[idx + 1] = bv;
      bData[idx + 2] = bv;
      bData[idx + 3] = 255;
    }
  }

  frontCtx.putImageData(frontImg, 0, 0);
  flapCtx.putImageData(flapImg, 0, 0);
  bumpCtx.putImageData(bumpImg, 0, 0);

  const frontMap = new THREE.CanvasTexture(frontColorCanvas);
  frontMap.colorSpace = THREE.SRGBColorSpace;
  frontMap.wrapS = THREE.RepeatWrapping;
  frontMap.wrapT = THREE.RepeatWrapping;
  frontMap.repeat.set(1.6, 2.1);
  frontMap.anisotropy = 8;

  const flapMap = new THREE.CanvasTexture(flapColorCanvas);
  flapMap.colorSpace = THREE.SRGBColorSpace;
  flapMap.wrapS = THREE.ClampToEdgeWrapping;
  flapMap.wrapT = THREE.RepeatWrapping;
  flapMap.anisotropy = 8;

  const primedBump = new THREE.CanvasTexture(bumpCanvas);
  primedBump.wrapS = THREE.RepeatWrapping;
  primedBump.wrapT = THREE.RepeatWrapping;
  primedBump.repeat.set(1.6, 2.1);
  primedBump.anisotropy = 8;

  const flapBump = new THREE.CanvasTexture(bumpCanvas);
  flapBump.wrapS = THREE.ClampToEdgeWrapping;
  flapBump.wrapT = THREE.RepeatWrapping;
  flapBump.anisotropy = 8;

  return { frontMap, flapMap, primedBump, flapBump };
}

function createPineWoodTextures() {
  const width = 256;
  const height = 512;

  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = width;
  colorCanvas.height = height;
  const colorCtx = colorCanvas.getContext('2d')!;
  const colorImg = colorCtx.createImageData(width, height);
  const cData = colorImg.data;

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = width;
  bumpCanvas.height = height;
  const bumpCtx = bumpCanvas.getContext('2d')!;
  const bumpImg = bumpCtx.createImageData(width, height);
  const bData = bumpImg.data;

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const warp = fbm(x * 0.035, y * 0.009, 3) * 5.5;
      const ringVal = Math.sin(x * 0.24 + warp);
      const lateWood = Math.pow((ringVal + 1) * 0.5, 2.4);
      const fineFiber = (smoothNoise(x * 0.65, y * 0.08) - 0.5) * 10;
      const macroTone = (fbm(x * 0.015, y * 0.012, 2) - 0.5) * 12;

      const r = 198 - lateWood * 26 + fineFiber + macroTone;
      const g = 163 - lateWood * 25 + fineFiber * 0.88 + macroTone * 0.9;
      const b = 120 - lateWood * 22 + fineFiber * 0.76 + macroTone * 0.8;

      const idx = (y * width + x) * 4;
      cData[idx] = clampByte(r);
      cData[idx + 1] = clampByte(g);
      cData[idx + 2] = clampByte(b);
      cData[idx + 3] = 255;

      const bv = clampByte(150 - lateWood * 55 + fineFiber * 3);
      bData[idx] = bv;
      bData[idx + 1] = bv;
      bData[idx + 2] = bv;
      bData[idx + 3] = 255;
    }
  }

  colorCtx.putImageData(colorImg, 0, 0);
  bumpCtx.putImageData(bumpImg, 0, 0);

  const map = new THREE.CanvasTexture(colorCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;
  map.anisotropy = 8;

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.anisotropy = 8;

  return { map, bumpMap };
}

interface ProfilePoint {
  y: number;
  z: number;
  u: number;
}

function pushTriangle(
  positions: number[],
  uvs: number[],
  a: [number, number, number],
  b: [number, number, number],
  c: [number, number, number],
  ua: [number, number],
  ub: [number, number],
  uc: [number, number]
) {
  positions.push(a[0], a[1], a[2], b[0], b[1], b[2], c[0], c[1], c[2]);
  uvs.push(ua[0], ua[1], ub[0], ub[1], uc[0], uc[1]);
}

function pushQuad(
  positions: number[],
  uvs: number[],
  a: [number, number, number],
  b: [number, number, number],
  c: [number, number, number],
  d: [number, number, number],
  ua: [number, number],
  ub: [number, number],
  uc: [number, number],
  ud: [number, number]
) {
  pushTriangle(positions, uvs, a, b, c, ua, ub, uc);
  pushTriangle(positions, uvs, a, c, d, ua, uc, ud);
}

/**
 * Mitered wooden stretcher bar running along local X.
 * Local y in [0, barW] goes from inner opening edge outward; local z goes from front (-Z) to back (+Z).
 */
function createMiteredWoodBarGeometry(
  innerLen: number,
  barW: number,
  zFront: number,
  zBack: number,
  miterGap = 0.0003
): THREE.BufferGeometry {
  const pts: ProfilePoint[] = [
    { y: 0.0009, z: zBack, u: 0.0 },
    { y: barW, z: zBack, u: 0.36 },
    { y: barW, z: zFront, u: 0.6 },
    { y: barW - 0.0055, z: zFront, u: 0.65 },
    { y: 0.001, z: zFront + 0.0038, u: 0.96 },
    { y: 0.0, z: zFront + 0.0048, u: 0.98 },
    { y: 0.0, z: zBack - 0.0009, u: 1.22 },
  ];

  const positions: number[] = [];
  const uvs: number[] = [];

  const halfInner = innerLen * 0.5;
  const xRight = (y: number) => halfInner + y - miterGap;
  const xLeft = (y: number) => -(halfInner + y - miterGap);
  const vScale = 2.6;

  const n = pts.length;
  for (let i = 0; i < n; i++) {
    const pA = pts[i];
    const pB = pts[(i + 1) % n];
    const uB = i === n - 1 ? 1.24 : pB.u;

    const AL: [number, number, number] = [xLeft(pA.y), pA.y, pA.z];
    const AR: [number, number, number] = [xRight(pA.y), pA.y, pA.z];
    const BR: [number, number, number] = [xRight(pB.y), pB.y, pB.z];
    const BL: [number, number, number] = [xLeft(pB.y), pB.y, pB.z];

    pushQuad(
      positions,
      uvs,
      AL,
      AR,
      BR,
      BL,
      [pA.u, AL[0] * vScale + 0.5],
      [pA.u, AR[0] * vScale + 0.5],
      [uB, BR[0] * vScale + 0.5],
      [uB, BL[0] * vScale + 0.5]
    );
  }

  // Right & Left 45-degree miter end caps
  const r0: [number, number, number] = [xRight(pts[0].y), pts[0].y, pts[0].z];
  const l0: [number, number, number] = [xLeft(pts[0].y), pts[0].y, pts[0].z];

  for (let i = 1; i < n - 1; i++) {
    const p1 = pts[i];
    const p2 = pts[i + 1];

    const r1: [number, number, number] = [xRight(p1.y), p1.y, p1.z];
    const r2: [number, number, number] = [xRight(p2.y), p2.y, p2.z];
    pushTriangle(
      positions,
      uvs,
      r0,
      r2,
      r1,
      [pts[0].y * 8, pts[0].z * 8],
      [p2.y * 8, p2.z * 8],
      [p1.y * 8, p1.z * 8]
    );

    const l1: [number, number, number] = [xLeft(p1.y), p1.y, p1.z];
    const l2: [number, number, number] = [xLeft(p2.y), p2.y, p2.z];
    pushTriangle(
      positions,
      uvs,
      l0,
      l1,
      l2,
      [pts[0].y * 8, pts[0].z * 8],
      [p1.y * 8, p1.z * 8],
      [p2.y * 8, p2.z * 8]
    );
  }

  const geom = new THREE.BufferGeometry();
  geom.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geom.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geom.computeVertexNormals();
  return geom;
}

/**
 * Wrapped artist canvas strip along local X:
 * wraps from front edge (zFrontOuter), around rounded outer side wall (y = yOuterOffset),
 * onto the back of the wooden stretcher bar (zBackOuter) inward by flapW.
 */
function createCanvasWrapStripGeometry(options: {
  spanLen: number;
  flapW: number;
  zFrontOuter: number;
  zWoodBack: number;
  zBackOuter: number;
  yOuterOffset: number;
  taperBackFlapEnds: boolean;
}): THREE.BufferGeometry {
  const {
    spanLen,
    flapW,
    zFrontOuter,
    zWoodBack,
    zBackOuter,
    yOuterOffset,
    taperBackFlapEnds,
  } = options;

  const r = 0.0019;
  const arcSegs = 5;
  const outerPts: Array<{ y: number; z: number; onBackFlap: boolean }> = [];

  // 1. Front rounded corner arc from (y = yOuterOffset - r, z = zFrontOuter) to (y = yOuterOffset, z = zFrontOuter + r)
  for (let i = 0; i <= arcSegs; i++) {
    const theta = -Math.PI * 0.5 + (i / arcSegs) * (Math.PI * 0.5);
    const cy = yOuterOffset - r;
    const cz = zFrontOuter + r;
    outerPts.push({
      y: cy + Math.cos(theta) * r,
      z: cz + Math.sin(theta) * r,
      onBackFlap: false,
    });
  }

  // 2. Back rounded corner arc from (y = yOuterOffset, z = zBackOuter - r) to (y = yOuterOffset - r, z = zBackOuter)
  for (let i = 0; i <= arcSegs; i++) {
    const theta = (i / arcSegs) * (Math.PI * 0.5);
    const cy = yOuterOffset - r;
    const cz = zBackOuter - r;
    outerPts.push({
      y: cy + Math.cos(theta) * r,
      z: cz + Math.sin(theta) * r,
      onBackFlap: i >= arcSegs - 1,
    });
  }

  // 3. Back flap across wood bar inward to cut edge
  outerPts.push({
    y: yOuterOffset - flapW + 0.0005,
    z: zBackOuter,
    onBackFlap: true,
  });
  outerPts.push({
    y: yOuterOffset - flapW,
    z: zWoodBack + (zBackOuter - zWoodBack) * 0.45,
    onBackFlap: true,
  });
  outerPts.push({
    y: yOuterOffset - flapW - 0.0002,
    z: zWoodBack,
    onBackFlap: true,
  });

  // Compute cumulative arc length so u = 1.0 lands cleanly on the cut fabric inner edge
  const cumLen: number[] = [0];
  for (let i = 1; i < outerPts.length; i++) {
    const dy = outerPts[i].y - outerPts[i - 1].y;
    const dz = outerPts[i].z - outerPts[i - 1].z;
    cumLen.push(cumLen[i - 1] + Math.hypot(dy, dz));
  }
  const totalOuterLen = cumLen[cumLen.length - 1] || 1;

  // Close underside loop against wood bar so flap has solid fabric thickness
  const fullLoop: Array<{ y: number; z: number; u: number; onBackFlap: boolean }> = outerPts.map(
    (p, idx) => ({
      y: p.y,
      z: p.z,
      u: cumLen[idx] / totalOuterLen,
      onBackFlap: p.onBackFlap,
    })
  );

  fullLoop.push({
    y: yOuterOffset - 0.0008,
    z: zWoodBack,
    u: 0.55,
    onBackFlap: false,
  });
  fullLoop.push({
    y: yOuterOffset - 0.0008,
    z: zFrontOuter + 0.0007,
    u: 0.1,
    onBackFlap: false,
  });
  fullLoop.push({
    y: yOuterOffset - r,
    z: zFrontOuter + 0.0007,
    u: 0.0,
    onBackFlap: false,
  });

  const halfSpan = spanLen * 0.5;
  const xEndForPoint = (p: { y: number; onBackFlap: boolean }) => {
    if (!taperBackFlapEnds || !p.onBackFlap) {
      return halfSpan;
    }
    const inward = Math.max(0, yOuterOffset - p.y);
    return Math.max(0.01, halfSpan - inward * 0.78);
  };

  const positions: number[] = [];
  const uvs: number[] = [];
  const vRepeat = 3.2;

  const m = fullLoop.length;
  for (let i = 0; i < m; i++) {
    const pA = fullLoop[i];
    const pB = fullLoop[(i + 1) % m];

    const xRA = xEndForPoint(pA);
    const xRB = xEndForPoint(pB);

    const AL: [number, number, number] = [-xRA, pA.y, pA.z];
    const AR: [number, number, number] = [xRA, pA.y, pA.z];
    const BR: [number, number, number] = [xRB, pB.y, pB.z];
    const BL: [number, number, number] = [-xRB, pB.y, pB.z];

    // Note: profile progresses clockwise in (y, z) from front (-z) -> outer (+y) -> back (+z) -> inward (-y),
    // so T_x x T_p points INWARD unless reversed; swapping order (AL, BL, BR, AR) makes normals face OUTWARD!
    pushQuad(
      positions,
      uvs,
      AL,
      BL,
      BR,
      AR,
      [pA.u, AL[0] * vRepeat + 0.5],
      [pB.u, BL[0] * vRepeat + 0.5],
      [pB.u, BR[0] * vRepeat + 0.5],
      [pA.u, AR[0] * vRepeat + 0.5]
    );
  }

  // End caps at +X and -X
  const cR0: [number, number, number] = [
    xEndForPoint(fullLoop[0]),
    fullLoop[0].y,
    fullLoop[0].z,
  ];
  const cL0: [number, number, number] = [
    -xEndForPoint(fullLoop[0]),
    fullLoop[0].y,
    fullLoop[0].z,
  ];

  for (let i = 1; i < m - 1; i++) {
    const p1 = fullLoop[i];
    const p2 = fullLoop[i + 1];

    const r1: [number, number, number] = [xEndForPoint(p1), p1.y, p1.z];
    const r2: [number, number, number] = [xEndForPoint(p2), p2.y, p2.z];
    pushTriangle(positions, uvs, cR0, r1, r2, [0.3, 0.3], [0.4, 0.3], [0.4, 0.4]);

    const l1: [number, number, number] = [-xEndForPoint(p1), p1.y, p1.z];
    const l2: [number, number, number] = [-xEndForPoint(p2), p2.y, p2.z];
    pushTriangle(positions, uvs, cL0, l2, l1, [0.3, 0.3], [0.4, 0.4], [0.4, 0.3]);
  }

  const geom = new THREE.BufferGeometry();
  geom.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geom.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geom.computeVertexNormals();
  return geom;
}

/**
 * 3D flat-crown metal staple arch along local X, legs plunging into -Z.
 */
function createStapleGeometry(): THREE.BufferGeometry {
  const crownLen = 0.0108;
  const wireW = 0.00115;
  const wireT = 0.00042;
  const r = 0.0007;

  const shape = new THREE.Shape();
  const halfL = crownLen * 0.5;
  const legDepth = 0.0011;

  // Outer arch contour in (x, z_local -> y_2d)
  shape.moveTo(-halfL, -legDepth);
  shape.lineTo(-halfL, -r);
  shape.quadraticCurveTo(-halfL, wireT, -halfL + r, wireT);
  shape.lineTo(halfL - r, wireT);
  shape.quadraticCurveTo(halfL, wireT, halfL, -r);
  shape.lineTo(halfL, -legDepth);
  shape.lineTo(halfL - wireT, -legDepth);
  shape.lineTo(halfL - wireT, -r * 0.6);
  shape.quadraticCurveTo(halfL - wireT, 0, halfL - r, 0);
  shape.lineTo(-halfL + r, 0);
  shape.quadraticCurveTo(-halfL + wireT, 0, -halfL + wireT, -r * 0.6);
  shape.lineTo(-halfL + wireT, -legDepth);
  shape.closePath();

  const geom = new THREE.ExtrudeGeometry(shape, {
    depth: wireW,
    bevelEnabled: true,
    bevelSegments: 2,
    steps: 1,
    bevelSize: 0.0001,
    bevelThickness: 0.0001,
  });

  // Rotate so 2D (x, y_2d) becomes (x, z) and extrude depth is centered on y
  geom.translate(0, 0, -wireW * 0.5);
  geom.rotateX(Math.PI * 0.5);
  geom.computeVertexNormals();
  return geom;
}

/**
 * Diagonal 45-degree corner pleat fold tucked at the 4 back corners of a hand-stretched canvas.
 */
function createCornerPleatGeometry(flapW: number, thickness: number): THREE.BufferGeometry {
  const shape = new THREE.Shape();
  shape.moveTo(0, 0);
  shape.lineTo(-flapW * 0.96, 0);
  shape.lineTo(-flapW * 0.96, -0.005);
  shape.lineTo(-0.005, -flapW * 0.96);
  shape.lineTo(0, -flapW * 0.96);
  shape.closePath();

  const geom = new THREE.ExtrudeGeometry(shape, {
    depth: thickness,
    bevelEnabled: true,
    bevelSegments: 2,
    bevelSize: 0.00025,
    bevelThickness: 0.0002,
  });

  // Normalize UVs so the gesso canvas texture maps cleanly without stretching
  const pos = geom.attributes.position;
  const uv = geom.attributes.uv;
  for (let i = 0; i < pos.count; i++) {
    const px = pos.getX(i);
    const py = pos.getY(i);
    const distFromDiag = Math.min(0.95, (Math.abs(px) + Math.abs(py)) / (flapW * 1.45));
    uv.setXY(i, distFromDiag, (px - py) * 3.2);
  }
  uv.needsUpdate = true;
  geom.computeVertexNormals();
  return geom;
}

interface StapleInstance {
  pos: [number, number, number];
  rotZ: number;
}

export function Modelbae3b233() {
  // Exact 472:611 portrait aspect ratio matching the reference stretched artist canvas
  const W = 0.472;
  const H = 0.611;
  const D = 0.03;
  const barW = 0.045;
  const flapW = 0.034;

  const innerW = W - 2 * barW; // 0.382
  const innerH = H - 2 * barW; // 0.521

  const rawPlaneW = innerW + 0.016;
  const rawPlaneH = innerH + 0.016;
  const uMargin = 0.008 / rawPlaneW;
  const vMargin = 0.008 / rawPlaneH;

  const zWoodFront = -D * 0.5 + 0.0002; // -0.0148
  const zWoodBack = D * 0.5; // +0.0150

  const zFrontSheet = -D * 0.5 - 0.00075; // -0.01575
  const zHorizFlapTop = zWoodBack + 0.00075; // +0.01575
  const zVertFlapTop = zWoodBack + 0.00135; // +0.01635

  const assets = useMemo(() => {
    const rawTex = createRawCanvasTextures(uMargin, vMargin);
    const primedTex = createPrimedAndFlapTextures();
    const woodTex = createPineWoodTextures();

    const horizWoodGeom = createMiteredWoodBarGeometry(innerW, barW, zWoodFront, zWoodBack);
    const vertWoodGeom = createMiteredWoodBarGeometry(innerH, barW, zWoodFront, zWoodBack);

    const horizWrapGeom = createCanvasWrapStripGeometry({
      spanLen: W - 0.0008,
      flapW,
      zFrontOuter: zFrontSheet + 0.00015,
      zWoodBack,
      zBackOuter: zHorizFlapTop,
      yOuterOffset: 0,
      taperBackFlapEnds: true,
    });

    const vertWrapGeom = createCanvasWrapStripGeometry({
      spanLen: H,
      flapW,
      zFrontOuter: zFrontSheet,
      zWoodBack,
      zBackOuter: zVertFlapTop,
      yOuterOffset: 0.00018,
      taperBackFlapEnds: false,
    });

    const cornerPleatGeom = createCornerPleatGeometry(flapW, 0.00042);
    const stapleGeom = createStapleGeometry();

    // Subtle lower-corner tucked fold layer along the bottom 11 cm of left & right flaps
    const bottomTuckShape = new THREE.Shape();
    const tuckLen = 0.105;
    const tuckW = 0.0038;
    bottomTuckShape.moveTo(0, 0);
    bottomTuckShape.lineTo(tuckW, 0.002);
    bottomTuckShape.lineTo(tuckW * 0.85, tuckLen);
    bottomTuckShape.lineTo(0, tuckLen + 0.003);
    bottomTuckShape.closePath();
    const bottomTuckGeom = new THREE.ExtrudeGeometry(bottomTuckShape, {
      depth: 0.00045,
      bevelEnabled: true,
      bevelSegments: 1,
      bevelSize: 0.00015,
      bevelThickness: 0.00015,
    });
    const btPos = bottomTuckGeom.attributes.position;
    const btUv = bottomTuckGeom.attributes.uv;
    for (let i = 0; i < btPos.count; i++) {
      btUv.setXY(i, 0.78 + (btPos.getX(i) / tuckW) * 0.21, btPos.getY(i) * 3.0);
    }
    btUv.needsUpdate = true;
    bottomTuckGeom.computeVertexNormals();

    return {
      rawTex,
      primedTex,
      woodTex,
      horizWoodGeom,
      vertWoodGeom,
      horizWrapGeom,
      vertWrapGeom,
      cornerPleatGeom,
      stapleGeom,
      bottomTuckGeom,
    };
  }, [
    W,
    H,
    barW,
    flapW,
    innerW,
    innerH,
    uMargin,
    vMargin,
    zWoodFront,
    zWoodBack,
    zFrontSheet,
    zHorizFlapTop,
    zVertFlapTop,
  ]);

  useEffect(() => {
    return () => {
      assets.rawTex.map.dispose();
      assets.rawTex.bumpMap.dispose();
      assets.primedTex.frontMap.dispose();
      assets.primedTex.flapMap.dispose();
      assets.primedTex.primedBump.dispose();
      assets.primedTex.flapBump.dispose();
      assets.woodTex.map.dispose();
      assets.woodTex.bumpMap.dispose();
      assets.horizWoodGeom.dispose();
      assets.vertWoodGeom.dispose();
      assets.horizWrapGeom.dispose();
      assets.vertWrapGeom.dispose();
      assets.cornerPleatGeom.dispose();
      assets.stapleGeom.dispose();
      assets.bottomTuckGeom.dispose();
    };
  }, [assets]);

  const staples = useMemo<StapleInstance[]>(() => {
    const list: StapleInstance[] = [];

    // Left & Right vertical rows (9 staples per side with subtle hand-stapled variation)
    const sideCount = 9;
    const ySpan = H * 0.5 - 0.036;
    const xOffset = W * 0.5 - 0.0165;

    for (let i = 0; i < sideCount; i++) {
      const t = i / (sideCount - 1);
      const baseY = -ySpan + t * (2 * ySpan);

      const jxL = (hash1(i * 19 + 3) - 0.5) * 0.0012;
      const jyL = (hash1(i * 31 + 5) - 0.5) * 0.0022;
      const rotL = Math.PI * 0.5 + (hash1(i * 47 + 9) - 0.5) * 0.055;
      list.push({
        pos: [-xOffset + jxL, baseY + jyL, zVertFlapTop],
        rotZ: rotL,
      });

      const jxR = (hash1(i * 23 + 71) - 0.5) * 0.0012;
      const jyR = (hash1(i * 37 + 83) - 0.5) * 0.0022;
      const rotR = Math.PI * 0.5 + (hash1(i * 53 + 97) - 0.5) * 0.055;
      list.push({
        pos: [xOffset + jxR, baseY + jyR, zVertFlapTop],
        rotZ: rotR,
      });
    }

    // Top & Bottom horizontal rows (5 staples along center + 2 outer corner-tacking staples)
    const horizCount = 5;
    const xSpan = W * 0.5 - 0.082;
    const yOffset = H * 0.5 - 0.0165;

    for (let i = 0; i < horizCount; i++) {
      const t = i / (horizCount - 1);
      const baseX = -xSpan + t * (2 * xSpan);

      const jxT = (hash1(i * 61 + 101) - 0.5) * 0.0022;
      const jyT = (hash1(i * 67 + 113) - 0.5) * 0.0012;
      const rotT = (hash1(i * 73 + 127) - 0.5) * 0.06;
      list.push({
        pos: [baseX + jxT, yOffset + jyT, zHorizFlapTop],
        rotZ: rotT,
      });

      const jxB = (hash1(i * 79 + 151) - 0.5) * 0.0022;
      const jyB = (hash1(i * 83 + 163) - 0.5) * 0.0012;
      const rotB = (hash1(i * 89 + 179) - 0.5) * 0.06;
      list.push({
        pos: [baseX + jxB, -yOffset + jyB, zHorizFlapTop],
        rotZ: rotB,
      });
    }

    // Corner-securing staples at the bottom left and bottom right overlaps
    list.push({
      pos: [-(W * 0.5 - 0.031), -(H * 0.5 - 0.015), zVertFlapTop],
      rotZ: 0.04,
    });
    list.push({
      pos: [W * 0.5 - 0.031, -(H * 0.5 - 0.015), zVertFlapTop],
      rotZ: -0.04,
    });

    return list;
  }, [W, H, zVertFlapTop, zHorizFlapTop]);

  const frontPlateW = W - 0.0036;
  const frontPlateH = H - 0.0036;

  return (
    <group name="StretchedArtistCanvasBack">
      {/* Recessed natural beige raw canvas back surface (facing +Z) */}
      <mesh position={[0, 0, zWoodFront - 0.0003]} name="RawBeigeCanvasPanel">
        <boxGeometry args={[rawPlaneW, rawPlaneH, 0.0006]} />
        <meshStandardMaterial
          name="RawBeigeCanvasBack"
          map={assets.rawTex.map}
          bumpMap={assets.rawTex.bumpMap}
          bumpScale={0.0018}
          roughness={0.93}
          metalness={0.0}
        />
      </mesh>

      {/* Gallery gesso-primed front canvas surface (facing -Z when model rotates) */}
      <mesh
        position={[0, 0, zFrontSheet]}
        rotation={[0, Math.PI, 0]}
        name="PrimedFrontCanvasFace"
      >
        <planeGeometry args={[frontPlateW, frontPlateH]} />
        <meshStandardMaterial
          name="PrimedCanvasFront"
          map={assets.primedTex.frontMap}
          bumpMap={assets.primedTex.primedBump}
          bumpScale={0.0013}
          roughness={0.86}
          metalness={0.0}
        />
      </mesh>

      {/* Four 45-degree mitered natural pine wooden stretcher bars */}
      <group name="WoodenStretcherFrame">
        {/* Top wooden stretcher bar */}
        <mesh
          geometry={assets.horizWoodGeom}
          position={[0, innerH * 0.5, 0]}
          name="TopStretcherBar"
        >
          <meshStandardMaterial
            name="WoodenStretcherBars"
            map={assets.woodTex.map}
            bumpMap={assets.woodTex.bumpMap}
            bumpScale={0.0011}
            roughness={0.74}
            metalness={0.0}
          />
        </mesh>

        {/* Bottom wooden stretcher bar */}
        <mesh
          geometry={assets.horizWoodGeom}
          position={[0, -innerH * 0.5, 0]}
          rotation={[0, 0, Math.PI]}
          name="BottomStretcherBar"
        >
          <meshStandardMaterial
            name="WoodenStretcherBars"
            map={assets.woodTex.map}
            bumpMap={assets.woodTex.bumpMap}
            bumpScale={0.0011}
            roughness={0.74}
            metalness={0.0}
          />
        </mesh>

        {/* Right wooden stretcher bar */}
        <mesh
          geometry={assets.vertWoodGeom}
          position={[innerW * 0.5, 0, 0]}
          rotation={[0, 0, -Math.PI * 0.5]}
          name="RightStretcherBar"
        >
          <meshStandardMaterial
            name="WoodenStretcherBars"
            map={assets.woodTex.map}
            bumpMap={assets.woodTex.bumpMap}
            bumpScale={0.0011}
            roughness={0.74}
            metalness={0.0}
          />
        </mesh>

        {/* Left wooden stretcher bar */}
        <mesh
          geometry={assets.vertWoodGeom}
          position={[-innerW * 0.5, 0, 0]}
          rotation={[0, 0, Math.PI * 0.5]}
          name="LeftStretcherBar"
        >
          <meshStandardMaterial
            name="WoodenStretcherBars"
            map={assets.woodTex.map}
            bumpMap={assets.woodTex.bumpMap}
            bumpScale={0.0011}
            roughness={0.74}
            metalness={0.0}
          />
        </mesh>
      </group>

      {/* Wrapped outer canvas edges, folded back flaps, and corner folds */}
      <group name="WrappedCanvasFlapsGroup">
        {/* Top wrapped canvas edge & back flap */}
        <mesh
          geometry={assets.horizWrapGeom}
          position={[0, H * 0.5, 0]}
          name="TopCanvasWrapFlap"
        >
          <meshStandardMaterial
            name="FoldedCanvasFlaps"
            map={assets.primedTex.flapMap}
            bumpMap={assets.primedTex.flapBump}
            bumpScale={0.0015}
            roughness={0.87}
            metalness={0.0}
          />
        </mesh>

        {/* Bottom wrapped canvas edge & back flap */}
        <mesh
          geometry={assets.horizWrapGeom}
          position={[0, -H * 0.5, 0]}
          rotation={[0, 0, Math.PI]}
          name="BottomCanvasWrapFlap"
        >
          <meshStandardMaterial
            name="FoldedCanvasFlaps"
            map={assets.primedTex.flapMap}
            bumpMap={assets.primedTex.flapBump}
            bumpScale={0.0015}
            roughness={0.87}
            metalness={0.0}
          />
        </mesh>

        {/* Right wrapped canvas edge & overlapping vertical back flap */}
        <mesh
          geometry={assets.vertWrapGeom}
          position={[W * 0.5, 0, 0]}
          rotation={[0, 0, -Math.PI * 0.5]}
          name="RightCanvasWrapFlap"
        >
          <meshStandardMaterial
            name="FoldedCanvasFlaps"
            map={assets.primedTex.flapMap}
            bumpMap={assets.primedTex.flapBump}
            bumpScale={0.0015}
            roughness={0.87}
            metalness={0.0}
          />
        </mesh>

        {/* Left wrapped canvas edge & overlapping vertical back flap */}
        <mesh
          geometry={assets.vertWrapGeom}
          position={[-W * 0.5, 0, 0]}
          rotation={[0, 0, Math.PI * 0.5]}
          name="LeftCanvasWrapFlap"
        >
          <meshStandardMaterial
            name="FoldedCanvasFlaps"
            map={assets.primedTex.flapMap}
            bumpMap={assets.primedTex.flapBump}
            bumpScale={0.0015}
            roughness={0.87}
            metalness={0.0}
          />
        </mesh>

        {/* Tucked 45-degree corner pleat folds at all 4 back corners */}
        <mesh
          geometry={assets.cornerPleatGeom}
          position={[W * 0.5 - 0.0005, H * 0.5 - 0.0005, zHorizFlapTop + 0.00005]}
          name="TopRightCornerFold"
        >
          <meshStandardMaterial
            name="FoldedCanvasFlaps"
            map={assets.primedTex.flapMap}
            bumpMap={assets.primedTex.flapBump}
            bumpScale={0.0015}
            roughness={0.87}
            metalness={0.0}
          />
        </mesh>
        <mesh
          geometry={assets.cornerPleatGeom}
          position={[-W * 0.5 + 0.0005, H * 0.5 - 0.0005, zHorizFlapTop + 0.00005]}
          rotation={[0, 0, Math.PI * 0.5]}
          name="TopLeftCornerFold"
        >
          <meshStandardMaterial
            name="FoldedCanvasFlaps"
            map={assets.primedTex.flapMap}
            bumpMap={assets.primedTex.flapBump}
            bumpScale={0.0015}
            roughness={0.87}
            metalness={0.0}
          />
        </mesh>
        <mesh
          geometry={assets.cornerPleatGeom}
          position={[-W * 0.5 + 0.0005, -H * 0.5 + 0.0005, zHorizFlapTop + 0.00005]}
          rotation={[0, 0, Math.PI]}
          name="BottomLeftCornerFold"
        >
          <meshStandardMaterial
            name="FoldedCanvasFlaps"
            map={assets.primedTex.flapMap}
            bumpMap={assets.primedTex.flapBump}
            bumpScale={0.0015}
            roughness={0.87}
            metalness={0.0}
          />
        </mesh>
        <mesh
          geometry={assets.cornerPleatGeom}
          position={[W * 0.5 - 0.0005, -H * 0.5 + 0.0005, zHorizFlapTop + 0.00005]}
          rotation={[0, 0, -Math.PI * 0.5]}
          name="BottomRightCornerFold"
        >
          <meshStandardMaterial
            name="FoldedCanvasFlaps"
            map={assets.primedTex.flapMap}
            bumpMap={assets.primedTex.flapBump}
            bumpScale={0.0015}
            roughness={0.87}
            metalness={0.0}
          />
        </mesh>

        {/* Tucked lower-corner reinforcing fold strips along bottom-left and bottom-right */}
        <mesh
          geometry={assets.bottomTuckGeom}
          position={[-W * 0.5 + flapW - 0.0006, -H * 0.5 + 0.002, zWoodBack + 0.0001]}
          name="BottomLeftTuckStrip"
        >
          <meshStandardMaterial
            name="FoldedCanvasFlaps"
            map={assets.primedTex.flapMap}
            bumpMap={assets.primedTex.flapBump}
            bumpScale={0.0015}
            roughness={0.88}
            metalness={0.0}
          />
        </mesh>
        <mesh
          geometry={assets.bottomTuckGeom}
          position={[W * 0.5 - flapW + 0.0006, -H * 0.5 + 0.002, zWoodBack + 0.00055]}
          scale={[-1, 1, -1]}
          name="BottomRightTuckStrip"
        >
          <meshStandardMaterial
            name="FoldedCanvasFlaps"
            map={assets.primedTex.flapMap}
            bumpMap={assets.primedTex.flapBump}
            bumpScale={0.0015}
            roughness={0.88}
            metalness={0.0}
          />
        </mesh>
      </group>

      {/* Galvanized steel staples & subtle pressed fabric indents */}
      <group name="CanvasStaplesGroup">
        {staples.map((s, idx) => (
          <group key={idx} position={s.pos} rotation={[0, 0, s.rotZ]}>
            <mesh position={[0, 0, 0.00004]} name={`StapleIndent_${idx}`}>
              <planeGeometry args={[0.0118, 0.0021]} />
              <meshStandardMaterial
                name="CanvasStapleIndents"
                color="#c7c2b8"
                roughness={0.96}
                metalness={0.0}
              />
            </mesh>
            <mesh geometry={assets.stapleGeom} name={`SteelStaple_${idx}`}>
              <meshStandardMaterial
                name="GalvanizedSteelStaples"
                color="#cfd4d8"
                roughness={0.3}
                metalness={0.88}
              />
            </mesh>
          </group>
        ))}
      </group>
    </group>
  );
}
