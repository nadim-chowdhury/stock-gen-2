/**
 * Advanced Color Palette System
 * Professional color palettes optimized for stock photography
 */

import { SeededRandom } from "./random";

export interface RGB {
  r: number;
  g: number;
  b: number;
}

export interface HSL {
  h: number;
  s: number;
  l: number;
}

export interface ColorPalette {
  name: string;
  category: string;
  colors: string[];
  tags: string[];
}

// === Color Conversion Utilities ===

export function hexToRgb(hex: string): RGB {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  return result
    ? {
        r: parseInt(result[1], 16),
        g: parseInt(result[2], 16),
        b: parseInt(result[3], 16),
      }
    : { r: 0, g: 0, b: 0 };
}

export function rgbToHex(r: number, g: number, b: number): string {
  return (
    "#" +
    [r, g, b].map((x) => Math.round(x).toString(16).padStart(2, "0")).join("")
  );
}

export function hslToRgb(h: number, s: number, l: number): RGB {
  s /= 100;
  l /= 100;
  const a = s * Math.min(l, 1 - l);
  const f = (n: number) => {
    const k = (n + h / 30) % 12;
    return l - a * Math.max(Math.min(k - 3, 9 - k, 1), -1);
  };
  return {
    r: Math.round(f(0) * 255),
    g: Math.round(f(8) * 255),
    b: Math.round(f(4) * 255),
  };
}

export function rgbToHsl(r: number, g: number, b: number): HSL {
  r /= 255;
  g /= 255;
  b /= 255;
  const max = Math.max(r, g, b),
    min = Math.min(r, g, b);
  let h = 0,
    s = 0;
  const l = (max + min) / 2;

  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case r:
        h = ((g - b) / d + (g < b ? 6 : 0)) / 6;
        break;
      case g:
        h = ((b - r) / d + 2) / 6;
        break;
      case b:
        h = ((r - g) / d + 4) / 6;
        break;
    }
  }

  return { h: h * 360, s: s * 100, l: l * 100 };
}

export function hslToHex(h: number, s: number, l: number): string {
  const rgb = hslToRgb(h, s, l);
  return rgbToHex(rgb.r, rgb.g, rgb.b);
}

// === Color Manipulation ===

export function adjustBrightness(hex: string, amount: number): string {
  const rgb = hexToRgb(hex);
  const hsl = rgbToHsl(rgb.r, rgb.g, rgb.b);
  hsl.l = Math.max(0, Math.min(100, hsl.l + amount));
  return hslToHex(hsl.h, hsl.s, hsl.l);
}

export function adjustSaturation(hex: string, amount: number): string {
  const rgb = hexToRgb(hex);
  const hsl = rgbToHsl(rgb.r, rgb.g, rgb.b);
  hsl.s = Math.max(0, Math.min(100, hsl.s + amount));
  return hslToHex(hsl.h, hsl.s, hsl.l);
}

export function mixColors(
  color1: string,
  color2: string,
  ratio: number = 0.5
): string {
  const rgb1 = hexToRgb(color1);
  const rgb2 = hexToRgb(color2);
  return rgbToHex(
    rgb1.r * (1 - ratio) + rgb2.r * ratio,
    rgb1.g * (1 - ratio) + rgb2.g * ratio,
    rgb1.b * (1 - ratio) + rgb2.b * ratio
  );
}

// === Curated Professional Palettes ===

export const PALETTES: ColorPalette[] = [
  // Luxury & Premium
  {
    name: "Royal Gold",
    category: "luxury",
    colors: ["#1a1a2e", "#16213e", "#d4af37", "#f5e6a3", "#ffffff"],
    tags: ["gold", "luxury", "elegant"],
  },
  {
    name: "Rose Gold",
    category: "luxury",
    colors: ["#2d2d2d", "#b76e79", "#e8c4c4", "#f5e6e0", "#ffffff"],
    tags: ["rose", "feminine", "premium"],
  },
  {
    name: "Chrome Noir",
    category: "luxury",
    colors: ["#0a0a0a", "#1a1a1a", "#404040", "#808080", "#c0c0c0"],
    tags: ["chrome", "metallic", "dark"],
  },
  {
    name: "Champagne",
    category: "luxury",
    colors: ["#1e1e1e", "#c9b037", "#e8d5b7", "#f7e7ce", "#faf6f0"],
    tags: ["warm", "elegant", "celebration"],
  },

  // Modern Minimal
  {
    name: "Pure Minimal",
    category: "minimal",
    colors: ["#ffffff", "#f5f5f5", "#e0e0e0", "#1a1a1a", "#000000"],
    tags: ["clean", "modern", "simple"],
  },
  {
    name: "Soft Gray",
    category: "minimal",
    colors: ["#f8f9fa", "#e9ecef", "#dee2e6", "#adb5bd", "#495057"],
    tags: ["neutral", "calm", "professional"],
  },
  {
    name: "Warm Neutral",
    category: "minimal",
    colors: ["#faf8f5", "#f0ebe3", "#dcd7cd", "#a69b8d", "#5c574f"],
    tags: ["warm", "natural", "cozy"],
  },
  {
    name: "Cool Slate",
    category: "minimal",
    colors: ["#f1f5f9", "#cbd5e1", "#94a3b8", "#475569", "#1e293b"],
    tags: ["cool", "tech", "modern"],
  },

  // Nature & Organic
  {
    name: "Forest",
    category: "nature",
    colors: ["#1b4332", "#2d6a4f", "#40916c", "#52b788", "#95d5b2"],
    tags: ["green", "natural", "forest"],
  },
  {
    name: "Ocean",
    category: "nature",
    colors: ["#03045e", "#0077b6", "#00b4d8", "#90e0ef", "#caf0f8"],
    tags: ["blue", "water", "sea"],
  },
  {
    name: "Sunset",
    category: "nature",
    colors: ["#9d0208", "#dc2f02", "#f48c06", "#ffba08", "#ffd60a"],
    tags: ["warm", "orange", "sunset"],
  },
  {
    name: "Desert",
    category: "nature",
    colors: ["#6b4423", "#c19a6b", "#e6c79c", "#f4d6a0", "#faebd7"],
    tags: ["sand", "earth", "warm"],
  },
  {
    name: "Aurora",
    category: "nature",
    colors: ["#0f0f23", "#1a1a40", "#22d3ee", "#10b981", "#8b5cf6"],
    tags: ["northern", "lights", "magical"],
  },

  // Tech & Digital
  {
    name: "Cyber Neon",
    category: "tech",
    colors: ["#0a0a0f", "#1a1a2e", "#00f5ff", "#ff00ff", "#39ff14"],
    tags: ["neon", "cyber", "digital"],
  },
  {
    name: "Matrix",
    category: "tech",
    colors: ["#000000", "#001100", "#003300", "#00ff00", "#88ff88"],
    tags: ["green", "code", "hacker"],
  },
  {
    name: "Deep Space",
    category: "tech",
    colors: ["#0d0d1a", "#1a1a33", "#2e2e5c", "#4a4a8c", "#8080c0"],
    tags: ["space", "dark", "cosmic"],
  },
  {
    name: "Hologram",
    category: "tech",
    colors: ["#120458", "#7b2cbf", "#c77dff", "#e0aaff", "#f8f0ff"],
    tags: ["purple", "holographic", "futuristic"],
  },

  // Pastel & Soft
  {
    name: "Cotton Candy",
    category: "pastel",
    colors: ["#ffc8dd", "#ffafcc", "#bde0fe", "#a2d2ff", "#cdb4db"],
    tags: ["sweet", "soft", "playful"],
  },
  {
    name: "Lavender Dream",
    category: "pastel",
    colors: ["#e0c3fc", "#c8b6ff", "#b8c0ff", "#bbd0ff", "#d7e3fc"],
    tags: ["purple", "dreamy", "calm"],
  },
  {
    name: "Peach Blossom",
    category: "pastel",
    colors: ["#fff5eb", "#ffe4d6", "#ffd6c4", "#ffc8b2", "#ffbaa0"],
    tags: ["peach", "warm", "gentle"],
  },
  {
    name: "Mint Fresh",
    category: "pastel",
    colors: ["#d8f3dc", "#b7e4c7", "#95d5b2", "#74c69d", "#52b788"],
    tags: ["green", "fresh", "mint"],
  },

  // Bold & Vibrant
  {
    name: "Electric",
    category: "bold",
    colors: ["#ff006e", "#fb5607", "#ffbe0b", "#3a86ff", "#8338ec"],
    tags: ["bright", "energetic", "bold"],
  },
  {
    name: "Pop Art",
    category: "bold",
    colors: ["#ff0054", "#ff5400", "#ffbd00", "#00ff87", "#00d4ff"],
    tags: ["pop", "colorful", "fun"],
  },
  {
    name: "Tropical",
    category: "bold",
    colors: ["#ff595e", "#ffca3a", "#8ac926", "#1982c4", "#6a4c93"],
    tags: ["tropical", "summer", "vibrant"],
  },
  {
    name: "Sunset Gradient",
    category: "bold",
    colors: ["#f72585", "#b5179e", "#7209b7", "#560bad", "#480ca8"],
    tags: ["gradient", "purple", "magenta"],
  },

  // Earth & Terracotta
  {
    name: "Terracotta",
    category: "earth",
    colors: ["#8b4513", "#cd853f", "#d2691e", "#deb887", "#f5deb3"],
    tags: ["earth", "warm", "natural"],
  },
  {
    name: "Clay",
    category: "earth",
    colors: ["#5c4033", "#8b5a2b", "#bc8f8f", "#d2b48c", "#f5f5dc"],
    tags: ["clay", "pottery", "artisan"],
  },
  {
    name: "Olive Grove",
    category: "earth",
    colors: ["#3d3d29", "#556b2f", "#6b8e23", "#9acd32", "#c5e1a5"],
    tags: ["olive", "mediterranean", "natural"],
  },

  // Dark Mode
  {
    name: "Midnight",
    category: "dark",
    colors: ["#000000", "#0d1117", "#161b22", "#21262d", "#30363d"],
    tags: ["dark", "night", "sleek"],
  },
  {
    name: "Charcoal",
    category: "dark",
    colors: ["#1a1a1a", "#2d2d2d", "#404040", "#525252", "#666666"],
    tags: ["gray", "neutral", "modern"],
  },
  {
    name: "Deep Blue",
    category: "dark",
    colors: ["#0a0a1a", "#0f0f2d", "#14143c", "#1a1a4d", "#1f1f5c"],
    tags: ["blue", "deep", "professional"],
  },

  // Abstract Art
  {
    name: "Mondrian",
    category: "abstract",
    colors: ["#ffffff", "#000000", "#ff0000", "#0000ff", "#ffff00"],
    tags: ["art", "geometric", "primary"],
  },
  {
    name: "Bauhaus",
    category: "abstract",
    colors: ["#f5f5f5", "#1a1a1a", "#e63946", "#457b9d", "#f4a261"],
    tags: ["design", "german", "modern"],
  },
  {
    name: "Memphis",
    category: "abstract",
    colors: ["#ff6b6b", "#4ecdc4", "#45b7d1", "#fed766", "#2ab7ca"],
    tags: ["80s", "retro", "playful"],
  },
];

// === Palette Selection ===

export function getPalettesByCategory(category: string): ColorPalette[] {
  return PALETTES.filter((p) => p.category === category);
}

export function getRandomPalette(rng: SeededRandom): ColorPalette {
  return rng.pick(PALETTES);
}

export function getRandomPaletteByCategory(
  rng: SeededRandom,
  category: string
): ColorPalette {
  const palettes = getPalettesByCategory(category);
  return palettes.length > 0 ? rng.pick(palettes) : rng.pick(PALETTES);
}

// === Gradient Generation ===

export interface GradientStop {
  color: string;
  position: number;
}

export function createLinearGradient(
  ctx: CanvasRenderingContext2D,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  stops: GradientStop[]
): CanvasGradient {
  const gradient = ctx.createLinearGradient(x1, y1, x2, y2);
  stops.forEach((stop) => gradient.addColorStop(stop.position, stop.color));
  return gradient;
}

export function createRadialGradient(
  ctx: CanvasRenderingContext2D,
  x1: number,
  y1: number,
  r1: number,
  x2: number,
  y2: number,
  r2: number,
  stops: GradientStop[]
): CanvasGradient {
  const gradient = ctx.createRadialGradient(x1, y1, r1, x2, y2, r2);
  stops.forEach((stop) => gradient.addColorStop(stop.position, stop.color));
  return gradient;
}

export function generateGradientStops(
  rng: SeededRandom,
  palette: ColorPalette,
  count: number = 3
): GradientStop[] {
  const colors = rng.shuffle([...palette.colors]).slice(0, count);
  return colors.map((color, i) => ({
    color,
    position: i / (colors.length - 1),
  }));
}

// === Harmonious Color Generation ===

export function generateComplementary(baseHue: number): number[] {
  return [baseHue, (baseHue + 180) % 360];
}

export function generateTriadic(baseHue: number): number[] {
  return [baseHue, (baseHue + 120) % 360, (baseHue + 240) % 360];
}

export function generateAnalogous(
  baseHue: number,
  spread: number = 30
): number[] {
  return [(baseHue - spread + 360) % 360, baseHue, (baseHue + spread) % 360];
}

export function generateSplitComplementary(baseHue: number): number[] {
  return [baseHue, (baseHue + 150) % 360, (baseHue + 210) % 360];
}

export function generateHarmoniousPalette(
  rng: SeededRandom,
  scheme: "complementary" | "triadic" | "analogous" | "split"
): string[] {
  const baseHue = rng.float(0, 360);
  const saturation = rng.float(50, 85);
  const lightness = rng.float(40, 60);

  let hues: number[];
  switch (scheme) {
    case "complementary":
      hues = generateComplementary(baseHue);
      break;
    case "triadic":
      hues = generateTriadic(baseHue);
      break;
    case "analogous":
      hues = generateAnalogous(baseHue);
      break;
    case "split":
      hues = generateSplitComplementary(baseHue);
      break;
  }

  return hues.map((h) => hslToHex(h, saturation, lightness));
}

// === Alpha/Transparency ===

export function hexToRgba(hex: string, alpha: number): string {
  const rgb = hexToRgb(hex);
  return `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, ${alpha})`;
}

export function createColorWithAlpha(hex: string, alpha: number): string {
  return hexToRgba(hex, alpha);
}
