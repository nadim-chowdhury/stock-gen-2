"use client";

import { useState, useCallback } from "react";
import {
  GeneratorCanvas,
  BatchGenerator,
  MetadataPanel,
} from "../../components";
import { Select, Slider, Card } from "../../components/ui";
import { SeededRandom, createUniqueSeed } from "../../lib/random";
import { initNoise, fbm, perlin2D } from "../../lib/noise";
import { PALETTES, hexToRgb, hexToRgba, hslToHex } from "../../lib/colors";
import { generateMetadata, StockMetadata } from "../../lib/metadata";

const ILLUSTRATION_TYPES = [
  { value: "botanical", label: "Botanical Art" },
  { value: "landscape", label: "Minimalist Landscape" },
  { value: "mountain", label: "Mountain Scenery" },
  { value: "floral", label: "Floral Pattern" },
  { value: "leaves", label: "Tropical Leaves" },
  { value: "waves", label: "Ocean Waves" },
  { value: "sunset-scene", label: "Sunset Scene" },
  { value: "forest", label: "Forest Silhouette" },
  { value: "desert", label: "Desert Dunes" },
  { value: "northern-lights", label: "Northern Lights" },
  { value: "watercolor-wash", label: "Watercolor Wash" },
  { value: "ink-splash", label: "Ink Splash Art" },
];

const STYLE_OPTIONS = [
  { value: "minimal", label: "Minimal" },
  { value: "detailed", label: "Detailed" },
  { value: "painterly", label: "Painterly" },
  { value: "flat", label: "Flat Design" },
  { value: "vintage", label: "Vintage" },
  { value: "modern", label: "Modern" },
];

const COLOR_MOODS = [
  { value: "warm", label: "Warm Sunset" },
  { value: "cool", label: "Cool Ocean" },
  { value: "earthy", label: "Earth Tones" },
  { value: "pastel", label: "Soft Pastel" },
  { value: "vibrant", label: "Vibrant" },
  { value: "muted", label: "Muted Natural" },
  { value: "monochrome", label: "Monochrome" },
];

export default function IllustrationsGenerator() {
  const [illustrationType, setIllustrationType] = useState("botanical");
  const [style, setStyle] = useState("minimal");
  const [colorMood, setColorMood] = useState("warm");
  const [complexity, setComplexity] = useState(60);
  const [organicness, setOrganicness] = useState(70);
  const [metadata, setMetadata] = useState<StockMetadata | null>(null);

  const generate = useCallback(
    (canvas: HTMLCanvasElement) => {
      const ctx = canvas.getContext("2d")!;
      const { width, height } = canvas;

      const seed = createUniqueSeed();
      const rng = new SeededRandom(seed);
      initNoise(seed);

      const colors = getMoodColors(colorMood, rng);

      switch (illustrationType) {
        case "botanical":
          generateBotanicalArt(
            ctx,
            width,
            height,
            rng,
            colors,
            complexity,
            organicness
          );
          break;
        case "landscape":
          generateMinimalistLandscape(
            ctx,
            width,
            height,
            rng,
            colors,
            complexity
          );
          break;
        case "mountain":
          generateMountainScenery(
            ctx,
            width,
            height,
            rng,
            colors,
            complexity,
            organicness
          );
          break;
        case "floral":
          generateFloralPattern(
            ctx,
            width,
            height,
            rng,
            colors,
            complexity,
            organicness
          );
          break;
        case "leaves":
          generateTropicalLeaves(
            ctx,
            width,
            height,
            rng,
            colors,
            complexity,
            organicness
          );
          break;
        case "waves":
          generateOceanWaves(
            ctx,
            width,
            height,
            rng,
            colors,
            complexity,
            organicness
          );
          break;
        case "sunset-scene":
          generateSunsetScene(ctx, width, height, rng, colors, complexity);
          break;
        case "forest":
          generateForestSilhouette(ctx, width, height, rng, colors, complexity);
          break;
        case "desert":
          generateDesertDunes(
            ctx,
            width,
            height,
            rng,
            colors,
            complexity,
            organicness
          );
          break;
        case "northern-lights":
          generateNorthernLightsScene(
            ctx,
            width,
            height,
            rng,
            colors,
            complexity,
            organicness
          );
          break;
        case "watercolor-wash":
          generateWatercolorWash(
            ctx,
            width,
            height,
            rng,
            colors,
            complexity,
            organicness
          );
          break;
        case "ink-splash":
          generateInkSplashArt(
            ctx,
            width,
            height,
            rng,
            colors,
            complexity,
            organicness
          );
          break;
      }

      // Add subtle imperfections for organic feel
      addOrganicTexture(ctx, width, height, rng, organicness);

      setMetadata(
        generateMetadata(
          "abstract",
          colorMood,
          illustrationType + " illustration"
        )
      );
    },
    [illustrationType, style, colorMood, complexity, organicness]
  );

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-white mb-2">
          Illustration Generator
        </h1>
        <p className="text-zinc-400">
          Create artistic illustrations: botanical art, landscapes, florals, and
          nature scenes.
        </p>
      </div>

      <div className="grid lg:grid-cols-3 gap-8">
        <div className="lg:col-span-1 space-y-6">
          <Card variant="glass" padding="md">
            <h3 className="text-sm font-semibold text-zinc-300 mb-4">
              Illustration Settings
            </h3>

            <div className="space-y-5">
              <Select
                label="Illustration Type"
                options={ILLUSTRATION_TYPES}
                value={illustrationType}
                onChange={setIllustrationType}
              />

              <Select
                label="Art Style"
                options={STYLE_OPTIONS}
                value={style}
                onChange={setStyle}
              />

              <Select
                label="Color Mood"
                options={COLOR_MOODS}
                value={colorMood}
                onChange={setColorMood}
              />

              <Slider
                label="Complexity"
                value={complexity}
                min={20}
                max={100}
                onChange={setComplexity}
                unit="%"
              />

              <Slider
                label="Organic Feel"
                value={organicness}
                min={20}
                max={100}
                onChange={setOrganicness}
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
            <BatchGenerator generate={generate} generatorName="illustration" />
          </Card>
        </div>
      </div>
    </div>
  );
}

function getMoodColors(mood: string, rng: SeededRandom): string[] {
  const baseColors: Record<string, string[]> = {
    warm: ["#fef3c7", "#fcd34d", "#f59e0b", "#dc2626", "#7c2d12"],
    cool: ["#f0f9ff", "#7dd3fc", "#0ea5e9", "#0369a1", "#0c4a6e"],
    earthy: ["#fef3c7", "#d4a574", "#92400e", "#78716c", "#44403c"],
    pastel: ["#fdf2f8", "#fbcfe8", "#f9a8d4", "#c4b5fd", "#a5b4fc"],
    vibrant: ["#fef08a", "#4ade80", "#22d3ee", "#a855f7", "#ec4899"],
    muted: ["#f5f5f4", "#d6d3d1", "#a8a29e", "#78716c", "#57534e"],
    monochrome: ["#fafafa", "#d4d4d4", "#a3a3a3", "#525252", "#171717"],
  };

  // Add slight random variation to make colors unique
  const colors = baseColors[mood] || baseColors["warm"];
  return colors.map((color) => {
    const rgb = hexToRgb(color);
    const variation = rng.float(-10, 10);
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

function generateBotanicalArt(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  rng: SeededRandom,
  colors: string[],
  complexity: number,
  organicness: number
) {
  // Soft background
  const bgGradient = ctx.createLinearGradient(0, 0, 0, height);
  bgGradient.addColorStop(0, colors[0]);
  bgGradient.addColorStop(1, adjustBrightness(colors[0], -10));
  ctx.fillStyle = bgGradient;
  ctx.fillRect(0, 0, width, height);

  // Draw botanical elements
  const plantCount = 3 + Math.floor(complexity / 25);

  for (let i = 0; i < plantCount; i++) {
    const startX = rng.float(width * 0.1, width * 0.9);
    const startY = height;
    const stemHeight = rng.float(height * 0.4, height * 0.8);
    const stemColor = colors[3] || colors[2];
    const leafColor = colors[2] || colors[1];

    // Draw stem with natural curves
    drawOrganicStem(
      ctx,
      startX,
      startY,
      stemHeight,
      rng,
      stemColor,
      organicness
    );

    // Draw leaves along stem
    const leafCount = 4 + Math.floor(complexity / 20);
    for (let j = 0; j < leafCount; j++) {
      const progress = (j + 1) / (leafCount + 1);
      const leafY = startY - stemHeight * progress;
      const leafX = startX + fbm(j * 0.5, i * 0.5, 3) * 30;
      const leafSize = rng.float(40, 100) * (1 - progress * 0.3);
      const side = j % 2 === 0 ? 1 : -1;

      drawOrganicLeaf(
        ctx,
        leafX,
        leafY,
        leafSize,
        side * rng.float(0.3, 0.8),
        rng,
        leafColor,
        organicness
      );
    }
  }
}

function drawOrganicStem(
  ctx: CanvasRenderingContext2D,
  x: number,
  startY: number,
  height: number,
  rng: SeededRandom,
  color: string,
  organicness: number
) {
  ctx.beginPath();
  ctx.moveTo(x, startY);

  const segments = 20;
  let currentX = x;

  for (let i = 1; i <= segments; i++) {
    const progress = i / segments;
    const y = startY - height * progress;
    const sway =
      fbm(progress * 2, rng.next() * 10, 3) * 20 * (organicness / 100);
    currentX = x + sway;

    ctx.lineTo(currentX, y);
  }

  ctx.strokeStyle = color;
  ctx.lineWidth = 3 + rng.float(0, 2);
  ctx.lineCap = "round";
  ctx.stroke();
}

function drawOrganicLeaf(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  angle: number,
  rng: SeededRandom,
  color: string,
  organicness: number
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);

  ctx.beginPath();

  // Organic leaf shape using bezier curves
  const leafWidth = size * 0.4;
  const tipVariation = rng.float(-size * 0.1, size * 0.1) * (organicness / 100);

  ctx.moveTo(0, 0);
  ctx.bezierCurveTo(
    leafWidth * 0.5,
    -size * 0.3,
    leafWidth,
    -size * 0.6,
    tipVariation,
    -size
  );
  ctx.bezierCurveTo(
    -leafWidth,
    -size * 0.6,
    -leafWidth * 0.5,
    -size * 0.3,
    0,
    0
  );

  ctx.fillStyle = hexToRgba(color, 0.8);
  ctx.fill();

  // Leaf vein
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(tipVariation * 0.5, -size * 0.9);
  ctx.strokeStyle = hexToRgba(adjustBrightness(color, -20), 0.5);
  ctx.lineWidth = 1;
  ctx.stroke();

  ctx.restore();
}

function generateMinimalistLandscape(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  rng: SeededRandom,
  colors: string[],
  complexity: number
) {
  // Sky gradient
  const skyGradient = ctx.createLinearGradient(0, 0, 0, height * 0.7);
  skyGradient.addColorStop(0, colors[0]);
  skyGradient.addColorStop(1, colors[1]);
  ctx.fillStyle = skyGradient;
  ctx.fillRect(0, 0, width, height);

  // Sun/moon
  const sunX = rng.float(width * 0.2, width * 0.8);
  const sunY = rng.float(height * 0.15, height * 0.35);
  const sunRadius = rng.float(80, 150);

  const sunGradient = ctx.createRadialGradient(
    sunX,
    sunY,
    0,
    sunX,
    sunY,
    sunRadius * 1.5
  );
  sunGradient.addColorStop(0, colors[1]);
  sunGradient.addColorStop(0.5, hexToRgba(colors[1], 0.3));
  sunGradient.addColorStop(1, "transparent");
  ctx.fillStyle = sunGradient;
  ctx.fillRect(0, 0, width, height);

  ctx.beginPath();
  ctx.arc(sunX, sunY, sunRadius, 0, Math.PI * 2);
  ctx.fillStyle = colors[1];
  ctx.fill();

  // Rolling hills
  const hillCount = 3 + Math.floor(complexity / 30);

  for (let h = 0; h < hillCount; h++) {
    const hillY = height * (0.5 + h * 0.12);
    const hillColor = colors[2 + (h % 2)] || colors[2];

    ctx.beginPath();
    ctx.moveTo(0, height);

    for (let x = 0; x <= width; x += 20) {
      const noise = fbm(x * 0.002 + h * 2, h, 4) * 100 * (1 - h * 0.2);
      const y = hillY + noise;
      ctx.lineTo(x, y);
    }

    ctx.lineTo(width, height);
    ctx.closePath();

    ctx.fillStyle = hexToRgba(hillColor, 0.9 - h * 0.1);
    ctx.fill();
  }
}

function generateMountainScenery(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  rng: SeededRandom,
  colors: string[],
  complexity: number,
  organicness: number
) {
  // Sky
  const skyGradient = ctx.createLinearGradient(0, 0, 0, height * 0.6);
  skyGradient.addColorStop(0, colors[0]);
  skyGradient.addColorStop(1, colors[1]);
  ctx.fillStyle = skyGradient;
  ctx.fillRect(0, 0, width, height);

  // Mountains
  const mountainLayers = 3 + Math.floor(complexity / 30);

  for (let layer = 0; layer < mountainLayers; layer++) {
    const baseY = height * (0.35 + layer * 0.15);
    const peakCount = 2 + Math.floor(rng.float(1, 4));
    const layerColor = interpolateColor(
      colors[2],
      colors[4] || colors[3],
      layer / mountainLayers
    );

    ctx.beginPath();
    ctx.moveTo(0, height);
    ctx.lineTo(0, baseY);

    const peaks: { x: number; y: number }[] = [];
    for (let p = 0; p < peakCount; p++) {
      peaks.push({
        x: (width * (p + 0.5 + rng.float(-0.2, 0.2))) / peakCount,
        y: baseY - rng.float(100, 300) * (1 - layer * 0.2),
      });
    }

    peaks.sort((a, b) => a.x - b.x);

    let prevX = 0;
    for (const peak of peaks) {
      // Organic mountain slope
      const midX = (prevX + peak.x) / 2;
      const midY = baseY + rng.float(-20, 20) * (organicness / 100);

      ctx.quadraticCurveTo(midX, midY, peak.x, peak.y);
      prevX = peak.x;
    }

    ctx.lineTo(width, baseY + rng.float(-20, 20));
    ctx.lineTo(width, height);
    ctx.closePath();

    ctx.fillStyle = layerColor;
    ctx.fill();
  }

  // Snow caps on front mountain
  if (complexity > 50) {
    ctx.globalCompositeOperation = "overlay";
    ctx.fillStyle = hexToRgba("#ffffff", 0.3);
    // Add snow effect at peaks
    ctx.globalCompositeOperation = "source-over";
  }
}

function interpolateColor(
  color1: string,
  color2: string,
  ratio: number
): string {
  const rgb1 = hexToRgb(color1);
  const rgb2 = hexToRgb(color2);
  return rgbToHex(
    rgb1.r + (rgb2.r - rgb1.r) * ratio,
    rgb1.g + (rgb2.g - rgb1.g) * ratio,
    rgb1.b + (rgb2.b - rgb1.b) * ratio
  );
}

function generateFloralPattern(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  rng: SeededRandom,
  colors: string[],
  complexity: number,
  organicness: number
) {
  // Background
  ctx.fillStyle = colors[0];
  ctx.fillRect(0, 0, width, height);

  // Flowers
  const flowerCount = 10 + Math.floor(complexity / 5);

  for (let i = 0; i < flowerCount; i++) {
    const x = rng.float(0, width);
    const y = rng.float(0, height);
    const size = rng.float(50, 150);
    const petalCount = rng.int(5, 8);
    const flowerColor = rng.pick(colors.slice(1, 4));
    const centerColor = rng.pick(colors.slice(2));

    drawOrganicFlower(
      ctx,
      x,
      y,
      size,
      petalCount,
      flowerColor,
      centerColor,
      rng,
      organicness
    );
  }

  // Add small accent flowers
  for (let i = 0; i < flowerCount * 2; i++) {
    const x = rng.float(0, width);
    const y = rng.float(0, height);
    const size = rng.float(15, 40);

    ctx.beginPath();
    ctx.arc(x, y, size * 0.3, 0, Math.PI * 2);
    ctx.fillStyle = hexToRgba(rng.pick(colors.slice(1)), rng.float(0.3, 0.7));
    ctx.fill();
  }
}

function drawOrganicFlower(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  petals: number,
  petalColor: string,
  centerColor: string,
  rng: SeededRandom,
  organicness: number
) {
  // Petals
  for (let i = 0; i < petals; i++) {
    const angle =
      (i / petals) * Math.PI * 2 + rng.float(-0.1, 0.1) * (organicness / 100);
    const petalSize = size * (0.8 + rng.float(-0.2, 0.2) * (organicness / 100));

    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);

    ctx.beginPath();
    ctx.ellipse(
      0,
      -petalSize * 0.5,
      petalSize * 0.3,
      petalSize * 0.5,
      0,
      0,
      Math.PI * 2
    );
    ctx.fillStyle = hexToRgba(petalColor, 0.8);
    ctx.fill();

    ctx.restore();
  }

  // Center
  ctx.beginPath();
  ctx.arc(x, y, size * 0.2, 0, Math.PI * 2);
  ctx.fillStyle = centerColor;
  ctx.fill();
}

function generateTropicalLeaves(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  rng: SeededRandom,
  colors: string[],
  complexity: number,
  organicness: number
) {
  // Background
  ctx.fillStyle = colors[0];
  ctx.fillRect(0, 0, width, height);

  const leafCount = 5 + Math.floor(complexity / 15);

  for (let i = 0; i < leafCount; i++) {
    const x = rng.float(-100, width + 100);
    const y = rng.float(-100, height + 100);
    const size = rng.float(200, 500);
    const rotation = rng.float(0, Math.PI * 2);
    const leafColor = rng.pick(colors.slice(1, 4));

    drawTropicalLeaf(ctx, x, y, size, rotation, leafColor, rng, organicness);
  }
}

function drawTropicalLeaf(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  rotation: number,
  color: string,
  rng: SeededRandom,
  organicness: number
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rotation);

  // Main leaf shape
  ctx.beginPath();
  ctx.moveTo(0, size * 0.5);

  // Left side with organic variations
  const segments = 10;
  for (let i = 0; i <= segments; i++) {
    const t = i / segments;
    const leafY = size * 0.5 - size * t;
    const baseWidth = Math.sin(t * Math.PI) * size * 0.3;
    const variation = fbm(t * 3, rng.next() * 10, 3) * 20 * (organicness / 100);

    ctx.lineTo(-baseWidth + variation, leafY);
  }

  // Right side
  for (let i = segments; i >= 0; i--) {
    const t = i / segments;
    const leafY = size * 0.5 - size * t;
    const baseWidth = Math.sin(t * Math.PI) * size * 0.3;
    const variation =
      fbm(t * 3 + 5, rng.next() * 10, 3) * 20 * (organicness / 100);

    ctx.lineTo(baseWidth + variation, leafY);
  }

  ctx.closePath();
  ctx.fillStyle = hexToRgba(color, 0.85);
  ctx.fill();

  // Central vein
  ctx.beginPath();
  ctx.moveTo(0, size * 0.5);
  ctx.lineTo(0, -size * 0.45);
  ctx.strokeStyle = hexToRgba(adjustBrightness(color, -30), 0.6);
  ctx.lineWidth = 3;
  ctx.stroke();

  // Side veins
  for (let i = 1; i < 8; i++) {
    const veinY = size * (0.4 - i * 0.1);
    const veinLength = Math.sin((i / 8) * Math.PI) * size * 0.25;

    ctx.beginPath();
    ctx.moveTo(0, veinY);
    ctx.lineTo(-veinLength, veinY + 20);
    ctx.moveTo(0, veinY);
    ctx.lineTo(veinLength, veinY + 20);
    ctx.strokeStyle = hexToRgba(adjustBrightness(color, -20), 0.4);
    ctx.lineWidth = 1.5;
    ctx.stroke();
  }

  ctx.restore();
}

function generateOceanWaves(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  rng: SeededRandom,
  colors: string[],
  complexity: number,
  organicness: number
) {
  // Sky gradient
  const skyGradient = ctx.createLinearGradient(0, 0, 0, height * 0.4);
  skyGradient.addColorStop(0, colors[0]);
  skyGradient.addColorStop(1, colors[1]);
  ctx.fillStyle = skyGradient;
  ctx.fillRect(0, 0, width, height);

  // Water base
  ctx.fillStyle = colors[2];
  ctx.fillRect(0, height * 0.4, width, height * 0.6);

  // Waves
  const waveCount = 8 + Math.floor(complexity / 10);

  for (let w = 0; w < waveCount; w++) {
    const waveY = height * (0.4 + w * 0.07);
    const amplitude = 20 + rng.float(0, 30) * (organicness / 100);
    const frequency = 0.005 + rng.float(0, 0.005);
    const phase = rng.float(0, Math.PI * 2);
    const waveColor = interpolateColor(
      colors[2],
      colors[3] || colors[2],
      w / waveCount
    );

    ctx.beginPath();
    ctx.moveTo(0, height);

    for (let x = 0; x <= width; x += 10) {
      const noise = fbm(x * 0.003 + w, w * 0.5, 3) * amplitude * 0.5;
      const y = waveY + Math.sin(x * frequency + phase) * amplitude + noise;
      ctx.lineTo(x, y);
    }

    ctx.lineTo(width, height);
    ctx.closePath();

    ctx.fillStyle = hexToRgba(waveColor, 0.7);
    ctx.fill();
  }

  // Foam highlights
  ctx.strokeStyle = hexToRgba("#ffffff", 0.2);
  ctx.lineWidth = 2;

  for (let w = 0; w < waveCount; w++) {
    const waveY = height * (0.4 + w * 0.07);

    ctx.beginPath();
    for (let x = 0; x <= width; x += 15) {
      if (rng.bool(0.3)) {
        const y = waveY + rng.float(-10, 10);
        ctx.moveTo(x, y);
        ctx.lineTo(x + rng.float(10, 30), y + rng.float(-5, 5));
      }
    }
    ctx.stroke();
  }
}

function generateSunsetScene(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  rng: SeededRandom,
  colors: string[],
  complexity: number
) {
  // Multi-color sunset sky
  const skyGradient = ctx.createLinearGradient(0, 0, 0, height);
  skyGradient.addColorStop(0, colors[0]);
  skyGradient.addColorStop(0.3, colors[1]);
  skyGradient.addColorStop(0.5, colors[2]);
  skyGradient.addColorStop(0.7, colors[3] || colors[2]);
  skyGradient.addColorStop(1, colors[4] || colors[3] || colors[2]);
  ctx.fillStyle = skyGradient;
  ctx.fillRect(0, 0, width, height);

  // Sun
  const sunX = rng.float(width * 0.3, width * 0.7);
  const sunY = height * rng.float(0.4, 0.6);
  const sunRadius = rng.float(100, 200);

  // Sun glow
  const glowGradient = ctx.createRadialGradient(
    sunX,
    sunY,
    0,
    sunX,
    sunY,
    sunRadius * 3
  );
  glowGradient.addColorStop(0, hexToRgba(colors[1], 0.6));
  glowGradient.addColorStop(0.5, hexToRgba(colors[2], 0.2));
  glowGradient.addColorStop(1, "transparent");
  ctx.fillStyle = glowGradient;
  ctx.fillRect(0, 0, width, height);

  // Sun disk
  ctx.beginPath();
  ctx.arc(sunX, sunY, sunRadius, 0, Math.PI * 2);
  ctx.fillStyle = colors[1];
  ctx.fill();

  // Silhouette ground
  ctx.beginPath();
  ctx.moveTo(0, height);

  for (let x = 0; x <= width; x += 30) {
    const noise = fbm(x * 0.002, 0, 4) * 50;
    const y = height * 0.85 + noise;
    ctx.lineTo(x, y);
  }

  ctx.lineTo(width, height);
  ctx.closePath();
  ctx.fillStyle = colors[4] || "#1a1a1a";
  ctx.fill();
}

function generateForestSilhouette(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  rng: SeededRandom,
  colors: string[],
  complexity: number
) {
  // Sky gradient
  const skyGradient = ctx.createLinearGradient(0, 0, 0, height);
  skyGradient.addColorStop(0, colors[0]);
  skyGradient.addColorStop(0.6, colors[1]);
  skyGradient.addColorStop(1, colors[2]);
  ctx.fillStyle = skyGradient;
  ctx.fillRect(0, 0, width, height);

  // Tree layers
  const layers = 3 + Math.floor(complexity / 30);

  for (let layer = 0; layer < layers; layer++) {
    const baseY = height * (0.5 + layer * 0.15);
    const treeCount = 10 + Math.floor(complexity / 5);
    const layerColor = interpolateColor(
      colors[3] || colors[2],
      colors[4] || colors[3] || "#0a0a0a",
      layer / layers
    );

    for (let t = 0; t < treeCount; t++) {
      const x = (t / treeCount) * width + rng.float(-50, 50);
      const treeHeight = rng.float(100, 250) * (1 - layer * 0.2);

      drawTreeSilhouette(ctx, x, baseY, treeHeight, rng, layerColor);
    }
  }
}

function drawTreeSilhouette(
  ctx: CanvasRenderingContext2D,
  x: number,
  baseY: number,
  height: number,
  rng: SeededRandom,
  color: string
) {
  ctx.beginPath();
  ctx.moveTo(x, baseY);

  // Triangle tree shape with variation
  const layers = 3 + rng.int(0, 2);

  for (let l = 0; l < layers; l++) {
    const layerY = baseY - height * ((l + 1) / (layers + 0.5));
    const layerWidth = height * 0.3 * (1 - l * 0.2);

    ctx.lineTo(x - layerWidth, layerY + height * 0.1);
    ctx.lineTo(x, layerY);
    ctx.lineTo(x + layerWidth, layerY + height * 0.1);
  }

  ctx.lineTo(x, baseY);
  ctx.closePath();

  ctx.fillStyle = color;
  ctx.fill();
}

function generateDesertDunes(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  rng: SeededRandom,
  colors: string[],
  complexity: number,
  organicness: number
) {
  // Sky
  const skyGradient = ctx.createLinearGradient(0, 0, 0, height * 0.5);
  skyGradient.addColorStop(0, colors[0]);
  skyGradient.addColorStop(1, colors[1]);
  ctx.fillStyle = skyGradient;
  ctx.fillRect(0, 0, width, height);

  // Dune layers
  const duneCount = 4 + Math.floor(complexity / 25);

  for (let d = 0; d < duneCount; d++) {
    const baseY = height * (0.4 + d * 0.12);
    const duneColor = interpolateColor(
      colors[2],
      colors[3] || colors[2],
      d / duneCount
    );

    ctx.beginPath();
    ctx.moveTo(0, height);

    for (let x = 0; x <= width; x += 20) {
      const noise1 = fbm(x * 0.001 + d, d, 3) * 100;
      const noise2 = Math.sin(x * 0.003 + d) * 50 * (organicness / 100);
      const y = baseY + noise1 + noise2;
      ctx.lineTo(x, y);
    }

    ctx.lineTo(width, height);
    ctx.closePath();

    ctx.fillStyle = duneColor;
    ctx.fill();
  }
}

function generateNorthernLightsScene(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  rng: SeededRandom,
  colors: string[],
  complexity: number,
  organicness: number
) {
  // Dark sky
  ctx.fillStyle = "#0a0a1a";
  ctx.fillRect(0, 0, width, height);

  // Stars
  for (let i = 0; i < 300; i++) {
    const x = rng.float(0, width);
    const y = rng.float(0, height * 0.7);
    const size = rng.float(0.5, 2);

    ctx.beginPath();
    ctx.arc(x, y, size, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(255,255,255,${rng.float(0.3, 0.8)})`;
    ctx.fill();
  }

  // Aurora bands
  const auroraColors = ["#22d3ee", "#10b981", "#a855f7", "#ec4899"];
  const bandCount = 4 + Math.floor(complexity / 20);

  for (let b = 0; b < bandCount; b++) {
    const baseY = rng.float(height * 0.1, height * 0.5);
    const color = rng.pick(auroraColors);

    ctx.beginPath();
    for (let x = 0; x <= width; x += 15) {
      const noise = fbm(x * 0.002 + b * 3, b, 4) * 150 * (organicness / 100);
      const y = baseY + noise;

      if (x === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }

    ctx.lineTo(width, height);
    ctx.lineTo(0, height);
    ctx.closePath();

    const gradient = ctx.createLinearGradient(0, baseY - 100, 0, baseY + 300);
    gradient.addColorStop(0, "transparent");
    gradient.addColorStop(0.2, hexToRgba(color, 0.6));
    gradient.addColorStop(0.5, hexToRgba(color, 0.3));
    gradient.addColorStop(1, "transparent");

    ctx.fillStyle = gradient;
    ctx.globalCompositeOperation = "screen";
    ctx.fill();
  }

  ctx.globalCompositeOperation = "source-over";

  // Ground silhouette with trees
  ctx.beginPath();
  ctx.moveTo(0, height);

  for (let x = 0; x <= width; x += 30) {
    const noise = fbm(x * 0.002, 0, 3) * 30;
    const y = height * 0.85 + noise;
    ctx.lineTo(x, y);
  }

  ctx.lineTo(width, height);
  ctx.closePath();
  ctx.fillStyle = "#0a0a0a";
  ctx.fill();
}

function generateWatercolorWash(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  rng: SeededRandom,
  colors: string[],
  complexity: number,
  organicness: number
) {
  // Light paper background
  ctx.fillStyle = "#faf8f5";
  ctx.fillRect(0, 0, width, height);

  // Watercolor washes
  const washCount = 5 + Math.floor(complexity / 15);

  for (let w = 0; w < washCount; w++) {
    const cx = rng.float(0, width);
    const cy = rng.float(0, height);
    const size = rng.float(300, 800);
    const color = rng.pick(colors.slice(1));

    drawWatercolorBlob(ctx, cx, cy, size, color, rng, organicness);
  }

  // Add paper texture
  addPaperTexture(ctx, width, height, rng);
}

function drawWatercolorBlob(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  color: string,
  rng: SeededRandom,
  organicness: number
) {
  // Multiple overlapping shapes for watercolor effect
  for (let layer = 0; layer < 3; layer++) {
    ctx.beginPath();

    const points = 12;
    for (let i = 0; i <= points; i++) {
      const angle = (i / points) * Math.PI * 2;
      const r = size * (0.5 + rng.float(0, 0.5) * (organicness / 100));
      const noise =
        fbm(Math.cos(angle) + layer, Math.sin(angle) + layer, 3) * size * 0.3;

      const px = x + Math.cos(angle) * (r + noise);
      const py = y + Math.sin(angle) * (r + noise);

      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }

    ctx.closePath();
    ctx.fillStyle = hexToRgba(color, 0.15 - layer * 0.03);
    ctx.fill();
  }
}

function generateInkSplashArt(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  rng: SeededRandom,
  colors: string[],
  complexity: number,
  organicness: number
) {
  // Paper background
  ctx.fillStyle = colors[0];
  ctx.fillRect(0, 0, width, height);

  // Main ink splashes
  const splashCount = 3 + Math.floor(complexity / 20);

  for (let s = 0; s < splashCount; s++) {
    const x = rng.float(width * 0.2, width * 0.8);
    const y = rng.float(height * 0.2, height * 0.8);
    const size = rng.float(200, 500);
    const color = rng.pick(colors.slice(1));

    drawInkSplash(ctx, x, y, size, color, rng, organicness);
  }

  // Ink drips
  for (let d = 0; d < complexity / 5; d++) {
    const x = rng.float(0, width);
    const startY = rng.float(0, height * 0.7);
    const length = rng.float(50, 200);
    const color = rng.pick(colors.slice(1));

    ctx.beginPath();
    ctx.moveTo(x, startY);

    let currentX = x;
    for (let dy = 0; dy < length; dy += 5) {
      currentX += rng.float(-2, 2) * (organicness / 100);
      ctx.lineTo(currentX, startY + dy);
    }

    ctx.strokeStyle = hexToRgba(color, rng.float(0.5, 0.9));
    ctx.lineWidth = rng.float(1, 4);
    ctx.lineCap = "round";
    ctx.stroke();
  }
}

function drawInkSplash(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  color: string,
  rng: SeededRandom,
  organicness: number
) {
  // Central blob
  ctx.beginPath();
  const points = 15;

  for (let i = 0; i <= points; i++) {
    const angle = (i / points) * Math.PI * 2;
    const r = size * (0.3 + rng.float(0, 0.4) * (organicness / 100));
    const noise = fbm(Math.cos(angle) * 2, Math.sin(angle) * 2, 4) * size * 0.2;

    const px = x + Math.cos(angle) * (r + noise);
    const py = y + Math.sin(angle) * (r + noise);

    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }

  ctx.closePath();
  ctx.fillStyle = hexToRgba(color, 0.85);
  ctx.fill();

  // Splash droplets
  for (let d = 0; d < 10; d++) {
    const angle = rng.float(0, Math.PI * 2);
    const dist = size * rng.float(0.5, 1.2);
    const dropX = x + Math.cos(angle) * dist;
    const dropY = y + Math.sin(angle) * dist;
    const dropSize = rng.float(5, 20);

    ctx.beginPath();
    ctx.arc(dropX, dropY, dropSize, 0, Math.PI * 2);
    ctx.fillStyle = hexToRgba(color, rng.float(0.5, 0.9));
    ctx.fill();
  }
}

function addOrganicTexture(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  rng: SeededRandom,
  organicness: number
) {
  if (organicness < 30) return;

  const imageData = ctx.getImageData(0, 0, width, height);
  const data = imageData.data;

  // Add subtle noise for organic feel
  const noiseAmount = (organicness / 100) * 8;

  for (let i = 0; i < data.length; i += 4) {
    const noise = (rng.next() - 0.5) * noiseAmount;
    data[i] = Math.max(0, Math.min(255, data[i] + noise));
    data[i + 1] = Math.max(0, Math.min(255, data[i + 1] + noise));
    data[i + 2] = Math.max(0, Math.min(255, data[i + 2] + noise));
  }

  ctx.putImageData(imageData, 0, 0);
}

function addPaperTexture(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  rng: SeededRandom
) {
  const imageData = ctx.getImageData(0, 0, width, height);
  const data = imageData.data;

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const idx = (y * width + x) * 4;
      const noise = (rng.next() - 0.5) * 10;
      const fiber = fbm(x / 50, y / 50, 2) * 5;

      data[idx] = Math.max(0, Math.min(255, data[idx] + noise + fiber));
      data[idx + 1] = Math.max(0, Math.min(255, data[idx + 1] + noise + fiber));
      data[idx + 2] = Math.max(0, Math.min(255, data[idx + 2] + noise + fiber));
    }
  }

  ctx.putImageData(imageData, 0, 0);
}

function adjustBrightness(hex: string, amount: number): string {
  const rgb = hexToRgb(hex);
  return rgbToHex(
    Math.max(0, Math.min(255, rgb.r + amount)),
    Math.max(0, Math.min(255, rgb.g + amount)),
    Math.max(0, Math.min(255, rgb.b + amount))
  );
}
