"use client";

import { useState, useCallback, useRef } from "react";
import {
  GeneratorCanvas,
  BatchGenerator,
  MetadataPanel,
} from "../../components";
import { Select, Slider, Card } from "../../components/ui";
import { SeededRandom, createUniqueSeed } from "../../lib/random";
import {
  initNoise,
  fbm,
  domainWarp,
  worley,
  turbulence,
  perlin2D,
} from "../../lib/noise";
import { PALETTES, hexToRgb, hexToRgba, mixColors } from "../../lib/colors";
import { generateMetadata, StockMetadata } from "../../lib/metadata";

const TEXTURE_TYPES = [
  { value: "marble", label: "Marble" },
  { value: "wood", label: "Wood Grain" },
  { value: "stone", label: "Stone" },
  { value: "fabric", label: "Fabric Weave" },
  { value: "metal", label: "Brushed Metal" },
  { value: "concrete", label: "Concrete" },
  { value: "paper", label: "Paper/Parchment" },
  { value: "leather", label: "Leather" },
  { value: "water", label: "Water Surface" },
  { value: "sand", label: "Sand" },
];

const COLOR_SCHEMES = [
  { value: "natural", label: "Natural Tones" },
  { value: "white-marble", label: "White Marble" },
  { value: "black-marble", label: "Black Marble" },
  { value: "warm-wood", label: "Warm Wood" },
  { value: "cool-stone", label: "Cool Stone" },
  { value: "rustic", label: "Rustic" },
  { value: "modern", label: "Modern Gray" },
  { value: "luxury", label: "Luxury Gold" },
];

export default function TexturesGenerator() {
  const [textureType, setTextureType] = useState("marble");
  const [colorScheme, setColorScheme] = useState("natural");
  const [detail, setDetail] = useState(70);
  const [contrast, setContrast] = useState(50);
  const [metadata, setMetadata] = useState<StockMetadata | null>(null);

  const generate = useCallback(
    (canvas: HTMLCanvasElement) => {
      const ctx = canvas.getContext("2d")!;
      const { width, height } = canvas;

      const seed = createUniqueSeed();
      const rng = new SeededRandom(seed);
      initNoise(seed);

      // Get colors based on scheme
      const colors = getColorScheme(colorScheme, rng);

      switch (textureType) {
        case "marble":
          generateMarble(ctx, width, height, rng, colors, detail, contrast);
          break;
        case "wood":
          generateWood(ctx, width, height, rng, colors, detail, contrast);
          break;
        case "stone":
          generateStone(ctx, width, height, rng, colors, detail, contrast);
          break;
        case "fabric":
          generateFabric(ctx, width, height, rng, colors, detail);
          break;
        case "metal":
          generateMetal(ctx, width, height, rng, colors, detail);
          break;
        case "concrete":
          generateConcrete(ctx, width, height, rng, colors, detail, contrast);
          break;
        case "paper":
          generatePaper(ctx, width, height, rng, colors, detail);
          break;
        case "leather":
          generateLeather(ctx, width, height, rng, colors, detail, contrast);
          break;
        case "water":
          generateWater(ctx, width, height, rng, colors, detail);
          break;
        case "sand":
          generateSand(ctx, width, height, rng, colors, detail);
          break;
      }

      setMetadata(generateMetadata("textures", colorScheme, textureType));
    },
    [textureType, colorScheme, detail, contrast]
  );

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-white mb-2">
          Texture Generator
        </h1>
        <p className="text-zinc-400">
          Create realistic material textures: marble, wood, stone, fabric, and
          more.
        </p>
      </div>

      <div className="grid lg:grid-cols-3 gap-8">
        <div className="lg:col-span-1 space-y-6">
          <Card variant="glass" padding="md">
            <h3 className="text-sm font-semibold text-zinc-300 mb-4">
              Texture Settings
            </h3>

            <div className="space-y-5">
              <Select
                label="Texture Type"
                options={TEXTURE_TYPES}
                value={textureType}
                onChange={setTextureType}
              />

              <Select
                label="Color Scheme"
                options={COLOR_SCHEMES}
                value={colorScheme}
                onChange={setColorScheme}
              />

              <Slider
                label="Detail Level"
                value={detail}
                min={20}
                max={100}
                onChange={setDetail}
                unit="%"
              />

              <Slider
                label="Contrast"
                value={contrast}
                min={20}
                max={100}
                onChange={setContrast}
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
            <BatchGenerator generate={generate} generatorName="texture" />
          </Card>
        </div>
      </div>
    </div>
  );
}

function getColorScheme(scheme: string, rng: SeededRandom): string[] {
  const schemes: Record<string, string[]> = {
    natural: ["#e8e4de", "#c9c2b8", "#a89f93", "#8a8075", "#6b635a"],
    "white-marble": ["#ffffff", "#f5f5f5", "#e8e8e8", "#d4d4d4", "#9ca3af"],
    "black-marble": ["#1a1a1a", "#2d2d2d", "#404040", "#525252", "#737373"],
    "warm-wood": ["#8b5a2b", "#a0522d", "#cd853f", "#deb887", "#f5deb3"],
    "cool-stone": ["#6b7280", "#9ca3af", "#d1d5db", "#e5e7eb", "#f3f4f6"],
    rustic: ["#5c4033", "#8b4513", "#a0522d", "#bc8f8f", "#d2b48c"],
    modern: ["#18181b", "#27272a", "#3f3f46", "#52525b", "#71717a"],
    luxury: ["#1a1a2e", "#292940", "#d4af37", "#e6c866", "#f5e6a3"],
  };

  return schemes[scheme] || schemes["natural"];
}

function generateMarble(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  rng: SeededRandom,
  colors: string[],
  detail: number,
  contrast: number
) {
  const imageData = ctx.createImageData(width, height);
  const data = imageData.data;

  const scale = 3 + (100 - detail) / 20;
  const warpStrength = 2 + contrast / 25;
  const veinFrequency = 0.5 + detail / 100;

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      let nx = (x / width) * scale;
      let ny = (y / height) * scale;

      // Multi-level domain warping for marble veins
      [nx, ny] = domainWarp(nx, ny, warpStrength);
      [nx, ny] = domainWarp(nx, ny, warpStrength * 0.5);

      // Create veining pattern
      let noise = fbm(nx * veinFrequency, ny * veinFrequency, 6, 2.5, 0.5);
      noise = Math.sin(nx * 10 + noise * 10) * 0.5 + 0.5;

      // Add secondary texture
      const detail2 = turbulence(nx * 2, ny * 2, 4) * 0.2;
      noise = noise * 0.8 + detail2;

      // Map to colors
      const colorIndex = Math.min(
        colors.length - 1,
        Math.floor(noise * colors.length)
      );
      const nextIndex = Math.min(colors.length - 1, colorIndex + 1);
      const blend = (noise * colors.length) % 1;

      const c1 = hexToRgb(colors[colorIndex]);
      const c2 = hexToRgb(colors[nextIndex]);

      const idx = (y * width + x) * 4;
      data[idx] = c1.r * (1 - blend) + c2.r * blend;
      data[idx + 1] = c1.g * (1 - blend) + c2.g * blend;
      data[idx + 2] = c1.b * (1 - blend) + c2.b * blend;
      data[idx + 3] = 255;
    }
  }

  ctx.putImageData(imageData, 0, 0);
}

function generateWood(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  rng: SeededRandom,
  colors: string[],
  detail: number,
  contrast: number
) {
  const imageData = ctx.createImageData(width, height);
  const data = imageData.data;

  const grainScale = 0.5 + detail / 100;
  const ringScale = 20 + (100 - detail) / 5;

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      // Wood grain runs horizontally with rings
      const nx = (x / width) * 4;
      const ny = (y / height) * 2;

      // Create rings
      const distortion = fbm(nx, ny * 0.5, 4, 2, 0.5) * 2;
      const ring = Math.sin((ny * ringScale + distortion) * Math.PI);

      // Add fine grain
      const grain = fbm(nx * 8, ny * 0.5, 3, 2, 0.5) * 0.3;

      let value = (ring * 0.5 + 0.5) * (contrast / 100) + grain;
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
}

function generateStone(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  rng: SeededRandom,
  colors: string[],
  detail: number,
  contrast: number
) {
  const imageData = ctx.createImageData(width, height);
  const data = imageData.data;

  const scale = 5 + (100 - detail) / 10;

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const nx = (x / width) * scale;
      const ny = (y / height) * scale;

      // Voronoi for stone cracks
      const voronoiValue = worley(nx, ny, 3);

      // fBm for surface texture
      const fbmValue = fbm(nx * 2, ny * 2, 5, 2, 0.5);

      // Combine
      let value = voronoiValue * 0.4 + ((fbmValue + 1) / 2) * 0.6;
      value = Math.pow(value, 1 - contrast / 200);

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

function generateFabric(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  rng: SeededRandom,
  colors: string[],
  detail: number
) {
  const imageData = ctx.createImageData(width, height);
  const data = imageData.data;

  const weaveSize = 4 + Math.floor((100 - detail) / 10);

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const cellX = Math.floor(x / weaveSize);
      const cellY = Math.floor(y / weaveSize);

      // Weave pattern
      const isWarp = (cellX + cellY) % 2 === 0;
      const baseColor = isWarp ? colors[0] : colors[1] || colors[0];

      // Add thread variation
      const threadNoise = fbm(x / 50, y / 50, 3, 2, 0.5) * 0.2;

      const c = hexToRgb(baseColor);
      const variation = 1 + threadNoise;

      const idx = (y * width + x) * 4;
      data[idx] = Math.min(255, c.r * variation);
      data[idx + 1] = Math.min(255, c.g * variation);
      data[idx + 2] = Math.min(255, c.b * variation);
      data[idx + 3] = 255;
    }
  }

  ctx.putImageData(imageData, 0, 0);
}

function generateMetal(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  rng: SeededRandom,
  colors: string[],
  detail: number
) {
  const imageData = ctx.createImageData(width, height);
  const data = imageData.data;

  const brushDirection = rng.float(0, Math.PI);
  const brushScale = 100 + (100 - detail) * 2;

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      // Brush direction coordinates
      const bx = x * Math.cos(brushDirection) + y * Math.sin(brushDirection);
      const by = -x * Math.sin(brushDirection) + y * Math.cos(brushDirection);

      // Brushed effect
      const brush = (perlin2D(bx / brushScale, by / 5) + 1) / 2;

      // Subtle surface variation
      const surface = fbm(x / 500, y / 500, 3, 2, 0.5) * 0.1;

      const value = brush * 0.9 + surface + 0.05;

      const c1 = hexToRgb(colors[0]);
      const c2 = hexToRgb(colors[colors.length - 1]);

      const idx = (y * width + x) * 4;
      data[idx] = c1.r * (1 - value) + c2.r * value;
      data[idx + 1] = c1.g * (1 - value) + c2.g * value;
      data[idx + 2] = c1.b * (1 - value) + c2.b * value;
      data[idx + 3] = 255;
    }
  }

  ctx.putImageData(imageData, 0, 0);
}

function generateConcrete(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  rng: SeededRandom,
  colors: string[],
  detail: number,
  contrast: number
) {
  const imageData = ctx.createImageData(width, height);
  const data = imageData.data;

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const nx = x / width;
      const ny = y / height;

      // Multi-scale noise for concrete
      const large = fbm(nx * 3, ny * 3, 4, 2, 0.5);
      const medium = fbm(nx * 10, ny * 10, 3, 2, 0.5) * 0.3;
      const fine = (Math.random() - 0.5) * 0.1;

      let value = ((large + 1) / 2) * 0.7 + medium + fine + 0.15;
      value = Math.max(0, Math.min(1, value));

      const colorIndex = Math.floor(value * (colors.length - 1));
      const c = hexToRgb(colors[colorIndex]);

      const idx = (y * width + x) * 4;
      data[idx] = c.r;
      data[idx + 1] = c.g;
      data[idx + 2] = c.b;
      data[idx + 3] = 255;
    }
  }

  ctx.putImageData(imageData, 0, 0);
}

function generatePaper(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  rng: SeededRandom,
  colors: string[],
  detail: number
) {
  const imageData = ctx.createImageData(width, height);
  const data = imageData.data;

  const baseColor = hexToRgb(colors[0]);

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const nx = x / width;
      const ny = y / height;

      // Paper fiber texture
      const fiber = fbm(nx * 20, ny * 20, 4, 2, 0.5) * 0.15;

      // Large subtle variations
      const variation = fbm(nx * 2, ny * 2, 2, 2, 0.5) * 0.1;

      // Grain
      const grain = (Math.random() - 0.5) * 0.05;

      const value = 1 + fiber + variation + grain;

      const idx = (y * width + x) * 4;
      data[idx] = Math.min(255, baseColor.r * value);
      data[idx + 1] = Math.min(255, baseColor.g * value);
      data[idx + 2] = Math.min(255, baseColor.b * value);
      data[idx + 3] = 255;
    }
  }

  ctx.putImageData(imageData, 0, 0);
}

function generateLeather(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  rng: SeededRandom,
  colors: string[],
  detail: number,
  contrast: number
) {
  const imageData = ctx.createImageData(width, height);
  const data = imageData.data;

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const nx = (x / width) * 8;
      const ny = (y / height) * 8;

      // Leather grain pattern using Voronoi
      const grain = worley(nx, ny, 5);

      // Surface texture
      const surface = fbm(nx * 2, ny * 2, 4, 2, 0.5) * 0.2;

      let value = grain * 0.5 + (surface + 0.5) * 0.5;
      value = Math.pow(value, 1 + (100 - contrast) / 100);

      const colorIndex = Math.floor(value * (colors.length - 1));
      const c = hexToRgb(colors[Math.min(colorIndex, colors.length - 1)]);

      const idx = (y * width + x) * 4;
      data[idx] = c.r;
      data[idx + 1] = c.g;
      data[idx + 2] = c.b;
      data[idx + 3] = 255;
    }
  }

  ctx.putImageData(imageData, 0, 0);
}

function generateWater(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  rng: SeededRandom,
  colors: string[],
  detail: number
) {
  const imageData = ctx.createImageData(width, height);
  const data = imageData.data;

  const scale = 4 + detail / 20;

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const nx = (x / width) * scale;
      const ny = (y / height) * scale;

      // Water caustics effect
      const caustic1 = Math.abs(fbm(nx, ny, 4, 2, 0.5));
      const caustic2 = Math.abs(fbm(nx + 5, ny + 5, 4, 2, 0.5));

      const value = Math.min(1, caustic1 + caustic2);

      // Map to blue tones
      const c1 = hexToRgb(colors[0]);
      const c2 = hexToRgb(colors[colors.length - 1]);

      const idx = (y * width + x) * 4;
      data[idx] = c1.r * (1 - value) + c2.r * value;
      data[idx + 1] = c1.g * (1 - value) + c2.g * value;
      data[idx + 2] = c1.b * (1 - value) + c2.b * value;
      data[idx + 3] = 255;
    }
  }

  ctx.putImageData(imageData, 0, 0);
}

function generateSand(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  rng: SeededRandom,
  colors: string[],
  detail: number
) {
  const imageData = ctx.createImageData(width, height);
  const data = imageData.data;

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const nx = x / width;
      const ny = y / height;

      // Dunes/waves
      const dune = fbm(nx * 3, ny * 1, 3, 2, 0.5) * 0.3;

      // Fine grain
      const grain = (Math.random() - 0.5) * 0.1;

      // Ripples
      const ripple = Math.sin(nx * 50 + fbm(nx, ny, 2, 2, 0.5) * 5) * 0.05;

      let value = 0.5 + dune + grain + ripple;
      value = Math.max(0, Math.min(1, value));

      const colorIndex = Math.floor(value * (colors.length - 1));
      const c = hexToRgb(colors[colorIndex]);

      const idx = (y * width + x) * 4;
      data[idx] = c.r;
      data[idx + 1] = c.g;
      data[idx + 2] = c.b;
      data[idx + 3] = 255;
    }
  }

  ctx.putImageData(imageData, 0, 0);
}
