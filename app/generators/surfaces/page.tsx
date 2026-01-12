"use client";

import { useState, useCallback } from "react";
import {
  GeneratorCanvas,
  BatchGenerator,
  MetadataPanel,
} from "../../components";
import { Select, Slider, Card } from "../../components/ui";
import { SeededRandom, createUniqueSeed } from "../../lib/random";
import { initNoise, fbm, worley } from "../../lib/noise";
import { hexToRgb, hexToRgba } from "../../lib/colors";
import { generateMetadata, StockMetadata } from "../../lib/metadata";

const SURFACE_TYPES = [
  { value: "brushed-metal", label: "Brushed Metal" },
  { value: "polished-metal", label: "Polished Metal" },
  { value: "carbon-fiber", label: "Carbon Fiber" },
  { value: "plastic", label: "Matte Plastic" },
  { value: "glass", label: "Glass Surface" },
  { value: "ceramic", label: "Ceramic" },
  { value: "concrete", label: "Smooth Concrete" },
  { value: "terrazzo", label: "Terrazzo" },
  { value: "cork", label: "Cork" },
  { value: "rubber", label: "Rubber" },
  { value: "woven", label: "Woven Fabric" },
  { value: "canvas", label: "Canvas Texture" },
];

const COLOR_OPTIONS = [
  { value: "silver", label: "Silver" },
  { value: "gold", label: "Gold" },
  { value: "copper", label: "Copper" },
  { value: "black", label: "Black" },
  { value: "white", label: "White" },
  { value: "blue", label: "Blue" },
  { value: "red", label: "Red" },
  { value: "green", label: "Green" },
];

export default function SurfacesGenerator() {
  const [surfaceType, setSurfaceType] = useState("brushed-metal");
  const [colorOption, setColorOption] = useState("silver");
  const [roughness, setRoughness] = useState(50);
  const [reflectivity, setReflectivity] = useState(50);
  const [metadata, setMetadata] = useState<StockMetadata | null>(null);

  const generate = useCallback(
    (canvas: HTMLCanvasElement) => {
      const ctx = canvas.getContext("2d")!;
      const { width, height } = canvas;
      const seed = createUniqueSeed();
      const rng = new SeededRandom(seed);
      initNoise(seed);

      const colors = getSurfaceColors(colorOption);

      switch (surfaceType) {
        case "brushed-metal":
          generateBrushedMetal(
            ctx,
            width,
            height,
            colors,
            roughness,
            reflectivity,
            rng
          );
          break;
        case "polished-metal":
          generatePolishedMetal(
            ctx,
            width,
            height,
            colors,
            roughness,
            reflectivity,
            rng
          );
          break;
        case "carbon-fiber":
          generateCarbonFiber(ctx, width, height, colors, roughness, rng);
          break;
        case "plastic":
          generatePlastic(ctx, width, height, colors, roughness, rng);
          break;
        case "glass":
          generateGlass(
            ctx,
            width,
            height,
            colors,
            roughness,
            reflectivity,
            rng
          );
          break;
        case "ceramic":
          generateCeramic(ctx, width, height, colors, roughness, rng);
          break;
        case "concrete":
          generateConcrete(ctx, width, height, colors, roughness, rng);
          break;
        case "terrazzo":
          generateTerrazzo(ctx, width, height, colors, roughness, rng);
          break;
        case "cork":
          generateCork(ctx, width, height, colors, roughness, rng);
          break;
        case "rubber":
          generateRubber(ctx, width, height, colors, roughness, rng);
          break;
        case "woven":
          generateWoven(ctx, width, height, colors, roughness, rng);
          break;
        case "canvas":
          generateCanvasTexture(ctx, width, height, colors, roughness, rng);
          break;
      }

      setMetadata(
        generateMetadata("textures", colorOption, surfaceType + " surface")
      );
    },
    [surfaceType, colorOption, roughness, reflectivity]
  );

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-white mb-2">
          Surface Materials Generator
        </h1>
        <p className="text-zinc-400">
          Create realistic surfaces: metals, plastics, glass, ceramics, and
          industrial materials.
        </p>
      </div>
      <div className="grid lg:grid-cols-3 gap-8">
        <div className="lg:col-span-1 space-y-6">
          <Card variant="glass" padding="md">
            <h3 className="text-sm font-semibold text-zinc-300 mb-4">
              Surface Settings
            </h3>
            <div className="space-y-5">
              <Select
                label="Surface Type"
                options={SURFACE_TYPES}
                value={surfaceType}
                onChange={setSurfaceType}
              />
              <Select
                label="Color"
                options={COLOR_OPTIONS}
                value={colorOption}
                onChange={setColorOption}
              />
              <Slider
                label="Roughness"
                value={roughness}
                min={10}
                max={100}
                onChange={setRoughness}
                unit="%"
              />
              <Slider
                label="Reflectivity"
                value={reflectivity}
                min={10}
                max={100}
                onChange={setReflectivity}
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
            <BatchGenerator generate={generate} generatorName="surface" />
          </Card>
        </div>
      </div>
    </div>
  );
}

function getSurfaceColors(option: string): {
  base: string;
  highlight: string;
  shadow: string;
} {
  const colors: Record<
    string,
    { base: string; highlight: string; shadow: string }
  > = {
    silver: { base: "#a8a8a8", highlight: "#e8e8e8", shadow: "#5a5a5a" },
    gold: { base: "#d4a750", highlight: "#f5d98a", shadow: "#8b6914" },
    copper: { base: "#b87333", highlight: "#daa06d", shadow: "#6b4423" },
    black: { base: "#2a2a2a", highlight: "#4a4a4a", shadow: "#0a0a0a" },
    white: { base: "#f0f0f0", highlight: "#ffffff", shadow: "#c0c0c0" },
    blue: { base: "#4a6fa5", highlight: "#7a9fd5", shadow: "#2a4f75" },
    red: { base: "#a54a4a", highlight: "#d57a7a", shadow: "#752a2a" },
    green: { base: "#4a8b6a", highlight: "#7abb9a", shadow: "#2a5b4a" },
  };
  return colors[option] || colors["silver"];
}

function generateBrushedMetal(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  colors: { base: string; highlight: string; shadow: string },
  roughness: number,
  reflectivity: number,
  rng: SeededRandom
) {
  const id = ctx.createImageData(w, h);
  const base = hexToRgb(colors.base);
  const highlight = hexToRgb(colors.highlight);
  const shadow = hexToRgb(colors.shadow);

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const idx = (y * w + x) * 4;
      const brushNoise = fbm(x * 0.1, y * 0.001, 3) * (roughness / 50);
      const lineNoise = (rng.next() - 0.5) * (roughness / 100) * 30;
      const value = 0.5 + brushNoise * 0.3 + lineNoise / 255;

      id.data[idx] =
        base.r +
        (value > 0.5 ? highlight.r - base.r : shadow.r - base.r) *
          Math.abs(value - 0.5) *
          2;
      id.data[idx + 1] =
        base.g +
        (value > 0.5 ? highlight.g - base.g : shadow.g - base.g) *
          Math.abs(value - 0.5) *
          2;
      id.data[idx + 2] =
        base.b +
        (value > 0.5 ? highlight.b - base.b : shadow.b - base.b) *
          Math.abs(value - 0.5) *
          2;
      id.data[idx + 3] = 255;
    }
  }
  ctx.putImageData(id, 0, 0);

  if (reflectivity > 30) addHighlightStreak(ctx, w, h, reflectivity, rng);
}

function addHighlightStreak(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  reflectivity: number,
  rng: SeededRandom
) {
  const x = rng.float(w * 0.2, w * 0.8);
  const g = ctx.createLinearGradient(x - 200, 0, x + 200, 0);
  g.addColorStop(0, "transparent");
  g.addColorStop(0.5, hexToRgba("#ffffff", reflectivity / 200));
  g.addColorStop(1, "transparent");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);
}

function generatePolishedMetal(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  colors: { base: string; highlight: string; shadow: string },
  roughness: number,
  reflectivity: number,
  rng: SeededRandom
) {
  const g = ctx.createLinearGradient(0, 0, w, h);
  g.addColorStop(0, colors.shadow);
  g.addColorStop(0.3, colors.base);
  g.addColorStop(0.5, colors.highlight);
  g.addColorStop(0.7, colors.base);
  g.addColorStop(1, colors.shadow);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);

  // Subtle noise
  const id = ctx.getImageData(0, 0, w, h);
  const amt = (roughness / 100) * 5;
  for (let i = 0; i < id.data.length; i += 4) {
    const n = (rng.next() - 0.5) * amt;
    id.data[i] += n;
    id.data[i + 1] += n;
    id.data[i + 2] += n;
  }
  ctx.putImageData(id, 0, 0);
}

function generateCarbonFiber(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  colors: { base: string; highlight: string; shadow: string },
  roughness: number,
  rng: SeededRandom
) {
  ctx.fillStyle = colors.shadow;
  ctx.fillRect(0, 0, w, h);

  const size = 8;
  for (let y = 0; y < h; y += size) {
    for (let x = 0; x < w; x += size * 2) {
      const ox = (Math.floor(y / size) % 2) * size;
      ctx.fillStyle =
        (x + y) % (size * 4) < size * 2 ? colors.base : colors.shadow;
      ctx.fillRect(x + ox, y, size, size);
    }
  }

  // Add sheen
  const g = ctx.createLinearGradient(0, 0, w, h);
  g.addColorStop(0, "transparent");
  g.addColorStop(0.4, hexToRgba(colors.highlight, 0.1));
  g.addColorStop(0.6, hexToRgba(colors.highlight, 0.1));
  g.addColorStop(1, "transparent");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);
}

function generatePlastic(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  colors: { base: string; highlight: string; shadow: string },
  roughness: number,
  rng: SeededRandom
) {
  ctx.fillStyle = colors.base;
  ctx.fillRect(0, 0, w, h);

  const id = ctx.getImageData(0, 0, w, h);
  const base = hexToRgb(colors.base);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const idx = (y * w + x) * 4;
      const noise = fbm(x / 200, y / 200, 3) * (roughness / 100) * 10;
      id.data[idx] = Math.min(255, base.r + noise);
      id.data[idx + 1] = Math.min(255, base.g + noise);
      id.data[idx + 2] = Math.min(255, base.b + noise);
    }
  }
  ctx.putImageData(id, 0, 0);
}

function generateGlass(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  colors: { base: string; highlight: string; shadow: string },
  roughness: number,
  reflectivity: number,
  rng: SeededRandom
) {
  const g = ctx.createLinearGradient(0, 0, 0, h);
  g.addColorStop(0, hexToRgba(colors.base, 0.9));
  g.addColorStop(0.3, hexToRgba(colors.highlight, 0.95));
  g.addColorStop(0.5, hexToRgba(colors.base, 0.85));
  g.addColorStop(1, hexToRgba(colors.shadow, 0.9));
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);

  // Reflection
  const reflectG = ctx.createLinearGradient(0, 0, w * 0.5, h * 0.3);
  reflectG.addColorStop(0, hexToRgba("#ffffff", reflectivity / 150));
  reflectG.addColorStop(1, "transparent");
  ctx.fillStyle = reflectG;
  ctx.fillRect(0, 0, w, h);
}

function generateCeramic(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  colors: { base: string; highlight: string; shadow: string },
  roughness: number,
  rng: SeededRandom
) {
  ctx.fillStyle = colors.base;
  ctx.fillRect(0, 0, w, h);

  const id = ctx.getImageData(0, 0, w, h);
  const base = hexToRgb(colors.base);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const idx = (y * w + x) * 4;
      const craze = worley(x / 300, y / 300, 5) * (roughness / 100) * 20;
      id.data[idx] = Math.min(255, base.r + craze);
      id.data[idx + 1] = Math.min(255, base.g + craze);
      id.data[idx + 2] = Math.min(255, base.b + craze);
    }
  }
  ctx.putImageData(id, 0, 0);
}

function generateConcrete(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  colors: { base: string; highlight: string; shadow: string },
  roughness: number,
  rng: SeededRandom
) {
  const id = ctx.createImageData(w, h);
  const base = hexToRgb(colors.base);

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const idx = (y * w + x) * 4;
      const noise1 = fbm(x / 100, y / 100, 4) * 20;
      const noise2 = (rng.next() - 0.5) * (roughness / 100) * 15;
      const v = noise1 + noise2;
      id.data[idx] = Math.max(0, Math.min(255, base.r + v));
      id.data[idx + 1] = Math.max(0, Math.min(255, base.g + v));
      id.data[idx + 2] = Math.max(0, Math.min(255, base.b + v));
      id.data[idx + 3] = 255;
    }
  }
  ctx.putImageData(id, 0, 0);
}

function generateTerrazzo(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  colors: { base: string; highlight: string; shadow: string },
  roughness: number,
  rng: SeededRandom
) {
  ctx.fillStyle = colors.base;
  ctx.fillRect(0, 0, w, h);

  const chipColors = ["#d4a574", "#8b7355", "#a0522d", "#ffffff", "#2f4f4f"];
  const count = 500 + roughness * 10;

  for (let i = 0; i < count; i++) {
    const x = rng.float(0, w),
      y = rng.float(0, h);
    const size = rng.float(5, 25);
    const sides = rng.int(3, 7);

    ctx.beginPath();
    for (let j = 0; j <= sides; j++) {
      const angle = (j / sides) * Math.PI * 2 + rng.float(0, 0.3);
      const r = size * (0.7 + rng.float(0, 0.3));
      const px = x + Math.cos(angle) * r;
      const py = y + Math.sin(angle) * r;
      if (j === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fillStyle = rng.pick(chipColors);
    ctx.fill();
  }
}

function generateCork(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  colors: { base: string; highlight: string; shadow: string },
  roughness: number,
  rng: SeededRandom
) {
  const id = ctx.createImageData(w, h);
  const corkColors = [
    hexToRgb("#d4a574"),
    hexToRgb("#c4956a"),
    hexToRgb("#b48560"),
  ];

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const idx = (y * w + x) * 4;
      const cell = worley(x / 30, y / 30, 10);
      const noise = fbm(x / 50, y / 50, 3) * 0.3;
      const colorIdx = Math.floor((cell + noise) * 3) % 3;
      const c = corkColors[colorIdx];
      const variation = (rng.next() - 0.5) * (roughness / 100) * 20;
      id.data[idx] = Math.max(0, Math.min(255, c.r + variation));
      id.data[idx + 1] = Math.max(0, Math.min(255, c.g + variation));
      id.data[idx + 2] = Math.max(0, Math.min(255, c.b + variation));
      id.data[idx + 3] = 255;
    }
  }
  ctx.putImageData(id, 0, 0);
}

function generateRubber(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  colors: { base: string; highlight: string; shadow: string },
  roughness: number,
  rng: SeededRandom
) {
  ctx.fillStyle = colors.base;
  ctx.fillRect(0, 0, w, h);

  // Dimple pattern
  const spacing = 20;
  ctx.fillStyle = colors.shadow;
  for (let y = 0; y < h + spacing; y += spacing) {
    for (let x = 0; x < w + spacing; x += spacing) {
      const ox = ((Math.floor(y / spacing) % 2) * spacing) / 2;
      ctx.beginPath();
      ctx.arc(x + ox, y, 3 + roughness / 30, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

function generateWoven(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  colors: { base: string; highlight: string; shadow: string },
  roughness: number,
  rng: SeededRandom
) {
  const size = 10;
  for (let y = 0; y < h; y += size) {
    for (let x = 0; x < w; x += size) {
      const isOver = (Math.floor(x / size) + Math.floor(y / size)) % 2 === 0;
      ctx.fillStyle = isOver ? colors.base : colors.shadow;
      ctx.fillRect(x, y, size - 1, size - 1);
    }
  }

  const id = ctx.getImageData(0, 0, w, h);
  const amt = (roughness / 100) * 10;
  for (let i = 0; i < id.data.length; i += 4) {
    const n = (rng.next() - 0.5) * amt;
    id.data[i] += n;
    id.data[i + 1] += n;
    id.data[i + 2] += n;
  }
  ctx.putImageData(id, 0, 0);
}

function generateCanvasTexture(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  colors: { base: string; highlight: string; shadow: string },
  roughness: number,
  rng: SeededRandom
) {
  const id = ctx.createImageData(w, h);
  const base = hexToRgb(colors.base);

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const idx = (y * w + x) * 4;
      const weaveX = Math.sin(x * 0.5) * 5;
      const weaveY = Math.sin(y * 0.5) * 5;
      const noise = (rng.next() - 0.5) * (roughness / 100) * 15;
      const v = weaveX + weaveY + noise;
      id.data[idx] = Math.max(0, Math.min(255, base.r + v));
      id.data[idx + 1] = Math.max(0, Math.min(255, base.g + v));
      id.data[idx + 2] = Math.max(0, Math.min(255, base.b + v));
      id.data[idx + 3] = 255;
    }
  }
  ctx.putImageData(id, 0, 0);
}
