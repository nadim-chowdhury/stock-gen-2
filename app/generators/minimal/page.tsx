"use client";

import { useState, useCallback } from "react";
import {
  GeneratorCanvas,
  BatchGenerator,
  MetadataPanel,
} from "../../components";
import { Select, Slider, Card } from "../../components/ui";
import { SeededRandom, createUniqueSeed } from "../../lib/random";
import { initNoise, fbm } from "../../lib/noise";
import { hexToRgb, hexToRgba } from "../../lib/colors";
import { generateMetadata, StockMetadata } from "../../lib/metadata";

const MINIMAL_TYPES = [
  { value: "clean-gradient", label: "Clean Gradient" },
  { value: "subtle-noise", label: "Subtle Noise" },
  { value: "soft-blur", label: "Soft Blur" },
  { value: "paper-minimal", label: "Paper Texture" },
  { value: "line-accent", label: "Line Accent" },
  { value: "dot-grid", label: "Dot Grid" },
  { value: "corner-accent", label: "Corner Accent" },
  { value: "split-tone", label: "Split Tone" },
  { value: "floating-shapes", label: "Floating Shapes" },
  { value: "wave-line", label: "Wave Line" },
  { value: "circle-frame", label: "Circle Frame" },
  { value: "diagonal-split", label: "Diagonal Split" },
];

const COLOR_PALETTES = [
  { value: "white", label: "Pure White" },
  { value: "cream", label: "Warm Cream" },
  { value: "gray", label: "Cool Gray" },
  { value: "blush", label: "Soft Blush" },
  { value: "sage", label: "Sage Green" },
  { value: "navy", label: "Muted Navy" },
  { value: "taupe", label: "Taupe" },
  { value: "charcoal", label: "Charcoal" },
];

export default function MinimalGenerator() {
  const [minimalType, setMinimalType] = useState("clean-gradient");
  const [colorPalette, setColorPalette] = useState("white");
  const [softness, setSoftness] = useState(80);
  const [accentStrength, setAccentStrength] = useState(30);
  const [metadata, setMetadata] = useState<StockMetadata | null>(null);

  const generate = useCallback(
    (canvas: HTMLCanvasElement) => {
      const ctx = canvas.getContext("2d")!;
      const { width, height } = canvas;
      const seed = createUniqueSeed();
      const rng = new SeededRandom(seed);
      initNoise(seed);

      const colors = getMinimalColors(colorPalette);

      switch (minimalType) {
        case "clean-gradient":
          generateCleanGradient(ctx, width, height, colors, softness, rng);
          break;
        case "subtle-noise":
          generateSubtleNoise(ctx, width, height, colors, softness, rng);
          break;
        case "soft-blur":
          generateSoftBlur(ctx, width, height, colors, softness, rng);
          break;
        case "paper-minimal":
          generatePaperMinimal(ctx, width, height, colors, softness, rng);
          break;
        case "line-accent":
          generateLineAccent(ctx, width, height, colors, accentStrength, rng);
          break;
        case "dot-grid":
          generateDotGrid(ctx, width, height, colors, accentStrength, rng);
          break;
        case "corner-accent":
          generateCornerAccent(ctx, width, height, colors, accentStrength, rng);
          break;
        case "split-tone":
          generateSplitTone(ctx, width, height, colors, softness, rng);
          break;
        case "floating-shapes":
          generateFloatingShapes(
            ctx,
            width,
            height,
            colors,
            accentStrength,
            rng
          );
          break;
        case "wave-line":
          generateWaveLine(ctx, width, height, colors, accentStrength, rng);
          break;
        case "circle-frame":
          generateCircleFrame(ctx, width, height, colors, accentStrength, rng);
          break;
        case "diagonal-split":
          generateDiagonalSplit(ctx, width, height, colors, softness, rng);
          break;
      }

      setMetadata(generateMetadata("abstract", "minimal", minimalType));
    },
    [minimalType, colorPalette, softness, accentStrength]
  );

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-white mb-2">
          Minimal & Clean Generator
        </h1>
        <p className="text-zinc-400">
          Create clean, minimal backgrounds perfect for business, web, and
          presentation use.
        </p>
      </div>
      <div className="grid lg:grid-cols-3 gap-8">
        <div className="lg:col-span-1 space-y-6">
          <Card variant="glass" padding="md">
            <h3 className="text-sm font-semibold text-zinc-300 mb-4">
              Minimal Settings
            </h3>
            <div className="space-y-5">
              <Select
                label="Style"
                options={MINIMAL_TYPES}
                value={minimalType}
                onChange={setMinimalType}
              />
              <Select
                label="Color Palette"
                options={COLOR_PALETTES}
                value={colorPalette}
                onChange={setColorPalette}
              />
              <Slider
                label="Softness"
                value={softness}
                min={20}
                max={100}
                onChange={setSoftness}
                unit="%"
              />
              <Slider
                label="Accent Strength"
                value={accentStrength}
                min={10}
                max={80}
                onChange={setAccentStrength}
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
            <BatchGenerator generate={generate} generatorName="minimal" />
          </Card>
        </div>
      </div>
    </div>
  );
}

function getMinimalColors(palette: string): {
  bg: string;
  accent: string;
  secondary: string;
} {
  const palettes: Record<
    string,
    { bg: string; accent: string; secondary: string }
  > = {
    white: { bg: "#ffffff", accent: "#e5e5e5", secondary: "#f5f5f5" },
    cream: { bg: "#fefcf6", accent: "#e8e4dc", secondary: "#f5f2ea" },
    gray: { bg: "#f8fafc", accent: "#cbd5e1", secondary: "#e2e8f0" },
    blush: { bg: "#fdf2f8", accent: "#fbcfe8", secondary: "#fce7f3" },
    sage: { bg: "#f0fdf4", accent: "#86efac", secondary: "#dcfce7" },
    navy: { bg: "#f8fafc", accent: "#94a3b8", secondary: "#e2e8f0" },
    taupe: { bg: "#fafaf9", accent: "#d6d3d1", secondary: "#e7e5e4" },
    charcoal: { bg: "#18181b", accent: "#3f3f46", secondary: "#27272a" },
  };
  return palettes[palette] || palettes["white"];
}

function generateCleanGradient(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  colors: { bg: string; accent: string; secondary: string },
  softness: number,
  rng: SeededRandom
) {
  const g = ctx.createLinearGradient(0, 0, w, h);
  g.addColorStop(0, colors.bg);
  g.addColorStop(0.5, colors.secondary);
  g.addColorStop(1, colors.bg);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);
}

function generateSubtleNoise(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  colors: { bg: string; accent: string; secondary: string },
  softness: number,
  rng: SeededRandom
) {
  ctx.fillStyle = colors.bg;
  ctx.fillRect(0, 0, w, h);
  const id = ctx.getImageData(0, 0, w, h);
  const amt = ((100 - softness) / 100) * 8;
  for (let i = 0; i < id.data.length; i += 4) {
    const n = (rng.next() - 0.5) * amt;
    id.data[i] = Math.max(0, Math.min(255, id.data[i] + n));
    id.data[i + 1] = Math.max(0, Math.min(255, id.data[i + 1] + n));
    id.data[i + 2] = Math.max(0, Math.min(255, id.data[i + 2] + n));
  }
  ctx.putImageData(id, 0, 0);
}

function generateSoftBlur(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  colors: { bg: string; accent: string; secondary: string },
  softness: number,
  rng: SeededRandom
) {
  ctx.fillStyle = colors.bg;
  ctx.fillRect(0, 0, w, h);
  const count = 3;
  for (let i = 0; i < count; i++) {
    const x = rng.float(w * 0.2, w * 0.8),
      y = rng.float(h * 0.2, h * 0.8);
    const r = rng.float(300, 700);
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, hexToRgba(colors.accent, 0.3));
    g.addColorStop(1, "transparent");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
  }
}

function generatePaperMinimal(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  colors: { bg: string; accent: string; secondary: string },
  softness: number,
  rng: SeededRandom
) {
  ctx.fillStyle = colors.bg;
  ctx.fillRect(0, 0, w, h);
  const id = ctx.getImageData(0, 0, w, h);
  const baseRgb = hexToRgb(colors.bg);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const idx = (y * w + x) * 4;
      const fiber = fbm(x / 50, y / 50, 2) * 3;
      const grain = (rng.next() - 0.5) * 4;
      id.data[idx] = Math.max(0, Math.min(255, baseRgb.r + fiber + grain));
      id.data[idx + 1] = Math.max(0, Math.min(255, baseRgb.g + fiber + grain));
      id.data[idx + 2] = Math.max(0, Math.min(255, baseRgb.b + fiber + grain));
    }
  }
  ctx.putImageData(id, 0, 0);
}

function generateLineAccent(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  colors: { bg: string; accent: string; secondary: string },
  strength: number,
  rng: SeededRandom
) {
  ctx.fillStyle = colors.bg;
  ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = colors.accent;
  ctx.lineWidth = 1 + strength / 20;
  const y = h * rng.float(0.3, 0.7);
  ctx.beginPath();
  ctx.moveTo(w * 0.1, y);
  ctx.lineTo(w * 0.9, y);
  ctx.stroke();
}

function generateDotGrid(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  colors: { bg: string; accent: string; secondary: string },
  strength: number,
  rng: SeededRandom
) {
  ctx.fillStyle = colors.bg;
  ctx.fillRect(0, 0, w, h);
  const spacing = 80 - strength / 2;
  const radius = 2 + strength / 30;
  ctx.fillStyle = hexToRgba(colors.accent, 0.4);
  for (let y = spacing; y < h; y += spacing) {
    for (let x = spacing; x < w; x += spacing) {
      ctx.beginPath();
      ctx.arc(x, y, radius, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

function generateCornerAccent(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  colors: { bg: string; accent: string; secondary: string },
  strength: number,
  rng: SeededRandom
) {
  ctx.fillStyle = colors.bg;
  ctx.fillRect(0, 0, w, h);
  const size = 200 + strength * 5;
  const corner = rng.int(0, 3);
  const positions = [
    [0, 0],
    [w, 0],
    [w, h],
    [0, h],
  ];
  const [cx, cy] = positions[corner];
  const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, size);
  g.addColorStop(0, hexToRgba(colors.accent, 0.4));
  g.addColorStop(1, "transparent");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);
}

function generateSplitTone(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  colors: { bg: string; accent: string; secondary: string },
  softness: number,
  rng: SeededRandom
) {
  const split = rng.float(0.4, 0.6);
  ctx.fillStyle = colors.bg;
  ctx.fillRect(0, 0, w * split, h);
  ctx.fillStyle = colors.secondary;
  ctx.fillRect(w * split, 0, w * (1 - split), h);
}

function generateFloatingShapes(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  colors: { bg: string; accent: string; secondary: string },
  strength: number,
  rng: SeededRandom
) {
  ctx.fillStyle = colors.bg;
  ctx.fillRect(0, 0, w, h);
  const count = 3 + Math.floor(strength / 20);
  for (let i = 0; i < count; i++) {
    const x = rng.float(0, w),
      y = rng.float(0, h);
    const size = rng.float(50, 200);
    ctx.fillStyle = hexToRgba(colors.accent, 0.15);
    ctx.beginPath();
    ctx.arc(x, y, size, 0, Math.PI * 2);
    ctx.fill();
  }
}

function generateWaveLine(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  colors: { bg: string; accent: string; secondary: string },
  strength: number,
  rng: SeededRandom
) {
  ctx.fillStyle = colors.bg;
  ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = colors.accent;
  ctx.lineWidth = 1 + strength / 30;
  ctx.beginPath();
  const baseY = h / 2;
  for (let x = 0; x <= w; x += 10) {
    const y = baseY + Math.sin(x * 0.01) * 30;
    if (x === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.stroke();
}

function generateCircleFrame(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  colors: { bg: string; accent: string; secondary: string },
  strength: number,
  rng: SeededRandom
) {
  ctx.fillStyle = colors.bg;
  ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = colors.accent;
  ctx.lineWidth = 1 + strength / 20;
  ctx.beginPath();
  ctx.arc(w / 2, h / 2, Math.min(w, h) * 0.3, 0, Math.PI * 2);
  ctx.stroke();
}

function generateDiagonalSplit(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  colors: { bg: string; accent: string; secondary: string },
  softness: number,
  rng: SeededRandom
) {
  ctx.fillStyle = colors.bg;
  ctx.fillRect(0, 0, w, h);
  ctx.beginPath();
  ctx.moveTo(0, h);
  ctx.lineTo(w, 0);
  ctx.lineTo(w, h);
  ctx.closePath();
  ctx.fillStyle = colors.secondary;
  ctx.fill();
}
