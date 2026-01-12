"use client";

import { useState, useCallback } from "react";
import {
  GeneratorCanvas,
  BatchGenerator,
  MetadataPanel,
} from "../../components";
import { Select, Slider, Card } from "../../components/ui";
import { SeededRandom, createUniqueSeed } from "../../lib/random";
import { initNoise, fbm, perlin2D, turbulence, worley } from "../../lib/noise";
import { PALETTES, hexToRgb, hexToRgba, hslToHex } from "../../lib/colors";
import { generateMetadata, StockMetadata } from "../../lib/metadata";

const LUXURY_TYPES = [
  { value: "gold-foil", label: "Gold Foil" },
  { value: "chrome", label: "Chrome Reflection" },
  { value: "iridescent", label: "Iridescent Surface" },
  { value: "liquid-metal", label: "Liquid Metal" },
  { value: "gradient-mesh", label: "Gradient Mesh" },
  { value: "glass", label: "Frosted Glass" },
  { value: "velvet", label: "Velvet Texture" },
  { value: "pearl", label: "Pearl Surface" },
  { value: "rose-gold", label: "Rose Gold" },
  { value: "diamond", label: "Diamond Sparkle" },
];

const COLOR_VARIANTS = [
  { value: "gold", label: "Classic Gold" },
  { value: "silver", label: "Silver" },
  { value: "rose-gold", label: "Rose Gold" },
  { value: "bronze", label: "Bronze" },
  { value: "platinum", label: "Platinum" },
  { value: "copper", label: "Copper" },
];

export default function LuxuryGenerator() {
  const [luxuryType, setLuxuryType] = useState("gold-foil");
  const [colorVariant, setColorVariant] = useState("gold");
  const [shine, setShine] = useState(70);
  const [texture, setTexture] = useState(50);
  const [metadata, setMetadata] = useState<StockMetadata | null>(null);

  const generate = useCallback(
    (canvas: HTMLCanvasElement) => {
      const ctx = canvas.getContext("2d")!;
      const { width, height } = canvas;

      const seed = createUniqueSeed();
      const rng = new SeededRandom(seed);
      initNoise(seed);

      const colors = getLuxuryColors(colorVariant);

      switch (luxuryType) {
        case "gold-foil":
          generateGoldFoil(ctx, width, height, rng, colors, shine, texture);
          break;
        case "chrome":
          generateChrome(ctx, width, height, rng, colors, shine, texture);
          break;
        case "iridescent":
          generateIridescent(ctx, width, height, rng, shine, texture);
          break;
        case "liquid-metal":
          generateLiquidMetal(ctx, width, height, rng, colors, shine, texture);
          break;
        case "gradient-mesh":
          generateGradientMesh(ctx, width, height, rng, colors, shine);
          break;
        case "glass":
          generateFrostedGlass(ctx, width, height, rng, colors, shine, texture);
          break;
        case "velvet":
          generateVelvet(ctx, width, height, rng, colors, texture);
          break;
        case "pearl":
          generatePearl(ctx, width, height, rng, colors, shine, texture);
          break;
        case "rose-gold":
          generateRoseGold(ctx, width, height, rng, shine, texture);
          break;
        case "diamond":
          generateDiamond(ctx, width, height, rng, colors, shine);
          break;
      }

      setMetadata(generateMetadata("luxury", colorVariant, luxuryType));
    },
    [luxuryType, colorVariant, shine, texture]
  );

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-white mb-2">
          Luxury & Premium Generator
        </h1>
        <p className="text-zinc-400">
          Create elegant metallic surfaces: gold foil, chrome, iridescent, and
          premium textures.
        </p>
      </div>

      <div className="grid lg:grid-cols-3 gap-8">
        <div className="lg:col-span-1 space-y-6">
          <Card variant="glass" padding="md">
            <h3 className="text-sm font-semibold text-zinc-300 mb-4">
              Luxury Settings
            </h3>

            <div className="space-y-5">
              <Select
                label="Surface Type"
                options={LUXURY_TYPES}
                value={luxuryType}
                onChange={setLuxuryType}
              />

              <Select
                label="Metal Tone"
                options={COLOR_VARIANTS}
                value={colorVariant}
                onChange={setColorVariant}
              />

              <Slider
                label="Shine"
                value={shine}
                min={20}
                max={100}
                onChange={setShine}
                unit="%"
              />

              <Slider
                label="Texture"
                value={texture}
                min={0}
                max={100}
                onChange={setTexture}
                unit="%"
              />
            </div>
          </Card>

          <MetadataPanel metadata={metadata} />
        </div>

        <div className="lg:col-span-2 space-y-6">
          <GeneratorCanvas generate={generate} />

          <Card variant="default" padding="md">
            <h3 className="text-sm font-semibold text-zinc-300 mb-4">
              Batch Generation
            </h3>
            <BatchGenerator generate={generate} generatorName="luxury" />
          </Card>
        </div>
      </div>
    </div>
  );
}

function getLuxuryColors(variant: string): string[] {
  const variants: Record<string, string[]> = {
    gold: ["#1a1a0f", "#8b7500", "#d4af37", "#f5e6a3", "#ffffff"],
    silver: ["#1a1a1a", "#6b6b6b", "#a8a8a8", "#d4d4d4", "#ffffff"],
    "rose-gold": ["#2d1a1a", "#8b6058", "#b76e79", "#e8c4c4", "#ffffff"],
    bronze: ["#1a1410", "#6b4423", "#a0522d", "#cd853f", "#f5deb3"],
    platinum: ["#1a1a1e", "#4a4a5a", "#8080a0", "#b8b8d0", "#f0f0ff"],
    copper: ["#1a0f0a", "#7c4a3a", "#b87333", "#daa06d", "#ffe4c4"],
  };

  return variants[variant] || variants["gold"];
}

function generateGoldFoil(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  rng: SeededRandom,
  colors: string[],
  shine: number,
  texture: number
) {
  const imageData = ctx.createImageData(width, height);
  const data = imageData.data;

  const scale = 4 + (100 - texture) / 15;

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const nx = (x / width) * scale;
      const ny = (y / height) * scale;

      // Foil crinkle pattern
      let noise = turbulence(nx, ny, 5);

      // Add subtle directional highlights
      const highlight = Math.sin((x + y) * 0.01) * 0.1 * (shine / 100);
      noise += highlight;

      noise = Math.max(0, Math.min(1, noise));

      // Map to gold colors
      const colorIndex = Math.floor(noise * (colors.length - 1));
      const blend = (noise * (colors.length - 1)) % 1;

      const c1 = hexToRgb(colors[colorIndex]);
      const c2 = hexToRgb(colors[Math.min(colorIndex + 1, colors.length - 1)]);

      const idx = (y * width + x) * 4;
      data[idx] = c1.r * (1 - blend) + c2.r * blend;
      data[idx + 1] = c1.g * (1 - blend) + c2.g * blend;
      data[idx + 2] = c1.b * (1 - blend) + c2.b * blend;
      data[idx + 3] = 255;
    }
  }

  ctx.putImageData(imageData, 0, 0);

  // Add specular highlights
  addSpecularHighlights(ctx, width, height, rng, shine, 10);
}

function generateChrome(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  rng: SeededRandom,
  colors: string[],
  shine: number,
  texture: number
) {
  const imageData = ctx.createImageData(width, height);
  const data = imageData.data;

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const nx = (x / width) * 3;
      const ny = (y / height) * 3;

      // Chrome reflection bands
      let value = Math.sin(ny * 5 + perlin2D(nx, ny) * 3) * 0.5 + 0.5;
      value = Math.pow(value, 0.5); // Increase contrast

      // Add subtle texture
      if (texture > 0) {
        value += fbm(nx * 4, ny * 4, 3) * (texture / 300);
      }

      value = Math.max(0, Math.min(1, value));

      const colorIndex = Math.floor(value * (colors.length - 1));
      const blend = (value * (colors.length - 1)) % 1;

      const c1 = hexToRgb(colors[colorIndex]);
      const c2 = hexToRgb(colors[Math.min(colorIndex + 1, colors.length - 1)]);

      const idx = (y * width + x) * 4;
      data[idx] = c1.r * (1 - blend) + c2.r * blend;
      data[idx + 1] = c1.g * (1 - blend) + c2.g * blend;
      data[idx + 2] = c1.b * (1 - blend) + c2.b * blend;
      data[idx + 3] = 255;
    }
  }

  ctx.putImageData(imageData, 0, 0);

  addSpecularHighlights(ctx, width, height, rng, shine, 5);
}

function generateIridescent(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  rng: SeededRandom,
  shine: number,
  texture: number
) {
  const imageData = ctx.createImageData(width, height);
  const data = imageData.data;

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const nx = x / width;
      const ny = y / height;

      // Iridescent color shift based on position
      const noise = fbm(nx * 3, ny * 3, 4) * (texture / 100);

      // Color changes based on viewing angle simulation
      const hue = ((nx + ny) * 180 + noise * 60) % 360;
      const saturation = 70 + (shine / 100) * 20;
      const lightness = 50 + Math.sin((nx - ny) * 10 + noise * 5) * 20;

      const rgb = hslToRgb(hue, saturation, lightness);

      const idx = (y * width + x) * 4;
      data[idx] = rgb.r;
      data[idx + 1] = rgb.g;
      data[idx + 2] = rgb.b;
      data[idx + 3] = 255;
    }
  }

  ctx.putImageData(imageData, 0, 0);

  addSpecularHighlights(ctx, width, height, rng, shine, 8);
}

function hslToRgb(
  h: number,
  s: number,
  l: number
): { r: number; g: number; b: number } {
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

function generateLiquidMetal(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  rng: SeededRandom,
  colors: string[],
  shine: number,
  texture: number
) {
  const imageData = ctx.createImageData(width, height);
  const data = imageData.data;

  const scale = 2 + texture / 30;

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      let nx = (x / width) * scale;
      let ny = (y / height) * scale;

      // Domain warping for liquid effect
      const warp1 = fbm(nx, ny, 4) * 2;
      const warp2 = fbm(nx + 5, ny + 5, 4) * 2;
      nx += warp1;
      ny += warp2;

      let value = (fbm(nx, ny, 5) + 1) / 2;

      // Metallic shine
      value = Math.pow(value, 1 - shine / 200);

      const colorIndex = Math.floor(value * (colors.length - 1));
      const blend = (value * (colors.length - 1)) % 1;

      const c1 = hexToRgb(colors[colorIndex]);
      const c2 = hexToRgb(colors[Math.min(colorIndex + 1, colors.length - 1)]);

      const idx = (y * width + x) * 4;
      data[idx] = c1.r * (1 - blend) + c2.r * blend;
      data[idx + 1] = c1.g * (1 - blend) + c2.g * blend;
      data[idx + 2] = c1.b * (1 - blend) + c2.b * blend;
      data[idx + 3] = 255;
    }
  }

  ctx.putImageData(imageData, 0, 0);
}

function generateGradientMesh(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  rng: SeededRandom,
  colors: string[],
  shine: number
) {
  // Base gradient
  const gradient = ctx.createLinearGradient(0, 0, width, height);
  colors.forEach((color, i) => {
    gradient.addColorStop(i / (colors.length - 1), color);
  });
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, width, height);

  // Mesh overlay with blobs
  const blobCount = 5 + Math.floor(shine / 15);

  for (let i = 0; i < blobCount; i++) {
    const cx = rng.float(0, width);
    const cy = rng.float(0, height);
    const radius = rng.float(300, 800);
    const color = rng.pick(colors);

    const blobGradient = ctx.createRadialGradient(cx, cy, 0, cx, cy, radius);
    blobGradient.addColorStop(0, hexToRgba(color, 0.6));
    blobGradient.addColorStop(0.5, hexToRgba(color, 0.3));
    blobGradient.addColorStop(1, "transparent");

    ctx.fillStyle = blobGradient;
    ctx.fillRect(0, 0, width, height);
  }

  // Light grain
  const imageData = ctx.getImageData(0, 0, width, height);
  const data = imageData.data;

  for (let i = 0; i < data.length; i += 4) {
    const noise = (rng.next() - 0.5) * 10;
    data[i] = Math.max(0, Math.min(255, data[i] + noise));
    data[i + 1] = Math.max(0, Math.min(255, data[i + 1] + noise));
    data[i + 2] = Math.max(0, Math.min(255, data[i + 2] + noise));
  }

  ctx.putImageData(imageData, 0, 0);
}

function generateFrostedGlass(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  rng: SeededRandom,
  colors: string[],
  shine: number,
  texture: number
) {
  // Background gradient
  const gradient = ctx.createLinearGradient(0, 0, width, height);
  gradient.addColorStop(0, colors[1]);
  gradient.addColorStop(1, colors[2] || colors[1]);
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, width, height);

  // Frosted texture
  const imageData = ctx.getImageData(0, 0, width, height);
  const data = imageData.data;

  const scale = 10 + texture / 5;

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const noise = fbm(x / scale, y / scale, 4) * (texture / 200);

      const idx = (y * width + x) * 4;
      const variation = 1 + noise;

      data[idx] = Math.min(255, data[idx] * variation);
      data[idx + 1] = Math.min(255, data[idx + 1] * variation);
      data[idx + 2] = Math.min(255, data[idx + 2] * variation);
    }
  }

  ctx.putImageData(imageData, 0, 0);

  // Glass reflection
  if (shine > 50) {
    const reflectGradient = ctx.createLinearGradient(
      0,
      0,
      width * 0.5,
      height * 0.5
    );
    reflectGradient.addColorStop(0, hexToRgba("#ffffff", (shine - 50) / 200));
    reflectGradient.addColorStop(1, "transparent");
    ctx.fillStyle = reflectGradient;
    ctx.fillRect(0, 0, width, height);
  }
}

function generateVelvet(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  rng: SeededRandom,
  colors: string[],
  texture: number
) {
  const imageData = ctx.createImageData(width, height);
  const data = imageData.data;

  const baseColor = hexToRgb(colors[2] || colors[1]);

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const nx = (x / width) * 8;
      const ny = (y / height) * 8;

      // Velvet directional texture
      const angle = rng.float(0, Math.PI * 2);
      const dirX = Math.cos(angle);
      const dirY = Math.sin(angle);

      const directionalNoise = perlin2D(
        nx * dirX + ny * dirY,
        nx * dirY - ny * dirX
      );
      const fineNoise = fbm(nx * 4, ny * 4, 3) * 0.3;

      const value =
        ((directionalNoise + 1) / 2) * 0.3 + 0.7 + fineNoise * (texture / 100);

      const idx = (y * width + x) * 4;
      data[idx] = Math.min(255, baseColor.r * value);
      data[idx + 1] = Math.min(255, baseColor.g * value);
      data[idx + 2] = Math.min(255, baseColor.b * value);
      data[idx + 3] = 255;
    }
  }

  ctx.putImageData(imageData, 0, 0);
}

function generatePearl(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  rng: SeededRandom,
  colors: string[],
  shine: number,
  texture: number
) {
  const imageData = ctx.createImageData(width, height);
  const data = imageData.data;

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const nx = x / width;
      const ny = y / height;

      // Pearl iridescence
      const angle = Math.atan2(ny - 0.5, nx - 0.5);
      const dist = Math.sqrt((nx - 0.5) ** 2 + (ny - 0.5) ** 2);

      // Subtle color shift
      const hueShift = (angle / Math.PI + 1) * 15 + fbm(nx * 3, ny * 3, 3) * 10;
      const baseHue = 30 + hueShift; // Pearl-like warm white
      const saturation = 10 + (shine / 100) * 15;
      const lightness = 85 + Math.sin(dist * 10) * 5;

      const rgb = hslToRgb(baseHue, saturation, lightness);

      const idx = (y * width + x) * 4;
      data[idx] = rgb.r;
      data[idx + 1] = rgb.g;
      data[idx + 2] = rgb.b;
      data[idx + 3] = 255;
    }
  }

  ctx.putImageData(imageData, 0, 0);

  addSpecularHighlights(ctx, width, height, rng, shine, 5);
}

function generateRoseGold(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  rng: SeededRandom,
  shine: number,
  texture: number
) {
  const colors = ["#2d1a1a", "#8b6058", "#b76e79", "#e8c4c4", "#ffffff"];

  generateGoldFoil(ctx, width, height, rng, colors, shine, texture);
}

function generateDiamond(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  rng: SeededRandom,
  colors: string[],
  shine: number
) {
  // Dark background
  ctx.fillStyle = colors[0];
  ctx.fillRect(0, 0, width, height);

  // Diamond facet pattern using Voronoi
  const imageData = ctx.createImageData(width, height);
  const data = imageData.data;

  const scale = 5;

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const nx = (x / width) * scale;
      const ny = (y / height) * scale;

      const voronoiValue = worley(nx, ny, 8);
      const brightness = Math.pow(1 - voronoiValue, 3) * (shine / 100);

      const c = hexToRgb(colors[colors.length - 1]);

      const idx = (y * width + x) * 4;
      data[idx] = Math.min(255, c.r * brightness);
      data[idx + 1] = Math.min(255, c.g * brightness);
      data[idx + 2] = Math.min(255, c.b * brightness);
      data[idx + 3] = 255;
    }
  }

  ctx.putImageData(imageData, 0, 0);

  // Sparkles
  const sparkleCount = 30 + Math.floor(shine / 3);

  for (let i = 0; i < sparkleCount; i++) {
    const x = rng.float(0, width);
    const y = rng.float(0, height);
    const size = rng.float(2, 8);

    const gradient = ctx.createRadialGradient(x, y, 0, x, y, size * 3);
    gradient.addColorStop(0, "#ffffff");
    gradient.addColorStop(
      0.3,
      hexToRgba(rng.pick(["#ff88ff", "#88ffff", "#ffff88"]), 0.5)
    );
    gradient.addColorStop(1, "transparent");

    ctx.fillStyle = gradient;
    ctx.fillRect(x - size * 3, y - size * 3, size * 6, size * 6);

    // Star shape
    ctx.strokeStyle = "rgba(255,255,255,0.8)";
    ctx.lineWidth = 1;

    ctx.beginPath();
    ctx.moveTo(x - size, y);
    ctx.lineTo(x + size, y);
    ctx.moveTo(x, y - size);
    ctx.lineTo(x, y + size);
    ctx.stroke();
  }
}

function addSpecularHighlights(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  rng: SeededRandom,
  shine: number,
  count: number
) {
  const highlightCount = Math.floor(count * (shine / 100));

  for (let i = 0; i < highlightCount; i++) {
    const x = rng.float(0, width);
    const y = rng.float(0, height);
    const radius = rng.float(50, 200);

    const gradient = ctx.createRadialGradient(x, y, 0, x, y, radius);
    gradient.addColorStop(0, hexToRgba("#ffffff", 0.4));
    gradient.addColorStop(0.5, hexToRgba("#ffffff", 0.1));
    gradient.addColorStop(1, "transparent");

    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, width, height);
  }
}
