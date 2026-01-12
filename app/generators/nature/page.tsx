"use client";

import { useState, useCallback } from "react";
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
  perlin2D,
  turbulence,
  ridgeNoise,
} from "../../lib/noise";
import { PALETTES, hexToRgb, hexToRgba, hslToHex } from "../../lib/colors";
import { generateMetadata, StockMetadata } from "../../lib/metadata";

const NATURE_TYPES = [
  { value: "aurora", label: "Aurora Borealis" },
  { value: "clouds", label: "Dramatic Clouds" },
  { value: "nebula", label: "Cosmic Nebula" },
  { value: "sunset", label: "Sky Gradient" },
  { value: "fire", label: "Fire & Flames" },
  { value: "water-ripples", label: "Water Ripples" },
  { value: "smoke", label: "Smoke & Mist" },
  { value: "stars", label: "Starfield" },
  { value: "lightning", label: "Lightning Storm" },
  { value: "bokeh", label: "Bokeh Lights" },
];

const COLOR_MOODS = [
  { value: "natural", label: "Natural" },
  { value: "vibrant", label: "Vibrant" },
  { value: "moody", label: "Moody" },
  { value: "warm", label: "Warm Sunset" },
  { value: "cool", label: "Cool Blue" },
  { value: "cosmic", label: "Cosmic Purple" },
];

export default function NatureGenerator() {
  const [natureType, setNatureType] = useState("aurora");
  const [colorMood, setColorMood] = useState("natural");
  const [intensity, setIntensity] = useState(70);
  const [detail, setDetail] = useState(60);
  const [metadata, setMetadata] = useState<StockMetadata | null>(null);

  const generate = useCallback(
    (canvas: HTMLCanvasElement) => {
      const ctx = canvas.getContext("2d")!;
      const { width, height } = canvas;

      const seed = createUniqueSeed();
      const rng = new SeededRandom(seed);
      initNoise(seed);

      const colors = getMoodColors(colorMood, rng);

      switch (natureType) {
        case "aurora":
          generateAurora(ctx, width, height, rng, colors, intensity, detail);
          break;
        case "clouds":
          generateClouds(ctx, width, height, rng, colors, intensity, detail);
          break;
        case "nebula":
          generateNebula(ctx, width, height, rng, colors, intensity, detail);
          break;
        case "sunset":
          generateSunset(ctx, width, height, rng, colors, intensity);
          break;
        case "fire":
          generateFire(ctx, width, height, rng, colors, intensity, detail);
          break;
        case "water-ripples":
          generateWaterRipples(
            ctx,
            width,
            height,
            rng,
            colors,
            intensity,
            detail
          );
          break;
        case "smoke":
          generateSmoke(ctx, width, height, rng, colors, intensity, detail);
          break;
        case "stars":
          generateStarfield(ctx, width, height, rng, colors, intensity, detail);
          break;
        case "lightning":
          generateLightning(ctx, width, height, rng, colors, intensity);
          break;
        case "bokeh":
          generateBokeh(ctx, width, height, rng, colors, intensity, detail);
          break;
      }

      setMetadata(generateMetadata("nature", colorMood, natureType));
    },
    [natureType, colorMood, intensity, detail]
  );

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-white mb-2">
          Nature & Cosmic Generator
        </h1>
        <p className="text-zinc-400">
          Create stunning natural phenomena: aurora, nebulae, clouds, and
          atmospheric effects.
        </p>
      </div>

      <div className="grid lg:grid-cols-3 gap-8">
        <div className="lg:col-span-1 space-y-6">
          <Card variant="glass" padding="md">
            <h3 className="text-sm font-semibold text-zinc-300 mb-4">
              Nature Settings
            </h3>

            <div className="space-y-5">
              <Select
                label="Effect Type"
                options={NATURE_TYPES}
                value={natureType}
                onChange={setNatureType}
              />

              <Select
                label="Color Mood"
                options={COLOR_MOODS}
                value={colorMood}
                onChange={setColorMood}
              />

              <Slider
                label="Intensity"
                value={intensity}
                min={20}
                max={100}
                onChange={setIntensity}
                unit="%"
              />

              <Slider
                label="Detail"
                value={detail}
                min={20}
                max={100}
                onChange={setDetail}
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
            <BatchGenerator generate={generate} generatorName="nature" />
          </Card>
        </div>
      </div>
    </div>
  );
}

function getMoodColors(mood: string, rng: SeededRandom): string[] {
  const moods: Record<string, string[]> = {
    natural: ["#0a1628", "#1a365d", "#22d3ee", "#10b981", "#84cc16"],
    vibrant: ["#0f0f23", "#7c3aed", "#ec4899", "#06b6d4", "#22c55e"],
    moody: ["#0a0a0a", "#1f1f1f", "#374151", "#6b7280", "#9ca3af"],
    warm: ["#1a0a00", "#7c2d12", "#ea580c", "#fb923c", "#fcd34d"],
    cool: ["#0c1929", "#1e3a5f", "#3b82f6", "#60a5fa", "#93c5fd"],
    cosmic: ["#0d0015", "#2e1065", "#7c3aed", "#a855f7", "#e879f9"],
  };

  return moods[mood] || moods["natural"];
}

function generateAurora(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  rng: SeededRandom,
  colors: string[],
  intensity: number,
  detail: number
) {
  // Dark sky background
  const bgGradient = ctx.createLinearGradient(0, 0, 0, height);
  bgGradient.addColorStop(0, colors[0]);
  bgGradient.addColorStop(1, "#000000");
  ctx.fillStyle = bgGradient;
  ctx.fillRect(0, 0, width, height);

  // Aurora bands
  const bandCount = 5 + Math.floor(intensity / 20);

  for (let band = 0; band < bandCount; band++) {
    const baseY = rng.float(height * 0.15, height * 0.6);
    const color = colors[(band % (colors.length - 1)) + 1];

    ctx.beginPath();

    for (let x = 0; x <= width; x += 10) {
      const noise1 =
        fbm(x * 0.001 + band * 2, band * 0.3, Math.floor(detail / 20) + 2) *
        150 *
        (intensity / 50);
      const noise2 = fbm(x * 0.003 + band, band * 0.5, 3) * 80;
      const y = baseY + noise1 + noise2;

      if (x === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }

    ctx.lineTo(width, height);
    ctx.lineTo(0, height);
    ctx.closePath();

    const gradient = ctx.createLinearGradient(0, baseY - 150, 0, baseY + 400);
    gradient.addColorStop(0, "transparent");
    gradient.addColorStop(0.2, hexToRgba(color, 0.8));
    gradient.addColorStop(0.6, hexToRgba(color, 0.3));
    gradient.addColorStop(1, "transparent");

    ctx.fillStyle = gradient;
    ctx.globalCompositeOperation = "screen";
    ctx.fill();
  }

  ctx.globalCompositeOperation = "source-over";

  // Add stars
  addStars(ctx, width, height, rng, 200);
}

function generateClouds(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  rng: SeededRandom,
  colors: string[],
  intensity: number,
  detail: number
) {
  // Sky gradient
  const bgGradient = ctx.createLinearGradient(0, 0, 0, height);
  bgGradient.addColorStop(0, colors[0]);
  bgGradient.addColorStop(0.5, colors[1]);
  bgGradient.addColorStop(1, colors[2] || colors[1]);
  ctx.fillStyle = bgGradient;
  ctx.fillRect(0, 0, width, height);

  // Cloud layers
  const imageData = ctx.getImageData(0, 0, width, height);
  const data = imageData.data;

  const scale = 3 + (100 - detail) / 20;
  const coverage = intensity / 100;

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const nx = (x / width) * scale;
      const ny = (y / height) * scale;

      let cloudValue = fbm(nx, ny, 5, 2.2, 0.5);
      cloudValue = (cloudValue + 1) / 2;

      // Apply coverage threshold
      cloudValue = Math.max(0, (cloudValue - (1 - coverage)) / coverage);

      if (cloudValue > 0) {
        const cloudColor = hexToRgb(colors[colors.length - 1] || "#ffffff");
        const idx = (y * width + x) * 4;

        data[idx] = data[idx] * (1 - cloudValue) + cloudColor.r * cloudValue;
        data[idx + 1] =
          data[idx + 1] * (1 - cloudValue) + cloudColor.g * cloudValue;
        data[idx + 2] =
          data[idx + 2] * (1 - cloudValue) + cloudColor.b * cloudValue;
      }
    }
  }

  ctx.putImageData(imageData, 0, 0);
}

function generateNebula(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  rng: SeededRandom,
  colors: string[],
  intensity: number,
  detail: number
) {
  // Deep space background
  ctx.fillStyle = "#000005";
  ctx.fillRect(0, 0, width, height);

  // Add stars first
  addStars(ctx, width, height, rng, 500 + detail * 5);

  // Nebula clouds
  const layerCount = 4;

  for (let layer = 0; layer < layerCount; layer++) {
    const imageData = ctx.getImageData(0, 0, width, height);
    const data = imageData.data;

    const scale = 2 + layer * 0.5;
    const offset = rng.float(0, 100);
    const color = hexToRgb(colors[(layer + 1) % colors.length]);
    const opacity = (intensity / 100) * (1 - layer * 0.15);

    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        const nx = (x / width) * scale + offset;
        const ny = (y / height) * scale + offset;

        let noise = fbm(nx, ny, Math.floor(detail / 20) + 3, 2, 0.5);
        noise = Math.pow((noise + 1) / 2, 1.5);

        if (noise > 0.3) {
          const strength = (noise - 0.3) * opacity * 1.5;
          const idx = (y * width + x) * 4;

          data[idx] = Math.min(255, data[idx] + color.r * strength);
          data[idx + 1] = Math.min(255, data[idx + 1] + color.g * strength);
          data[idx + 2] = Math.min(255, data[idx + 2] + color.b * strength);
        }
      }
    }

    ctx.putImageData(imageData, 0, 0);
  }
}

function generateSunset(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  rng: SeededRandom,
  colors: string[],
  intensity: number
) {
  // Multi-stop gradient
  const gradient = ctx.createLinearGradient(0, 0, 0, height);

  colors.forEach((color, i) => {
    gradient.addColorStop(i / (colors.length - 1), color);
  });

  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, width, height);

  // Add sun glow
  if (intensity > 50) {
    const sunX = rng.float(width * 0.3, width * 0.7);
    const sunY = rng.float(height * 0.3, height * 0.6);

    const sunGradient = ctx.createRadialGradient(
      sunX,
      sunY,
      0,
      sunX,
      sunY,
      400
    );
    sunGradient.addColorStop(0, hexToRgba("#ffffff", 0.8));
    sunGradient.addColorStop(0.2, hexToRgba(colors[colors.length - 1], 0.5));
    sunGradient.addColorStop(1, "transparent");

    ctx.fillStyle = sunGradient;
    ctx.fillRect(0, 0, width, height);
  }

  // Add subtle cloud silhouettes
  for (let i = 0; i < 3; i++) {
    const cloudY = height * (0.4 + i * 0.15);

    ctx.beginPath();
    ctx.moveTo(0, cloudY);

    for (let x = 0; x <= width; x += 20) {
      const noise = fbm(x * 0.002 + i, i, 3) * 50;
      ctx.lineTo(x, cloudY + noise);
    }

    ctx.lineTo(width, height);
    ctx.lineTo(0, height);
    ctx.closePath();

    ctx.fillStyle = hexToRgba(colors[0], 0.3 - i * 0.08);
    ctx.fill();
  }
}

function generateFire(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  rng: SeededRandom,
  colors: string[],
  intensity: number,
  detail: number
) {
  ctx.fillStyle = "#000000";
  ctx.fillRect(0, 0, width, height);

  const fireColors = ["#ff0000", "#ff4500", "#ff8c00", "#ffd700", "#ffffe0"];

  const imageData = ctx.createImageData(width, height);
  const data = imageData.data;

  const scale = 4 + (100 - detail) / 10;

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const nx = (x / width) * scale;
      const ny = (y / height) * scale * 2 - (1 - y / height) * 2; // Flow upward

      let noise = turbulence(nx, ny, 5);
      noise *= 1 - (y / height) * 0.8; // Fade out at top
      noise *= intensity / 100;

      if (noise > 0.1) {
        const colorIndex = Math.min(
          fireColors.length - 1,
          Math.floor(noise * fireColors.length)
        );
        const c = hexToRgb(fireColors[colorIndex]);

        const idx = (y * width + x) * 4;
        data[idx] = c.r;
        data[idx + 1] = c.g;
        data[idx + 2] = c.b;
        data[idx + 3] = 255;
      }
    }
  }

  ctx.putImageData(imageData, 0, 0);
}

function generateWaterRipples(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  rng: SeededRandom,
  colors: string[],
  intensity: number,
  detail: number
) {
  const imageData = ctx.createImageData(width, height);
  const data = imageData.data;

  const rippleCount = 3 + Math.floor(intensity / 20);
  const ripples: { x: number; y: number; phase: number }[] = [];

  for (let i = 0; i < rippleCount; i++) {
    ripples.push({
      x: rng.float(0, width),
      y: rng.float(0, height),
      phase: rng.float(0, Math.PI * 2),
    });
  }

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      let value = 0;

      for (const ripple of ripples) {
        const dist = Math.sqrt((x - ripple.x) ** 2 + (y - ripple.y) ** 2);
        value += Math.sin(dist * 0.05 + ripple.phase) * Math.exp(-dist * 0.002);
      }

      value = (value / rippleCount + 1) / 2;

      const colorIndex = Math.floor(value * (colors.length - 1));
      const c1 = hexToRgb(colors[colorIndex]);
      const c2 = hexToRgb(colors[Math.min(colorIndex + 1, colors.length - 1)]);
      const blend = (value * (colors.length - 1)) % 1;

      const idx = (y * width + x) * 4;
      data[idx] = c1.r * (1 - blend) + c2.r * blend;
      data[idx + 1] = c1.g * (1 - blend) + c2.g * blend;
      data[idx + 2] = c1.b * (1 - blend) + c2.b * blend;
      data[idx + 3] = 255;
    }
  }

  ctx.putImageData(imageData, 0, 0);
}

function generateSmoke(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  rng: SeededRandom,
  colors: string[],
  intensity: number,
  detail: number
) {
  ctx.fillStyle = colors[0];
  ctx.fillRect(0, 0, width, height);

  const imageData = ctx.getImageData(0, 0, width, height);
  const data = imageData.data;

  const scale = 3 + (100 - detail) / 15;
  const smokeColor = hexToRgb(colors[colors.length - 1]);

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const nx = (x / width) * scale;
      const ny = (y / height) * scale - (1 - y / height);

      let noise = fbm(nx, ny, 6, 2, 0.5);
      noise = (noise + 1) / 2;
      noise = Math.pow(noise, 1.5) * (intensity / 100);

      const idx = (y * width + x) * 4;
      data[idx] = data[idx] * (1 - noise) + smokeColor.r * noise;
      data[idx + 1] = data[idx + 1] * (1 - noise) + smokeColor.g * noise;
      data[idx + 2] = data[idx + 2] * (1 - noise) + smokeColor.b * noise;
    }
  }

  ctx.putImageData(imageData, 0, 0);
}

function generateStarfield(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  rng: SeededRandom,
  colors: string[],
  intensity: number,
  detail: number
) {
  ctx.fillStyle = colors[0];
  ctx.fillRect(0, 0, width, height);

  const starCount = 500 + detail * 20;
  addStars(ctx, width, height, rng, starCount);

  // Add some nebula patches
  if (intensity > 50) {
    for (let i = 0; i < 3; i++) {
      const cx = rng.float(0, width);
      const cy = rng.float(0, height);
      const radius = rng.float(200, 500);

      const gradient = ctx.createRadialGradient(cx, cy, 0, cx, cy, radius);
      gradient.addColorStop(0, hexToRgba(colors[(i + 1) % colors.length], 0.3));
      gradient.addColorStop(1, "transparent");

      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, width, height);
    }
  }
}

function generateLightning(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  rng: SeededRandom,
  colors: string[],
  intensity: number
) {
  // Storm sky
  const gradient = ctx.createLinearGradient(0, 0, 0, height);
  gradient.addColorStop(0, "#0a0a15");
  gradient.addColorStop(0.5, "#1a1a2e");
  gradient.addColorStop(1, "#2d2d44");
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, width, height);

  // Lightning bolts
  const boltCount = 1 + Math.floor(intensity / 30);

  for (let b = 0; b < boltCount; b++) {
    const startX = rng.float(width * 0.2, width * 0.8);
    const startY = 0;

    drawLightningBolt(ctx, startX, startY, height * 0.8, rng, 5);
  }

  // Cloud illumination
  for (let i = 0; i < 5; i++) {
    const cx = rng.float(0, width);
    const cy = rng.float(0, height * 0.4);

    const glow = ctx.createRadialGradient(cx, cy, 0, cx, cy, 300);
    glow.addColorStop(0, hexToRgba("#8080ff", 0.3));
    glow.addColorStop(1, "transparent");

    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, width, height);
  }
}

function drawLightningBolt(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  length: number,
  rng: SeededRandom,
  branches: number
) {
  ctx.strokeStyle = "#ffffff";
  ctx.lineWidth = 3;
  ctx.shadowColor = "#8080ff";
  ctx.shadowBlur = 20;

  ctx.beginPath();
  ctx.moveTo(x, y);

  let currentX = x;
  let currentY = y;
  const segments = 20;

  for (let i = 0; i < segments; i++) {
    currentX += rng.gaussian(0, 30);
    currentY += length / segments;
    ctx.lineTo(currentX, currentY);

    // Random branches
    if (branches > 0 && rng.bool(0.2)) {
      drawLightningBolt(
        ctx,
        currentX,
        currentY,
        length * 0.3,
        rng,
        branches - 1
      );
    }
  }

  ctx.stroke();
  ctx.shadowBlur = 0;
}

function generateBokeh(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  rng: SeededRandom,
  colors: string[],
  intensity: number,
  detail: number
) {
  // Dark background with subtle gradient
  const gradient = ctx.createRadialGradient(
    width / 2,
    height / 2,
    0,
    width / 2,
    height / 2,
    width
  );
  gradient.addColorStop(0, colors[0]);
  gradient.addColorStop(1, "#000000");
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, width, height);

  // Bokeh circles
  const count = 50 + detail;

  for (let i = 0; i < count; i++) {
    const x = rng.float(0, width);
    const y = rng.float(0, height);
    const radius = rng.float(20, 150) * (intensity / 50);
    const color = rng.pick(colors.slice(1));
    const alpha = rng.float(0.1, 0.4);

    const bokehGradient = ctx.createRadialGradient(x, y, 0, x, y, radius);
    bokehGradient.addColorStop(0, hexToRgba(color, alpha * 0.5));
    bokehGradient.addColorStop(0.7, hexToRgba(color, alpha));
    bokehGradient.addColorStop(1, "transparent");

    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.fillStyle = bokehGradient;
    ctx.fill();
  }
}

function addStars(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  rng: SeededRandom,
  count: number
) {
  for (let i = 0; i < count; i++) {
    const x = rng.float(0, width);
    const y = rng.float(0, height);
    const size = rng.float(0.5, 2);
    const brightness = rng.float(0.3, 1);

    ctx.beginPath();
    ctx.arc(x, y, size, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(255, 255, 255, ${brightness})`;
    ctx.fill();
  }
}
