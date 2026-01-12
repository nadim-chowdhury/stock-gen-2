"use client";

import { useState, useCallback } from "react";
import {
  GeneratorCanvas,
  BatchGenerator,
  MetadataPanel,
} from "../../components";
import { Select, Slider, Card } from "../../components/ui";
import { SeededRandom, createUniqueSeed } from "../../lib/random";
import { initNoise, fbm, perlin2D, worley, domainWarp } from "../../lib/noise";
import { PALETTES, hexToRgb, hexToRgba } from "../../lib/colors";
import { generateMetadata, StockMetadata } from "../../lib/metadata";

const BACKGROUND_TYPES = [
  { value: "gradient-blur", label: "Gradient Blur" },
  { value: "mesh-gradient", label: "Mesh Gradient" },
  { value: "soft-clouds", label: "Soft Clouds" },
  { value: "bokeh", label: "Bokeh Blur" },
  { value: "paper-texture", label: "Paper Texture" },
  { value: "fabric-texture", label: "Fabric Texture" },
  { value: "noise-gradient", label: "Noise Gradient" },
  { value: "watercolor-bg", label: "Watercolor Background" },
  { value: "light-leak", label: "Light Leak" },
  { value: "dust-particles", label: "Dust & Particles" },
  { value: "film-grain", label: "Film Grain" },
  { value: "smooth-waves", label: "Smooth Waves" },
];

const COLOR_THEMES = [
  { value: "neutral", label: "Neutral / Gray" },
  { value: "warm", label: "Warm Tones" },
  { value: "cool", label: "Cool Tones" },
  { value: "pastel", label: "Pastel Soft" },
  { value: "dark", label: "Dark Mode" },
  { value: "light", label: "Light / White" },
  { value: "earth", label: "Earth Tones" },
  { value: "sunset", label: "Sunset" },
  { value: "ocean", label: "Ocean Blue" },
  { value: "forest", label: "Forest Green" },
];

export default function BackgroundsGenerator() {
  const [backgroundType, setBackgroundType] = useState("gradient-blur");
  const [colorTheme, setColorTheme] = useState("neutral");
  const [softness, setSoftness] = useState(70);
  const [vibrancy, setVibrancy] = useState(50);
  const [metadata, setMetadata] = useState<StockMetadata | null>(null);

  const generate = useCallback(
    (canvas: HTMLCanvasElement) => {
      const ctx = canvas.getContext("2d")!;
      const { width, height } = canvas;

      const seed = createUniqueSeed();
      const rng = new SeededRandom(seed);
      initNoise(seed);

      const colors = getThemeColors(colorTheme, rng, vibrancy);

      switch (backgroundType) {
        case "gradient-blur":
          generateGradientBlur(ctx, width, height, rng, colors, softness);
          break;
        case "mesh-gradient":
          generateMeshGradient(ctx, width, height, rng, colors, softness);
          break;
        case "soft-clouds":
          generateSoftClouds(ctx, width, height, rng, colors, softness);
          break;
        case "bokeh":
          generateBokehBackground(ctx, width, height, rng, colors, softness);
          break;
        case "paper-texture":
          generatePaperBackground(ctx, width, height, rng, colors, softness);
          break;
        case "fabric-texture":
          generateFabricBackground(ctx, width, height, rng, colors, softness);
          break;
        case "noise-gradient":
          generateNoiseGradient(ctx, width, height, rng, colors, softness);
          break;
        case "watercolor-bg":
          generateWatercolorBackground(
            ctx,
            width,
            height,
            rng,
            colors,
            softness
          );
          break;
        case "light-leak":
          generateLightLeak(
            ctx,
            width,
            height,
            rng,
            colors,
            softness,
            vibrancy
          );
          break;
        case "dust-particles":
          generateDustParticles(ctx, width, height, rng, colors, softness);
          break;
        case "film-grain":
          generateFilmGrain(ctx, width, height, rng, colors, softness);
          break;
        case "smooth-waves":
          generateSmoothWaves(ctx, width, height, rng, colors, softness);
          break;
      }

      setMetadata(
        generateMetadata("abstract", colorTheme, backgroundType + " background")
      );
    },
    [backgroundType, colorTheme, softness, vibrancy]
  );

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-white mb-2">
          Background Generator
        </h1>
        <p className="text-zinc-400">
          Create versatile backgrounds: gradients, textures, bokeh, and
          atmospheric effects.
        </p>
      </div>

      <div className="grid lg:grid-cols-3 gap-8">
        <div className="lg:col-span-1 space-y-6">
          <Card variant="glass" padding="md">
            <h3 className="text-sm font-semibold text-zinc-300 mb-4">
              Background Settings
            </h3>

            <div className="space-y-5">
              <Select
                label="Background Type"
                options={BACKGROUND_TYPES}
                value={backgroundType}
                onChange={setBackgroundType}
              />

              <Select
                label="Color Theme"
                options={COLOR_THEMES}
                value={colorTheme}
                onChange={setColorTheme}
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
                label="Vibrancy"
                value={vibrancy}
                min={20}
                max={100}
                onChange={setVibrancy}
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
            <BatchGenerator generate={generate} generatorName="background" />
          </Card>
        </div>
      </div>
    </div>
  );
}

function getThemeColors(
  theme: string,
  rng: SeededRandom,
  vibrancy: number
): string[] {
  const satMod = vibrancy / 50;

  const themes: Record<string, string[]> = {
    neutral: ["#f5f5f5", "#e5e5e5", "#d4d4d4", "#a3a3a3", "#737373"],
    warm: ["#fef3c7", "#fcd34d", "#f59e0b", "#ea580c", "#dc2626"],
    cool: ["#f0f9ff", "#bae6fd", "#7dd3fc", "#38bdf8", "#0ea5e9"],
    pastel: ["#fdf2f8", "#fce7f3", "#fbcfe8", "#e9d5ff", "#ddd6fe"],
    dark: ["#18181b", "#27272a", "#3f3f46", "#52525b", "#71717a"],
    light: ["#ffffff", "#fafafa", "#f5f5f5", "#e5e5e5", "#d4d4d4"],
    earth: ["#fef3c7", "#d4a574", "#a16207", "#713f12", "#422006"],
    sunset: ["#fef3c7", "#fcd34d", "#fb923c", "#f87171", "#e11d48"],
    ocean: ["#f0f9ff", "#bae6fd", "#0ea5e9", "#0369a1", "#075985"],
    forest: ["#f0fdf4", "#bbf7d0", "#4ade80", "#16a34a", "#166534"],
  };

  const colors = themes[theme] || themes["neutral"];

  // Add slight random variation for uniqueness
  return colors.map((color) => {
    const rgb = hexToRgb(color);
    const variation = rng.float(-5, 5);
    return rgbToHex(
      Math.max(0, Math.min(255, rgb.r + variation)),
      Math.max(0, Math.min(255, rgb.g + variation)),
      Math.max(0, Math.min(255, rgb.b + variation))
    );
  });
}

function rgbToHex(r: number, g: number, b: number): string {
  return (
    "#" +
    [r, g, b].map((x) => Math.round(x).toString(16).padStart(2, "0")).join("")
  );
}

function generateGradientBlur(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  rng: SeededRandom,
  colors: string[],
  softness: number
) {
  // Base gradient
  const angle = rng.float(0, Math.PI * 2);
  const x1 = width / 2 + Math.cos(angle) * width;
  const y1 = height / 2 + Math.sin(angle) * height;
  const x2 = width / 2 - Math.cos(angle) * width;
  const y2 = height / 2 - Math.sin(angle) * height;

  const gradient = ctx.createLinearGradient(x1, y1, x2, y2);

  colors.forEach((color, i) => {
    gradient.addColorStop(i / (colors.length - 1), color);
  });

  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, width, height);

  // Add soft blur circles for depth
  const circleCount = 5 + Math.floor(softness / 15);

  for (let i = 0; i < circleCount; i++) {
    const cx = rng.float(0, width);
    const cy = rng.float(0, height);
    const radius = rng.float(200, 600) * (softness / 50);
    const color = rng.pick(colors);

    const circleGradient = ctx.createRadialGradient(cx, cy, 0, cx, cy, radius);
    circleGradient.addColorStop(0, hexToRgba(color, 0.4));
    circleGradient.addColorStop(0.5, hexToRgba(color, 0.2));
    circleGradient.addColorStop(1, "transparent");

    ctx.fillStyle = circleGradient;
    ctx.fillRect(0, 0, width, height);
  }

  // Subtle grain
  addSubtleGrain(ctx, width, height, rng, 0.02);
}

function generateMeshGradient(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  rng: SeededRandom,
  colors: string[],
  softness: number
) {
  // Base color
  ctx.fillStyle = colors[0];
  ctx.fillRect(0, 0, width, height);

  // Mesh points with gradient blobs
  const pointCount = 5 + Math.floor(softness / 20);

  for (let i = 0; i < pointCount; i++) {
    const x = rng.float(0, width);
    const y = rng.float(0, height);
    const radius = rng.float(400, 1000);
    const color = rng.pick(colors.slice(1));

    const gradient = ctx.createRadialGradient(x, y, 0, x, y, radius);
    gradient.addColorStop(0, hexToRgba(color, 0.8));
    gradient.addColorStop(0.4, hexToRgba(color, 0.4));
    gradient.addColorStop(1, "transparent");

    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, width, height);
  }

  addSubtleGrain(ctx, width, height, rng, 0.015);
}

function generateSoftClouds(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  rng: SeededRandom,
  colors: string[],
  softness: number
) {
  // Background gradient
  const bgGradient = ctx.createLinearGradient(0, 0, 0, height);
  bgGradient.addColorStop(0, colors[0]);
  bgGradient.addColorStop(1, colors[1]);
  ctx.fillStyle = bgGradient;
  ctx.fillRect(0, 0, width, height);

  // Cloud layers using noise
  const imageData = ctx.getImageData(0, 0, width, height);
  const data = imageData.data;

  const scale = 3 + (100 - softness) / 15;
  const cloudColor = hexToRgb(colors[colors.length - 1]);

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const nx = (x / width) * scale;
      const ny = (y / height) * scale;

      let noise = fbm(nx, ny, 5, 2, 0.5);
      noise = (noise + 1) / 2;
      noise = Math.pow(noise, 1.5 - softness / 100);

      if (noise > 0.3) {
        const alpha = (noise - 0.3) * 0.8;
        const idx = (y * width + x) * 4;

        data[idx] = data[idx] * (1 - alpha) + cloudColor.r * alpha;
        data[idx + 1] = data[idx + 1] * (1 - alpha) + cloudColor.g * alpha;
        data[idx + 2] = data[idx + 2] * (1 - alpha) + cloudColor.b * alpha;
      }
    }
  }

  ctx.putImageData(imageData, 0, 0);
}

function generateBokehBackground(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  rng: SeededRandom,
  colors: string[],
  softness: number
) {
  // Gradient background
  const gradient = ctx.createRadialGradient(
    width / 2,
    height / 2,
    0,
    width / 2,
    height / 2,
    width
  );
  gradient.addColorStop(0, colors[0]);
  gradient.addColorStop(1, colors[1] || colors[0]);
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, width, height);

  // Bokeh circles
  const circleCount = 40 + Math.floor(softness);

  for (let i = 0; i < circleCount; i++) {
    const x = rng.float(0, width);
    const y = rng.float(0, height);
    const radius = rng.float(30, 200) * (softness / 50);
    const color = rng.pick(colors.slice(1));
    const alpha = rng.float(0.05, 0.2);

    const bokehGradient = ctx.createRadialGradient(x, y, 0, x, y, radius);
    bokehGradient.addColorStop(0, hexToRgba(color, alpha * 0.3));
    bokehGradient.addColorStop(0.7, hexToRgba(color, alpha));
    bokehGradient.addColorStop(0.9, hexToRgba(color, alpha * 0.5));
    bokehGradient.addColorStop(1, "transparent");

    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.fillStyle = bokehGradient;
    ctx.fill();
  }
}

function generatePaperBackground(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  rng: SeededRandom,
  colors: string[],
  softness: number
) {
  // Base color
  ctx.fillStyle = colors[0];
  ctx.fillRect(0, 0, width, height);

  const imageData = ctx.getImageData(0, 0, width, height);
  const data = imageData.data;
  const baseColor = hexToRgb(colors[0]);

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const idx = (y * width + x) * 4;

      // Paper fiber texture
      const fiber = fbm(x / 30, y / 30, 3);
      const grain = (rng.next() - 0.5) * 15;
      const variation = fbm(x / 200, y / 200, 2) * 10;

      const intensity = fiber * 8 + grain + variation;

      data[idx] = Math.max(0, Math.min(255, baseColor.r + intensity));
      data[idx + 1] = Math.max(0, Math.min(255, baseColor.g + intensity));
      data[idx + 2] = Math.max(0, Math.min(255, baseColor.b + intensity));
    }
  }

  ctx.putImageData(imageData, 0, 0);

  // Subtle vignette
  if (softness > 50) {
    const vignette = ctx.createRadialGradient(
      width / 2,
      height / 2,
      0,
      width / 2,
      height / 2,
      Math.max(width, height) * 0.7
    );
    vignette.addColorStop(0, "transparent");
    vignette.addColorStop(1, hexToRgba(colors[colors.length - 1], 0.15));
    ctx.fillStyle = vignette;
    ctx.fillRect(0, 0, width, height);
  }
}

function generateFabricBackground(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  rng: SeededRandom,
  colors: string[],
  softness: number
) {
  const imageData = ctx.createImageData(width, height);
  const data = imageData.data;

  const baseColor = hexToRgb(colors[Math.floor(colors.length / 2)]);
  const weaveSize = 4;

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const idx = (y * width + x) * 4;

      // Weave pattern
      const cellX = Math.floor(x / weaveSize);
      const cellY = Math.floor(y / weaveSize);
      const isWarp = (cellX + cellY) % 2 === 0;

      // Thread variation
      const threadNoise = fbm(x / 50, y / 50, 2) * 15;
      const fineNoise = (rng.next() - 0.5) * 5;

      const variation = (isWarp ? 5 : -5) + threadNoise + fineNoise;

      data[idx] = Math.max(0, Math.min(255, baseColor.r + variation));
      data[idx + 1] = Math.max(0, Math.min(255, baseColor.g + variation));
      data[idx + 2] = Math.max(0, Math.min(255, baseColor.b + variation));
      data[idx + 3] = 255;
    }
  }

  ctx.putImageData(imageData, 0, 0);
}

function generateNoiseGradient(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  rng: SeededRandom,
  colors: string[],
  softness: number
) {
  const imageData = ctx.createImageData(width, height);
  const data = imageData.data;

  const scale = 4 + (100 - softness) / 10;

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const idx = (y * width + x) * 4;

      // Position-based gradient
      const gradientValue = (x / width + y / height) / 2;

      // Add noise
      const noise = fbm((x / width) * scale, (y / height) * scale, 4) * 0.3;
      const value = Math.max(0, Math.min(1, gradientValue + noise));

      // Map to colors
      const colorIndex = Math.floor(value * (colors.length - 1));
      const blend = (value * (colors.length - 1)) % 1;

      const c1 = hexToRgb(colors[colorIndex]);
      const c2 = hexToRgb(colors[Math.min(colorIndex + 1, colors.length - 1)]);

      data[idx] = c1.r * (1 - blend) + c2.r * blend;
      data[idx + 1] = c1.g * (1 - blend) + c2.g * blend;
      data[idx + 2] = c1.b * (1 - blend) + c2.b * blend;
      data[idx + 3] = 255;
    }
  }

  ctx.putImageData(imageData, 0, 0);
  addSubtleGrain(ctx, width, height, rng, 0.015);
}

function generateWatercolorBackground(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  rng: SeededRandom,
  colors: string[],
  softness: number
) {
  // Light base
  ctx.fillStyle = colors[0];
  ctx.fillRect(0, 0, width, height);

  // Watercolor washes
  const washCount = 8 + Math.floor(softness / 10);

  for (let w = 0; w < washCount; w++) {
    const cx = rng.float(0, width);
    const cy = rng.float(0, height);
    const size = rng.float(400, 1200);
    const color = rng.pick(colors.slice(1));

    // Multiple overlapping blobs for watercolor effect
    for (let layer = 0; layer < 3; layer++) {
      ctx.beginPath();

      const points = 15;
      for (let i = 0; i <= points; i++) {
        const angle = (i / points) * Math.PI * 2;
        const r = size * (0.5 + rng.float(0, 0.5));
        const noise =
          fbm(Math.cos(angle) + layer, Math.sin(angle) + layer, 3) * size * 0.3;

        const px = cx + Math.cos(angle) * (r + noise);
        const py = cy + Math.sin(angle) * (r + noise);

        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }

      ctx.closePath();
      ctx.fillStyle = hexToRgba(color, 0.08 - layer * 0.02);
      ctx.fill();
    }
  }

  addSubtleGrain(ctx, width, height, rng, 0.02);
}

function generateLightLeak(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  rng: SeededRandom,
  colors: string[],
  softness: number,
  vibrancy: number
) {
  // Dark base
  ctx.fillStyle = colors[0];
  ctx.fillRect(0, 0, width, height);

  // Light leaks
  const leakCount = 3 + Math.floor(vibrancy / 25);
  const warmColors = ["#fcd34d", "#fb923c", "#f87171", "#e879f9", "#60a5fa"];

  for (let i = 0; i < leakCount; i++) {
    const x = rng.float(-width * 0.3, width * 1.3);
    const y = rng.float(-height * 0.3, height * 1.3);
    const size = rng.float(400, 1000);
    const color = rng.pick(warmColors);

    const gradient = ctx.createRadialGradient(x, y, 0, x, y, size);
    gradient.addColorStop(0, hexToRgba(color, 0.6 * (vibrancy / 50)));
    gradient.addColorStop(0.3, hexToRgba(color, 0.3 * (vibrancy / 50)));
    gradient.addColorStop(1, "transparent");

    ctx.globalCompositeOperation = "screen";
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, width, height);
  }

  ctx.globalCompositeOperation = "source-over";
  addSubtleGrain(ctx, width, height, rng, 0.03);
}

function generateDustParticles(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  rng: SeededRandom,
  colors: string[],
  softness: number
) {
  // Gradient background
  const gradient = ctx.createLinearGradient(0, 0, 0, height);
  gradient.addColorStop(0, colors[0]);
  gradient.addColorStop(1, colors[1] || colors[0]);
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, width, height);

  // Particles
  const particleCount = 200 + Math.floor(softness * 3);

  for (let i = 0; i < particleCount; i++) {
    const x = rng.float(0, width);
    const y = rng.float(0, height);
    const size = rng.float(1, 4);
    const alpha = rng.float(0.1, 0.5);

    ctx.beginPath();
    ctx.arc(x, y, size, 0, Math.PI * 2);
    ctx.fillStyle = hexToRgba(colors[colors.length - 1], alpha);
    ctx.fill();
  }

  // Soft light rays
  for (let i = 0; i < 3; i++) {
    const rayX = rng.float(0, width);
    const rayWidth = rng.float(100, 300);

    const rayGradient = ctx.createLinearGradient(
      rayX - rayWidth,
      0,
      rayX + rayWidth,
      0
    );
    rayGradient.addColorStop(0, "transparent");
    rayGradient.addColorStop(0.5, hexToRgba(colors[colors.length - 1], 0.1));
    rayGradient.addColorStop(1, "transparent");

    ctx.fillStyle = rayGradient;
    ctx.fillRect(0, 0, width, height);
  }
}

function generateFilmGrain(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  rng: SeededRandom,
  colors: string[],
  softness: number
) {
  // Base gradient
  const gradient = ctx.createLinearGradient(0, 0, width, height);
  colors.forEach((color, i) => {
    gradient.addColorStop(i / (colors.length - 1), color);
  });
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, width, height);

  // Heavy film grain
  const imageData = ctx.getImageData(0, 0, width, height);
  const data = imageData.data;

  const grainIntensity = 0.05 + (100 - softness) / 500;

  for (let i = 0; i < data.length; i += 4) {
    const noise = (rng.next() - 0.5) * grainIntensity * 255;
    data[i] = Math.max(0, Math.min(255, data[i] + noise));
    data[i + 1] = Math.max(0, Math.min(255, data[i + 1] + noise));
    data[i + 2] = Math.max(0, Math.min(255, data[i + 2] + noise));
  }

  ctx.putImageData(imageData, 0, 0);

  // Vignette
  const vignette = ctx.createRadialGradient(
    width / 2,
    height / 2,
    0,
    width / 2,
    height / 2,
    Math.max(width, height) * 0.7
  );
  vignette.addColorStop(0, "transparent");
  vignette.addColorStop(1, "rgba(0,0,0,0.3)");
  ctx.fillStyle = vignette;
  ctx.fillRect(0, 0, width, height);
}

function generateSmoothWaves(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  rng: SeededRandom,
  colors: string[],
  softness: number
) {
  // Background
  ctx.fillStyle = colors[0];
  ctx.fillRect(0, 0, width, height);

  // Smooth wave layers
  const waveCount = 8 + Math.floor(softness / 10);

  for (let w = 0; w < waveCount; w++) {
    const baseY = height * (0.3 + w * 0.08);
    const amplitude = 50 + rng.float(0, 100);
    const frequency = 0.003 + rng.float(0, 0.003);
    const phase = rng.float(0, Math.PI * 2);
    const color = colors[(w + 1) % colors.length];

    ctx.beginPath();
    ctx.moveTo(0, height);

    for (let x = 0; x <= width; x += 10) {
      const noise = fbm(x * 0.002 + w, w * 0.5, 3) * 30;
      const y = baseY + Math.sin(x * frequency + phase) * amplitude + noise;
      ctx.lineTo(x, y);
    }

    ctx.lineTo(width, height);
    ctx.closePath();

    ctx.fillStyle = hexToRgba(color, 0.4 - w * 0.03);
    ctx.fill();
  }

  addSubtleGrain(ctx, width, height, rng, 0.01);
}

function addSubtleGrain(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  rng: SeededRandom,
  intensity: number
) {
  const imageData = ctx.getImageData(0, 0, width, height);
  const data = imageData.data;

  for (let i = 0; i < data.length; i += 4) {
    const noise = (rng.next() - 0.5) * intensity * 255;
    data[i] = Math.max(0, Math.min(255, data[i] + noise));
    data[i + 1] = Math.max(0, Math.min(255, data[i + 1] + noise));
    data[i + 2] = Math.max(0, Math.min(255, data[i + 2] + noise));
  }

  ctx.putImageData(imageData, 0, 0);
}
