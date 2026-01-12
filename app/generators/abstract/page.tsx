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
  turbulence,
  worley,
} from "../../lib/noise";
import {
  PALETTES,
  getRandomPalette,
  hexToRgb,
  mixColors,
  hexToRgba,
  createLinearGradient,
  GradientStop,
} from "../../lib/colors";
import { generateMetadata, StockMetadata } from "../../lib/metadata";

// Abstract art styles
const STYLES = [
  { value: "flow-field", label: "Flow Field" },
  { value: "organic-blobs", label: "Organic Blobs" },
  { value: "gradient-waves", label: "Gradient Waves" },
  { value: "fluid-marble", label: "Fluid Marble" },
  { value: "particle-swarm", label: "Particle Swarm" },
  { value: "layered-noise", label: "Layered Noise" },
  { value: "aurora-flow", label: "Aurora Flow" },
  { value: "ink-diffusion", label: "Ink Diffusion" },
];

const PALETTE_OPTIONS = [
  { value: "random", label: "Random Palette" },
  { value: "luxury", label: "Luxury" },
  { value: "minimal", label: "Minimal" },
  { value: "nature", label: "Nature" },
  { value: "tech", label: "Technology" },
  { value: "pastel", label: "Pastel" },
  { value: "bold", label: "Bold & Vibrant" },
  { value: "dark", label: "Dark Mode" },
];

export default function AbstractGenerator() {
  const [style, setStyle] = useState("flow-field");
  const [paletteCategory, setPaletteCategory] = useState("random");
  const [complexity, setComplexity] = useState(50);
  const [layers, setLayers] = useState(5);
  const [metadata, setMetadata] = useState<StockMetadata | null>(null);

  const seedRef = useRef<number>(createUniqueSeed());

  const generate = useCallback(
    (canvas: HTMLCanvasElement) => {
      const ctx = canvas.getContext("2d")!;
      const { width, height } = canvas;

      // Create unique seed
      const seed = createUniqueSeed();
      seedRef.current = seed;
      const rng = new SeededRandom(seed);
      initNoise(seed);

      // Get palette
      const palettes =
        paletteCategory === "random"
          ? PALETTES
          : PALETTES.filter((p) => p.category === paletteCategory);
      const palette = rng.pick(palettes.length > 0 ? palettes : PALETTES);

      // Clear canvas
      ctx.fillStyle = palette.colors[0];
      ctx.fillRect(0, 0, width, height);

      // Generate based on style
      switch (style) {
        case "flow-field":
          generateFlowField(
            ctx,
            width,
            height,
            rng,
            palette.colors,
            complexity,
            layers
          );
          break;
        case "organic-blobs":
          generateOrganicBlobs(
            ctx,
            width,
            height,
            rng,
            palette.colors,
            complexity,
            layers
          );
          break;
        case "gradient-waves":
          generateGradientWaves(
            ctx,
            width,
            height,
            rng,
            palette.colors,
            complexity,
            layers
          );
          break;
        case "fluid-marble":
          generateFluidMarble(
            ctx,
            width,
            height,
            rng,
            palette.colors,
            complexity
          );
          break;
        case "particle-swarm":
          generateParticleSwarm(
            ctx,
            width,
            height,
            rng,
            palette.colors,
            complexity
          );
          break;
        case "layered-noise":
          generateLayeredNoise(
            ctx,
            width,
            height,
            rng,
            palette.colors,
            complexity,
            layers
          );
          break;
        case "aurora-flow":
          generateAuroraFlow(
            ctx,
            width,
            height,
            rng,
            palette.colors,
            complexity
          );
          break;
        case "ink-diffusion":
          generateInkDiffusion(
            ctx,
            width,
            height,
            rng,
            palette.colors,
            complexity
          );
          break;
      }

      // Apply subtle grain
      applyGrain(ctx, width, height, 0.02);

      // Generate metadata
      const meta = generateMetadata("abstract", palette.category, style);
      setMetadata(meta);
    },
    [style, paletteCategory, complexity, layers]
  );

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-white mb-2">
          Abstract Art Generator
        </h1>
        <p className="text-zinc-400">
          Create flowing organic shapes, gradient compositions, and dynamic
          abstract artwork.
        </p>
      </div>

      <div className="grid lg:grid-cols-3 gap-8">
        {/* Settings Panel */}
        <div className="lg:col-span-1 space-y-6">
          <Card variant="glass" padding="md">
            <h3 className="text-sm font-semibold text-zinc-300 mb-4">
              Generation Settings
            </h3>

            <div className="space-y-5">
              <Select
                label="Style"
                options={STYLES}
                value={style}
                onChange={setStyle}
              />

              <Select
                label="Color Palette"
                options={PALETTE_OPTIONS}
                value={paletteCategory}
                onChange={setPaletteCategory}
              />

              <Slider
                label="Complexity"
                value={complexity}
                min={10}
                max={100}
                onChange={setComplexity}
                unit="%"
              />

              <Slider
                label="Layers"
                value={layers}
                min={1}
                max={10}
                onChange={setLayers}
              />
            </div>
          </Card>

          <MetadataPanel metadata={metadata} />
        </div>

        {/* Canvas Area */}
        <div className="lg:col-span-2 space-y-6">
          <GeneratorCanvas generate={generate} />

          {/* Batch Generator */}
          <Card variant="default" padding="md">
            <h3 className="text-sm font-semibold text-zinc-300 mb-4">
              Batch Generation
            </h3>
            <BatchGenerator generate={generate} generatorName="abstract" />
          </Card>
        </div>
      </div>
    </div>
  );
}

// === Generation Functions ===

function generateFlowField(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  rng: SeededRandom,
  colors: string[],
  complexity: number,
  layerCount: number
) {
  const particleCount = Math.floor(2000 * (complexity / 50));
  const stepCount = Math.floor(200 * (complexity / 50));
  const scale = 3 + rng.float(0, 2);

  for (let layer = 0; layer < layerCount; layer++) {
    const color = rng.pick(colors);
    const lineWidth = rng.float(1, 4);

    for (let i = 0; i < particleCount / layerCount; i++) {
      let x = rng.float(0, width);
      let y = rng.float(0, height);

      ctx.beginPath();
      ctx.moveTo(x, y);

      for (let step = 0; step < stepCount; step++) {
        const nx = (x / width) * scale;
        const ny = (y / height) * scale;
        const angle = fbm(nx + layer * 10, ny + layer * 10) * Math.PI * 4;

        x += Math.cos(angle) * 3;
        y += Math.sin(angle) * 3;

        if (x < 0 || x > width || y < 0 || y > height) break;

        ctx.lineTo(x, y);
      }

      ctx.strokeStyle = hexToRgba(color, rng.float(0.1, 0.5));
      ctx.lineWidth = lineWidth;
      ctx.lineCap = "round";
      ctx.stroke();
    }
  }
}

function generateOrganicBlobs(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  rng: SeededRandom,
  colors: string[],
  complexity: number,
  layerCount: number
) {
  const blobCount = Math.floor(layerCount * 3 * (complexity / 50));

  for (let i = 0; i < blobCount; i++) {
    const cx = rng.float(-width * 0.2, width * 1.2);
    const cy = rng.float(-height * 0.2, height * 1.2);
    const radius = rng.float(100, 600) * (complexity / 50);
    const points = rng.int(5, 12);
    const color = rng.pick(colors);

    // Create blob path
    ctx.beginPath();
    const angleStep = (Math.PI * 2) / points;

    for (let j = 0; j <= points; j++) {
      const angle = angleStep * j + rng.gaussian(0, 0.3);
      const r = radius * (1 + rng.gaussian(0, 0.3));
      const x = cx + r * Math.cos(angle);
      const y = cy + r * Math.sin(angle);

      if (j === 0) {
        ctx.moveTo(x, y);
      } else {
        const prevAngle = angleStep * (j - 1);
        const cpAngle = (prevAngle + angle) / 2;
        const cpR = radius * (1 + rng.gaussian(0, 0.4));
        const cpX = cx + cpR * Math.cos(cpAngle);
        const cpY = cy + cpR * Math.sin(cpAngle);
        ctx.quadraticCurveTo(cpX, cpY, x, y);
      }
    }

    ctx.closePath();

    // Create gradient fill
    const gradient = ctx.createRadialGradient(cx, cy, 0, cx, cy, radius);
    gradient.addColorStop(0, hexToRgba(color, rng.float(0.5, 0.9)));
    gradient.addColorStop(1, hexToRgba(color, 0));

    ctx.fillStyle = gradient;
    ctx.fill();
  }
}

function generateGradientWaves(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  rng: SeededRandom,
  colors: string[],
  complexity: number,
  layerCount: number
) {
  // Background gradient
  const bgGradient = ctx.createLinearGradient(0, 0, width, height);
  bgGradient.addColorStop(0, colors[0]);
  bgGradient.addColorStop(1, colors[1] || colors[0]);
  ctx.fillStyle = bgGradient;
  ctx.fillRect(0, 0, width, height);

  // Wave layers
  const waveCount = layerCount + 3;

  for (let i = 0; i < waveCount; i++) {
    const baseY = (height / (waveCount + 1)) * (i + 1);
    const amplitude = rng.float(50, 200) * (complexity / 50);
    const frequency = rng.float(0.001, 0.004);
    const phase = rng.float(0, Math.PI * 2);
    const color1 = rng.pick(colors);
    const color2 = rng.pick(colors);

    ctx.beginPath();
    ctx.moveTo(-10, height);

    for (let x = -10; x <= width + 10; x += 5) {
      const noise = fbm(x * 0.002, i * 0.5) * amplitude * 0.5;
      const y = baseY + Math.sin(x * frequency + phase) * amplitude + noise;
      ctx.lineTo(x, y);
    }

    ctx.lineTo(width + 10, height);
    ctx.closePath();

    const gradient = ctx.createLinearGradient(0, baseY - amplitude, 0, height);
    gradient.addColorStop(0, hexToRgba(color1, 0.7));
    gradient.addColorStop(1, hexToRgba(color2, 0.3));
    ctx.fillStyle = gradient;
    ctx.fill();
  }
}

function generateFluidMarble(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  rng: SeededRandom,
  colors: string[],
  complexity: number
) {
  const imageData = ctx.createImageData(width, height);
  const data = imageData.data;

  const scale = 4 + complexity / 20;
  const warpStrength = 2 + complexity / 20;

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      let nx = (x / width) * scale;
      let ny = (y / height) * scale;

      // Apply domain warping for marble effect
      [nx, ny] = domainWarp(nx, ny, warpStrength);
      [nx, ny] = domainWarp(nx, ny, warpStrength * 0.5);

      // Get noise value
      const noise = (fbm(nx, ny, 6, 2, 0.5) + 1) / 2;

      // Map to color
      const colorIndex = Math.floor(noise * (colors.length - 1));
      const colorRatio = (noise * (colors.length - 1)) % 1;

      const color1 = hexToRgb(colors[colorIndex]);
      const color2 = hexToRgb(
        colors[Math.min(colorIndex + 1, colors.length - 1)]
      );

      const idx = (y * width + x) * 4;
      data[idx] = color1.r * (1 - colorRatio) + color2.r * colorRatio;
      data[idx + 1] = color1.g * (1 - colorRatio) + color2.g * colorRatio;
      data[idx + 2] = color1.b * (1 - colorRatio) + color2.b * colorRatio;
      data[idx + 3] = 255;
    }
  }

  ctx.putImageData(imageData, 0, 0);
}

function generateParticleSwarm(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  rng: SeededRandom,
  colors: string[],
  complexity: number
) {
  // Background
  ctx.fillStyle = colors[0];
  ctx.fillRect(0, 0, width, height);

  const particleCount = Math.floor(5000 * (complexity / 50));
  const centerX = width * rng.float(0.3, 0.7);
  const centerY = height * rng.float(0.3, 0.7);

  for (let i = 0; i < particleCount; i++) {
    const angle = rng.float(0, Math.PI * 2);
    const distance = rng.float(0, Math.min(width, height) * 0.6);
    const spiral = distance * 0.01 * rng.float(-1, 1);

    const x = centerX + Math.cos(angle + spiral) * distance;
    const y = centerY + Math.sin(angle + spiral) * distance;
    const size =
      rng.float(1, 5) * (1 - distance / (Math.min(width, height) * 0.6));

    const color = rng.pick(colors.slice(1));
    const alpha =
      rng.float(0.3, 0.8) * (1 - distance / (Math.min(width, height) * 0.8));

    ctx.beginPath();
    ctx.arc(x, y, Math.max(1, size), 0, Math.PI * 2);
    ctx.fillStyle = hexToRgba(color, alpha);
    ctx.fill();
  }

  // Add glow in center
  const gradient = ctx.createRadialGradient(
    centerX,
    centerY,
    0,
    centerX,
    centerY,
    300
  );
  gradient.addColorStop(0, hexToRgba(colors[1] || colors[0], 0.5));
  gradient.addColorStop(1, "transparent");
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, width, height);
}

function generateLayeredNoise(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  rng: SeededRandom,
  colors: string[],
  complexity: number,
  layerCount: number
) {
  // Base layer
  ctx.fillStyle = colors[0];
  ctx.fillRect(0, 0, width, height);

  for (let layer = 0; layer < layerCount; layer++) {
    const imageData = ctx.getImageData(0, 0, width, height);
    const data = imageData.data;

    const scale = 2 + layer * 0.5 + rng.float(0, 1);
    const offset = rng.float(0, 100);
    const color = hexToRgb(colors[(layer + 1) % colors.length]);
    const blendStrength = 0.3 - layer * 0.02;

    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        const nx = (x / width) * scale + offset;
        const ny = (y / height) * scale + offset;

        const noise = (fbm(nx, ny, 4, 2, 0.5) + 1) / 2;

        if (noise > 0.5 - layer * 0.05) {
          const idx = (y * width + x) * 4;
          const strength = (noise - 0.5) * 2 * blendStrength;

          data[idx] = data[idx] * (1 - strength) + color.r * strength;
          data[idx + 1] = data[idx + 1] * (1 - strength) + color.g * strength;
          data[idx + 2] = data[idx + 2] * (1 - strength) + color.b * strength;
        }
      }
    }

    ctx.putImageData(imageData, 0, 0);
  }
}

function generateAuroraFlow(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  rng: SeededRandom,
  colors: string[],
  complexity: number
) {
  // Dark background
  const bgGradient = ctx.createLinearGradient(0, 0, 0, height);
  bgGradient.addColorStop(0, "#0a0a1a");
  bgGradient.addColorStop(1, "#000000");
  ctx.fillStyle = bgGradient;
  ctx.fillRect(0, 0, width, height);

  const bandCount = 5 + Math.floor(complexity / 20);

  for (let band = 0; band < bandCount; band++) {
    const baseY = rng.float(height * 0.2, height * 0.7);
    const color = rng.pick(colors);

    ctx.beginPath();

    let prevX = 0;
    let prevY = baseY;

    for (let x = 0; x <= width; x += 20) {
      const noise1 = fbm(x * 0.001 + band, band * 0.5) * 200;
      const noise2 = fbm(x * 0.003 + band * 2, band * 0.3) * 100;
      const y = baseY + noise1 + noise2;

      if (x === 0) {
        ctx.moveTo(x, y);
      } else {
        const cpX = (prevX + x) / 2;
        const cpY = (prevY + y) / 2;
        ctx.quadraticCurveTo(prevX, prevY, cpX, cpY);
      }

      prevX = x;
      prevY = y;
    }

    ctx.lineTo(width, height);
    ctx.lineTo(0, height);
    ctx.closePath();

    const gradient = ctx.createLinearGradient(0, baseY - 200, 0, baseY + 400);
    gradient.addColorStop(0, "transparent");
    gradient.addColorStop(0.3, hexToRgba(color, 0.6));
    gradient.addColorStop(0.5, hexToRgba(color, 0.3));
    gradient.addColorStop(1, "transparent");

    ctx.fillStyle = gradient;
    ctx.globalCompositeOperation = "screen";
    ctx.fill();
    ctx.globalCompositeOperation = "source-over";
  }
}

function generateInkDiffusion(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  rng: SeededRandom,
  colors: string[],
  complexity: number
) {
  // Light background
  ctx.fillStyle = colors[0];
  ctx.fillRect(0, 0, width, height);

  const dropCount = Math.floor(10 + complexity / 10);

  for (let i = 0; i < dropCount; i++) {
    const cx = rng.float(0, width);
    const cy = rng.float(0, height);
    const maxRadius = rng.float(200, 600);
    const color = rng.pick(colors.slice(1));
    const layerCount = rng.int(5, 15);

    for (let layer = layerCount; layer >= 0; layer--) {
      const radius = maxRadius * (layer / layerCount);
      const distortion = rng.float(0.2, 0.5);

      ctx.beginPath();

      const points = 20;
      for (let j = 0; j <= points; j++) {
        const angle = (j / points) * Math.PI * 2;
        const noise =
          fbm(Math.cos(angle) + i, Math.sin(angle) + i) * radius * distortion;
        const r = radius + noise;
        const x = cx + Math.cos(angle) * r;
        const y = cy + Math.sin(angle) * r;

        if (j === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }

      ctx.closePath();

      const alpha = 0.1 + (layer / layerCount) * 0.3;
      ctx.fillStyle = hexToRgba(color, alpha);
      ctx.fill();
    }
  }
}

function applyGrain(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  intensity: number
) {
  const imageData = ctx.getImageData(0, 0, width, height);
  const data = imageData.data;

  for (let i = 0; i < data.length; i += 4) {
    const noise = (Math.random() - 0.5) * intensity * 255;
    data[i] = Math.max(0, Math.min(255, data[i] + noise));
    data[i + 1] = Math.max(0, Math.min(255, data[i + 1] + noise));
    data[i + 2] = Math.max(0, Math.min(255, data[i + 2] + noise));
  }

  ctx.putImageData(imageData, 0, 0);
}
