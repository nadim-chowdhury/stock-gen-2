/**
 * Seeded Random Number Generator and Utilities
 * Uses Mulberry32 for fast, reproducible randomness
 */

export class SeededRandom {
  private seed: number;

  constructor(seed?: number) {
    this.seed = seed ?? Date.now() ^ (Math.random() * 0xffffffff);
  }

  // Mulberry32 PRNG - fast and high quality
  next(): number {
    let t = (this.seed += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }

  // Random float between min and max
  float(min = 0, max = 1): number {
    return min + this.next() * (max - min);
  }

  // Random integer between min and max (inclusive)
  int(min: number, max: number): number {
    return Math.floor(this.float(min, max + 1));
  }

  // Random boolean with optional probability
  bool(probability = 0.5): boolean {
    return this.next() < probability;
  }

  // Pick random element from array
  pick<T>(array: T[]): T {
    return array[Math.floor(this.next() * array.length)];
  }

  // Shuffle array in place
  shuffle<T>(array: T[]): T[] {
    for (let i = array.length - 1; i > 0; i--) {
      const j = Math.floor(this.next() * (i + 1));
      [array[i], array[j]] = [array[j], array[i]];
    }
    return array;
  }

  // Gaussian/normal distribution
  gaussian(mean = 0, stdDev = 1): number {
    const u1 = this.next();
    const u2 = this.next();
    const z = Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2);
    return mean + z * stdDev;
  }

  // Weighted random selection
  weighted<T>(items: T[], weights: number[]): T {
    const total = weights.reduce((a, b) => a + b, 0);
    let random = this.next() * total;
    for (let i = 0; i < items.length; i++) {
      random -= weights[i];
      if (random <= 0) return items[i];
    }
    return items[items.length - 1];
  }

  // Generate unique seed for child generators
  childSeed(): number {
    return Math.floor(this.next() * 0xffffffff);
  }
}

// Create a unique seed combining multiple entropy sources
export function createUniqueSeed(): number {
  const time = Date.now();
  const random = Math.random() * 0xffffffff;
  const performance = typeof window !== 'undefined' ? window.performance.now() : 0;
  return (time ^ random ^ (performance * 1000)) >>> 0;
}

// Generate random point in circle
export function randomPointInCircle(rng: SeededRandom, cx: number, cy: number, radius: number): [number, number] {
  const angle = rng.float(0, Math.PI * 2);
  const r = Math.sqrt(rng.next()) * radius;
  return [cx + r * Math.cos(angle), cy + r * Math.sin(angle)];
}

// Generate random point on circle edge
export function randomPointOnCircle(rng: SeededRandom, cx: number, cy: number, radius: number): [number, number] {
  const angle = rng.float(0, Math.PI * 2);
  return [cx + radius * Math.cos(angle), cy + radius * Math.sin(angle)];
}

// Generate smooth bezier curve points
export function randomBezierCurve(
  rng: SeededRandom,
  startX: number,
  startY: number,
  endX: number,
  endY: number,
  variance: number
): { cp1x: number; cp1y: number; cp2x: number; cp2y: number } {
  const midX = (startX + endX) / 2;
  const midY = (startY + endY) / 2;
  
  return {
    cp1x: midX + rng.gaussian(0, variance),
    cp1y: midY + rng.gaussian(0, variance),
    cp2x: midX + rng.gaussian(0, variance),
    cp2y: midY + rng.gaussian(0, variance),
  };
}

// Generate random polygon points
export function randomPolygon(
  rng: SeededRandom,
  cx: number,
  cy: number,
  radius: number,
  sides: number,
  irregularity: number = 0
): [number, number][] {
  const points: [number, number][] = [];
  const angleStep = (Math.PI * 2) / sides;
  
  for (let i = 0; i < sides; i++) {
    const angle = angleStep * i + rng.gaussian(0, irregularity);
    const r = radius * (1 + rng.gaussian(0, irregularity * 0.5));
    points.push([cx + r * Math.cos(angle), cy + r * Math.sin(angle)]);
  }
  
  return points;
}
