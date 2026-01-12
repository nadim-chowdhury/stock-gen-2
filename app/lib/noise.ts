/**
 * Procedural Noise Generation Library
 * Implements Perlin, Simplex, Worley, and fractal noise
 */

// Permutation table for noise functions
const PERM = new Uint8Array(512);
const GRAD3 = [
  [1, 1, 0],
  [-1, 1, 0],
  [1, -1, 0],
  [-1, -1, 0],
  [1, 0, 1],
  [-1, 0, 1],
  [1, 0, -1],
  [-1, 0, -1],
  [0, 1, 1],
  [0, -1, 1],
  [0, 1, -1],
  [0, -1, -1],
];

// Initialize permutation table with seed
export function initNoise(seed: number): void {
  const p = new Uint8Array(256);
  for (let i = 0; i < 256; i++) p[i] = i;

  // Fisher-Yates shuffle with seed
  let s = seed;
  for (let i = 255; i > 0; i--) {
    s = (s * 1103515245 + 12345) & 0x7fffffff;
    const j = s % (i + 1);
    [p[i], p[j]] = [p[j], p[i]];
  }

  for (let i = 0; i < 512; i++) {
    PERM[i] = p[i & 255];
  }
}

// Fade function for smooth interpolation
function fade(t: number): number {
  return t * t * t * (t * (t * 6 - 15) + 10);
}

// Linear interpolation
function lerp(a: number, b: number, t: number): number {
  return a + t * (b - a);
}

// Dot product for gradient
function dot3(g: number[], x: number, y: number, z: number): number {
  return g[0] * x + g[1] * y + g[2] * z;
}

/**
 * 2D Perlin Noise
 * Returns value between -1 and 1
 */
export function perlin2D(x: number, y: number): number {
  const X = Math.floor(x) & 255;
  const Y = Math.floor(y) & 255;

  x -= Math.floor(x);
  y -= Math.floor(y);

  const u = fade(x);
  const v = fade(y);

  const A = PERM[X] + Y;
  const B = PERM[X + 1] + Y;

  const g00 = GRAD3[PERM[A] % 12];
  const g10 = GRAD3[PERM[B] % 12];
  const g01 = GRAD3[PERM[A + 1] % 12];
  const g11 = GRAD3[PERM[B + 1] % 12];

  const n00 = g00[0] * x + g00[1] * y;
  const n10 = g10[0] * (x - 1) + g10[1] * y;
  const n01 = g01[0] * x + g01[1] * (y - 1);
  const n11 = g11[0] * (x - 1) + g11[1] * (y - 1);

  return lerp(lerp(n00, n10, u), lerp(n01, n11, u), v);
}

/**
 * 3D Perlin Noise
 */
export function perlin3D(x: number, y: number, z: number): number {
  const X = Math.floor(x) & 255;
  const Y = Math.floor(y) & 255;
  const Z = Math.floor(z) & 255;

  x -= Math.floor(x);
  y -= Math.floor(y);
  z -= Math.floor(z);

  const u = fade(x);
  const v = fade(y);
  const w = fade(z);

  const A = PERM[X] + Y,
    AA = PERM[A] + Z,
    AB = PERM[A + 1] + Z;
  const B = PERM[X + 1] + Y,
    BA = PERM[B] + Z,
    BB = PERM[B + 1] + Z;

  return lerp(
    lerp(
      lerp(
        dot3(GRAD3[PERM[AA] % 12], x, y, z),
        dot3(GRAD3[PERM[BA] % 12], x - 1, y, z),
        u
      ),
      lerp(
        dot3(GRAD3[PERM[AB] % 12], x, y - 1, z),
        dot3(GRAD3[PERM[BB] % 12], x - 1, y - 1, z),
        u
      ),
      v
    ),
    lerp(
      lerp(
        dot3(GRAD3[PERM[AA + 1] % 12], x, y, z - 1),
        dot3(GRAD3[PERM[BA + 1] % 12], x - 1, y, z - 1),
        u
      ),
      lerp(
        dot3(GRAD3[PERM[AB + 1] % 12], x, y - 1, z - 1),
        dot3(GRAD3[PERM[BB + 1] % 12], x - 1, y - 1, z - 1),
        u
      ),
      v
    ),
    w
  );
}

/**
 * Simplex Noise 2D - Faster than Perlin
 */
const F2 = 0.5 * (Math.sqrt(3) - 1);
const G2 = (3 - Math.sqrt(3)) / 6;

export function simplex2D(x: number, y: number): number {
  const s = (x + y) * F2;
  const i = Math.floor(x + s);
  const j = Math.floor(y + s);

  const t = (i + j) * G2;
  const X0 = i - t;
  const Y0 = j - t;
  const x0 = x - X0;
  const y0 = y - Y0;

  const i1 = x0 > y0 ? 1 : 0;
  const j1 = x0 > y0 ? 0 : 1;

  const x1 = x0 - i1 + G2;
  const y1 = y0 - j1 + G2;
  const x2 = x0 - 1 + 2 * G2;
  const y2 = y0 - 1 + 2 * G2;

  const ii = i & 255;
  const jj = j & 255;

  let n0 = 0,
    n1 = 0,
    n2 = 0;

  let t0 = 0.5 - x0 * x0 - y0 * y0;
  if (t0 >= 0) {
    const gi0 = PERM[ii + PERM[jj]] % 12;
    t0 *= t0;
    n0 = t0 * t0 * (GRAD3[gi0][0] * x0 + GRAD3[gi0][1] * y0);
  }

  let t1 = 0.5 - x1 * x1 - y1 * y1;
  if (t1 >= 0) {
    const gi1 = PERM[ii + i1 + PERM[jj + j1]] % 12;
    t1 *= t1;
    n1 = t1 * t1 * (GRAD3[gi1][0] * x1 + GRAD3[gi1][1] * y1);
  }

  let t2 = 0.5 - x2 * x2 - y2 * y2;
  if (t2 >= 0) {
    const gi2 = PERM[ii + 1 + PERM[jj + 1]] % 12;
    t2 *= t2;
    n2 = t2 * t2 * (GRAD3[gi2][0] * x2 + GRAD3[gi2][1] * y2);
  }

  return 70 * (n0 + n1 + n2);
}

/**
 * Fractal Brownian Motion (fBm)
 * Layered noise for natural-looking textures
 */
export function fbm(
  x: number,
  y: number,
  octaves: number = 6,
  lacunarity: number = 2,
  persistence: number = 0.5,
  noiseFunc: (x: number, y: number) => number = perlin2D
): number {
  let value = 0;
  let amplitude = 1;
  let frequency = 1;
  let maxValue = 0;

  for (let i = 0; i < octaves; i++) {
    value += amplitude * noiseFunc(x * frequency, y * frequency);
    maxValue += amplitude;
    amplitude *= persistence;
    frequency *= lacunarity;
  }

  return value / maxValue;
}

/**
 * Domain Warping
 * Distort coordinates for organic effects
 */
export function domainWarp(
  x: number,
  y: number,
  strength: number = 4,
  noiseFunc: (x: number, y: number) => number = fbm
): [number, number] {
  const warpX = noiseFunc(x, y);
  const warpY = noiseFunc(x + 5.2, y + 1.3);
  return [x + warpX * strength, y + warpY * strength];
}

/**
 * Worley/Voronoi Noise
 * Creates cellular patterns
 */
export function worley(x: number, y: number, density: number = 1): number {
  const cellX = Math.floor(x * density);
  const cellY = Math.floor(y * density);

  let minDist = Infinity;

  for (let i = -1; i <= 1; i++) {
    for (let j = -1; j <= 1; j++) {
      const cx = cellX + i;
      const cy = cellY + j;

      // Deterministic random point in cell
      const hash = PERM[(cx & 255) + PERM[cy & 255]];
      const px = cx + hash / 255;
      const py = cy + PERM[hash] / 255;

      const dx = x * density - px;
      const dy = y * density - py;
      const dist = Math.sqrt(dx * dx + dy * dy);

      minDist = Math.min(minDist, dist);
    }
  }

  return minDist;
}

/**
 * Turbulence - Absolute value noise
 */
export function turbulence(
  x: number,
  y: number,
  octaves: number = 6,
  noiseFunc: (x: number, y: number) => number = perlin2D
): number {
  let value = 0;
  let amplitude = 1;
  let frequency = 1;
  let maxValue = 0;

  for (let i = 0; i < octaves; i++) {
    value += amplitude * Math.abs(noiseFunc(x * frequency, y * frequency));
    maxValue += amplitude;
    amplitude *= 0.5;
    frequency *= 2;
  }

  return value / maxValue;
}

/**
 * Ridge Noise - Inverted turbulence for mountain-like shapes
 */
export function ridgeNoise(x: number, y: number, octaves: number = 6): number {
  let value = 0;
  let amplitude = 1;
  let frequency = 1;
  let prev = 1;

  for (let i = 0; i < octaves; i++) {
    let n = 1 - Math.abs(perlin2D(x * frequency, y * frequency));
    n = n * n * prev;
    prev = n;
    value += n * amplitude;
    amplitude *= 0.5;
    frequency *= 2;
  }

  return value;
}
