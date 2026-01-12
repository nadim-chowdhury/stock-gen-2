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
import { hexToRgb, hexToRgba } from "../../lib/colors";
import { generateMetadata, StockMetadata } from "../../lib/metadata";

const VECTOR_TYPES = [
  { value: "icons", label: "Icon Set Pattern" },
  { value: "badges", label: "Badge Collection" },
  { value: "arrows", label: "Arrow Compositions" },
  { value: "lines", label: "Line Art" },
  { value: "dots", label: "Dot Grid Pattern" },
  { value: "shapes", label: "Abstract Shapes" },
  { value: "ribbons", label: "Ribbon Banners" },
  { value: "frames", label: "Decorative Frames" },
  { value: "dividers", label: "Section Dividers" },
  { value: "corners", label: "Corner Ornaments" },
  { value: "borders", label: "Seamless Borders" },
  { value: "infographic", label: "Infographic Elements" },
];

const STYLE_OPTIONS = [
  { value: "minimal", label: "Minimal Clean" },
  { value: "bold", label: "Bold & Thick" },
  { value: "thin", label: "Thin Lines" },
  { value: "hand-drawn", label: "Hand-Drawn Feel" },
  { value: "geometric", label: "Geometric Sharp" },
  { value: "rounded", label: "Rounded Soft" },
];

const COLOR_SCHEMES = [
  { value: "mono-dark", label: "Monochrome Dark" },
  { value: "mono-light", label: "Monochrome Light" },
  { value: "duo-tone", label: "Duo-Tone" },
  { value: "colorful", label: "Colorful" },
  { value: "pastel", label: "Pastel" },
  { value: "neon", label: "Neon Accent" },
];

export default function VectorsGenerator() {
  const [vectorType, setVectorType] = useState("shapes");
  const [style, setStyle] = useState("minimal");
  const [colorScheme, setColorScheme] = useState("mono-dark");
  const [density, setDensity] = useState(50);
  const [strokeWeight, setStrokeWeight] = useState(3);
  const [metadata, setMetadata] = useState<StockMetadata | null>(null);

  const generate = useCallback(
    (canvas: HTMLCanvasElement) => {
      const ctx = canvas.getContext("2d")!;
      const { width, height } = canvas;

      const seed = createUniqueSeed();
      const rng = new SeededRandom(seed);
      initNoise(seed);

      const colors = getVectorColors(colorScheme, rng);
      const lineWidth =
        strokeWeight * (style === "bold" ? 2 : style === "thin" ? 0.5 : 1);

      // Background
      ctx.fillStyle = colors.background;
      ctx.fillRect(0, 0, width, height);

      switch (vectorType) {
        case "icons":
          generateIconPattern(
            ctx,
            width,
            height,
            rng,
            colors,
            density,
            lineWidth,
            style
          );
          break;
        case "badges":
          generateBadgeCollection(
            ctx,
            width,
            height,
            rng,
            colors,
            density,
            lineWidth,
            style
          );
          break;
        case "arrows":
          generateArrowComposition(
            ctx,
            width,
            height,
            rng,
            colors,
            density,
            lineWidth,
            style
          );
          break;
        case "lines":
          generateLineArt(
            ctx,
            width,
            height,
            rng,
            colors,
            density,
            lineWidth,
            style
          );
          break;
        case "dots":
          generateDotGrid(ctx, width, height, rng, colors, density, style);
          break;
        case "shapes":
          generateAbstractShapes(
            ctx,
            width,
            height,
            rng,
            colors,
            density,
            lineWidth,
            style
          );
          break;
        case "ribbons":
          generateRibbonBanners(
            ctx,
            width,
            height,
            rng,
            colors,
            density,
            lineWidth,
            style
          );
          break;
        case "frames":
          generateDecorativeFrames(
            ctx,
            width,
            height,
            rng,
            colors,
            density,
            lineWidth,
            style
          );
          break;
        case "dividers":
          generateSectionDividers(
            ctx,
            width,
            height,
            rng,
            colors,
            density,
            lineWidth,
            style
          );
          break;
        case "corners":
          generateCornerOrnaments(
            ctx,
            width,
            height,
            rng,
            colors,
            density,
            lineWidth,
            style
          );
          break;
        case "borders":
          generateSeamlessBorders(
            ctx,
            width,
            height,
            rng,
            colors,
            density,
            lineWidth,
            style
          );
          break;
        case "infographic":
          generateInfographicElements(
            ctx,
            width,
            height,
            rng,
            colors,
            density,
            lineWidth,
            style
          );
          break;
      }

      setMetadata(
        generateMetadata("geometric", colorScheme, vectorType + " vector")
      );
    },
    [vectorType, style, colorScheme, density, strokeWeight]
  );

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-white mb-2">
          Vector Graphics Generator
        </h1>
        <p className="text-zinc-400">
          Create clean vector-style graphics: icons, badges, line art, and
          decorative elements.
        </p>
      </div>

      <div className="grid lg:grid-cols-3 gap-8">
        <div className="lg:col-span-1 space-y-6">
          <Card variant="glass" padding="md">
            <h3 className="text-sm font-semibold text-zinc-300 mb-4">
              Vector Settings
            </h3>

            <div className="space-y-5">
              <Select
                label="Vector Type"
                options={VECTOR_TYPES}
                value={vectorType}
                onChange={setVectorType}
              />

              <Select
                label="Style"
                options={STYLE_OPTIONS}
                value={style}
                onChange={setStyle}
              />

              <Select
                label="Color Scheme"
                options={COLOR_SCHEMES}
                value={colorScheme}
                onChange={setColorScheme}
              />

              <Slider
                label="Density"
                value={density}
                min={20}
                max={100}
                onChange={setDensity}
                unit="%"
              />

              <Slider
                label="Stroke Weight"
                value={strokeWeight}
                min={1}
                max={8}
                onChange={setStrokeWeight}
                unit="px"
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
            <BatchGenerator generate={generate} generatorName="vectors" />
          </Card>
        </div>
      </div>
    </div>
  );
}

interface VectorColors {
  background: string;
  primary: string;
  secondary: string;
  accent: string;
  stroke: string;
}

function getVectorColors(scheme: string, rng: SeededRandom): VectorColors {
  const schemes: Record<string, VectorColors> = {
    "mono-dark": {
      background: "#ffffff",
      primary: "#1a1a1a",
      secondary: "#4a4a4a",
      accent: "#2a2a2a",
      stroke: "#1a1a1a",
    },
    "mono-light": {
      background: "#1a1a1a",
      primary: "#ffffff",
      secondary: "#cccccc",
      accent: "#eeeeee",
      stroke: "#ffffff",
    },
    "duo-tone": {
      background: "#fafafa",
      primary: "#1a1a1a",
      secondary: rng.pick([
        "#3b82f6",
        "#10b981",
        "#f59e0b",
        "#ef4444",
        "#8b5cf6",
      ]),
      accent: "#e5e5e5",
      stroke: "#1a1a1a",
    },
    colorful: {
      background: "#ffffff",
      primary: rng.pick(["#ef4444", "#3b82f6", "#10b981", "#f59e0b"]),
      secondary: rng.pick(["#8b5cf6", "#ec4899", "#06b6d4", "#84cc16"]),
      accent: rng.pick(["#fcd34d", "#a5b4fc", "#86efac", "#fca5a5"]),
      stroke: "#1f2937",
    },
    pastel: {
      background: "#fefefe",
      primary: rng.pick(["#fca5a5", "#a5b4fc", "#86efac", "#fcd34d"]),
      secondary: rng.pick(["#c4b5fd", "#fbcfe8", "#a7f3d0", "#fed7aa"]),
      accent: "#f5f5f5",
      stroke: "#9ca3af",
    },
    neon: {
      background: "#0a0a0a",
      primary: rng.pick(["#00ff00", "#ff00ff", "#00ffff", "#ffff00"]),
      secondary: rng.pick(["#ff0080", "#80ff00", "#0080ff", "#ff8000"]),
      accent: "#1a1a1a",
      stroke: "#ffffff",
    },
  };

  return schemes[scheme] || schemes["mono-dark"];
}

function generateIconPattern(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  rng: SeededRandom,
  colors: VectorColors,
  density: number,
  lineWidth: number,
  style: string
) {
  const gridSize = 150 - density;
  const cols = Math.ceil(width / gridSize);
  const rows = Math.ceil(height / gridSize);

  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      const x = col * gridSize + gridSize / 2;
      const y = row * gridSize + gridSize / 2;
      const iconSize = gridSize * 0.5;

      const iconType = rng.int(0, 7);
      const color = rng.bool(0.3) ? colors.secondary : colors.primary;

      ctx.save();
      ctx.translate(x, y);

      if (style === "hand-drawn") {
        ctx.rotate(rng.float(-0.05, 0.05));
      }

      drawIcon(ctx, iconType, iconSize, color, lineWidth, style);

      ctx.restore();
    }
  }
}

function drawIcon(
  ctx: CanvasRenderingContext2D,
  type: number,
  size: number,
  color: string,
  lineWidth: number,
  style: string
) {
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = lineWidth;
  ctx.lineCap = style === "rounded" ? "round" : "square";
  ctx.lineJoin = style === "rounded" ? "round" : "miter";

  const half = size / 2;

  switch (type) {
    case 0: // Circle
      ctx.beginPath();
      ctx.arc(0, 0, half * 0.8, 0, Math.PI * 2);
      ctx.stroke();
      break;
    case 1: // Square
      ctx.strokeRect(-half * 0.7, -half * 0.7, size * 0.7, size * 0.7);
      break;
    case 2: // Triangle
      ctx.beginPath();
      ctx.moveTo(0, -half * 0.8);
      ctx.lineTo(half * 0.7, half * 0.6);
      ctx.lineTo(-half * 0.7, half * 0.6);
      ctx.closePath();
      ctx.stroke();
      break;
    case 3: // Star
      drawStar(ctx, 0, 0, half * 0.4, half * 0.8, 5);
      ctx.stroke();
      break;
    case 4: // Cross
      ctx.beginPath();
      ctx.moveTo(-half * 0.6, 0);
      ctx.lineTo(half * 0.6, 0);
      ctx.moveTo(0, -half * 0.6);
      ctx.lineTo(0, half * 0.6);
      ctx.stroke();
      break;
    case 5: // Diamond
      ctx.beginPath();
      ctx.moveTo(0, -half * 0.8);
      ctx.lineTo(half * 0.6, 0);
      ctx.lineTo(0, half * 0.8);
      ctx.lineTo(-half * 0.6, 0);
      ctx.closePath();
      ctx.stroke();
      break;
    case 6: // Hexagon
      ctx.beginPath();
      for (let i = 0; i < 6; i++) {
        const angle = (i / 6) * Math.PI * 2 - Math.PI / 2;
        const px = Math.cos(angle) * half * 0.7;
        const py = Math.sin(angle) * half * 0.7;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.stroke();
      break;
    case 7: // Heart
      ctx.beginPath();
      ctx.moveTo(0, half * 0.6);
      ctx.bezierCurveTo(
        -half * 0.8,
        half * 0.2,
        -half * 0.8,
        -half * 0.4,
        0,
        -half * 0.2
      );
      ctx.bezierCurveTo(
        half * 0.8,
        -half * 0.4,
        half * 0.8,
        half * 0.2,
        0,
        half * 0.6
      );
      ctx.stroke();
      break;
  }
}

function drawStar(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  innerR: number,
  outerR: number,
  points: number
) {
  ctx.beginPath();
  for (let i = 0; i < points * 2; i++) {
    const angle = (i / (points * 2)) * Math.PI * 2 - Math.PI / 2;
    const r = i % 2 === 0 ? outerR : innerR;
    const x = cx + Math.cos(angle) * r;
    const y = cy + Math.sin(angle) * r;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
}

function generateBadgeCollection(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  rng: SeededRandom,
  colors: VectorColors,
  density: number,
  lineWidth: number,
  style: string
) {
  const badgeCount = 6 + Math.floor(density / 15);

  for (let i = 0; i < badgeCount; i++) {
    const x = rng.float(width * 0.15, width * 0.85);
    const y = rng.float(height * 0.15, height * 0.85);
    const size = rng.float(100, 250);
    const type = rng.int(0, 4);

    drawBadge(ctx, x, y, size, type, colors, lineWidth, style, rng);
  }
}

function drawBadge(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  type: number,
  colors: VectorColors,
  lineWidth: number,
  style: string,
  rng: SeededRandom
) {
  ctx.save();
  ctx.translate(x, y);

  ctx.strokeStyle = colors.stroke;
  ctx.fillStyle = colors.accent;
  ctx.lineWidth = lineWidth;

  switch (type) {
    case 0: // Circle badge
      ctx.beginPath();
      ctx.arc(0, 0, size / 2, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Inner circle
      ctx.beginPath();
      ctx.arc(0, 0, size * 0.35, 0, Math.PI * 2);
      ctx.stroke();
      break;

    case 1: // Ribbon badge
      ctx.beginPath();
      ctx.arc(0, 0, size / 2, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Ribbons
      ctx.beginPath();
      ctx.moveTo(-size * 0.3, size * 0.4);
      ctx.lineTo(-size * 0.4, size * 0.8);
      ctx.lineTo(-size * 0.2, size * 0.6);
      ctx.lineTo(0, size * 0.8);
      ctx.lineTo(size * 0.2, size * 0.6);
      ctx.lineTo(size * 0.4, size * 0.8);
      ctx.lineTo(size * 0.3, size * 0.4);
      ctx.fillStyle = colors.secondary;
      ctx.fill();
      ctx.stroke();
      break;

    case 2: // Shield badge
      ctx.beginPath();
      ctx.moveTo(0, -size * 0.5);
      ctx.lineTo(size * 0.4, -size * 0.3);
      ctx.lineTo(size * 0.4, size * 0.1);
      ctx.quadraticCurveTo(size * 0.3, size * 0.5, 0, size * 0.6);
      ctx.quadraticCurveTo(-size * 0.3, size * 0.5, -size * 0.4, size * 0.1);
      ctx.lineTo(-size * 0.4, -size * 0.3);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      break;

    case 3: // Star badge
      drawStar(ctx, 0, 0, size * 0.25, size * 0.5, 8);
      ctx.fill();
      ctx.stroke();
      break;

    case 4: // Hexagon badge
      ctx.beginPath();
      for (let i = 0; i < 6; i++) {
        const angle = (i / 6) * Math.PI * 2 - Math.PI / 2;
        const px = Math.cos(angle) * size * 0.5;
        const py = Math.sin(angle) * size * 0.5;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      break;
  }

  ctx.restore();
}

function generateArrowComposition(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  rng: SeededRandom,
  colors: VectorColors,
  density: number,
  lineWidth: number,
  style: string
) {
  const arrowCount = 20 + Math.floor(density / 3);

  for (let i = 0; i < arrowCount; i++) {
    const x = rng.float(0, width);
    const y = rng.float(0, height);
    const length = rng.float(50, 200);
    const angle = rng.float(0, Math.PI * 2);
    const color = rng.bool(0.2) ? colors.secondary : colors.primary;

    drawArrow(ctx, x, y, length, angle, color, lineWidth, style, rng);
  }
}

function drawArrow(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  length: number,
  angle: number,
  color: string,
  lineWidth: number,
  style: string,
  rng: SeededRandom
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);

  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = lineWidth;
  ctx.lineCap = style === "rounded" ? "round" : "square";

  // Arrow shaft
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(length, 0);
  ctx.stroke();

  // Arrow head
  const headSize = Math.min(length * 0.3, 20);
  ctx.beginPath();
  ctx.moveTo(length, 0);
  ctx.lineTo(length - headSize, -headSize * 0.5);
  ctx.lineTo(length - headSize, headSize * 0.5);
  ctx.closePath();
  ctx.fill();

  ctx.restore();
}

function generateLineArt(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  rng: SeededRandom,
  colors: VectorColors,
  density: number,
  lineWidth: number,
  style: string
) {
  const lineCount = 30 + Math.floor(density / 2);

  ctx.strokeStyle = colors.primary;
  ctx.lineWidth = lineWidth;
  ctx.lineCap = style === "rounded" ? "round" : "square";

  for (let i = 0; i < lineCount; i++) {
    const startX = rng.float(0, width);
    const startY = rng.float(0, height);
    const segments = rng.int(2, 6);

    ctx.beginPath();
    ctx.moveTo(startX, startY);

    let x = startX;
    let y = startY;

    for (let s = 0; s < segments; s++) {
      const angle = rng.float(0, Math.PI * 2);
      const dist = rng.float(50, 200);

      x += Math.cos(angle) * dist;
      y += Math.sin(angle) * dist;

      if (style === "hand-drawn") {
        // Slightly wavy lines
        const midX = (x + ctx.canvas.width) / 2;
        const midY = (y + ctx.canvas.height) / 2;
        ctx.quadraticCurveTo(
          midX + rng.float(-10, 10),
          midY + rng.float(-10, 10),
          x,
          y
        );
      } else {
        ctx.lineTo(x, y);
      }
    }

    ctx.stroke();
  }
}

function generateDotGrid(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  rng: SeededRandom,
  colors: VectorColors,
  density: number,
  style: string
) {
  const spacing = 80 - density / 2;
  const cols = Math.ceil(width / spacing);
  const rows = Math.ceil(height / spacing);

  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      const x = col * spacing + spacing / 2;
      const y = row * spacing + spacing / 2;

      const offset = style === "hand-drawn" ? rng.float(-3, 3) : 0;
      const sizeMod = rng.float(0.5, 1.5);
      const baseSize = 5 + density / 20;

      const color = rng.bool(0.1) ? colors.secondary : colors.primary;

      ctx.beginPath();
      ctx.arc(x + offset, y + offset, baseSize * sizeMod, 0, Math.PI * 2);
      ctx.fillStyle = hexToRgba(color, rng.float(0.5, 1));
      ctx.fill();
    }
  }
}

function generateAbstractShapes(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  rng: SeededRandom,
  colors: VectorColors,
  density: number,
  lineWidth: number,
  style: string
) {
  const shapeCount = 15 + Math.floor(density / 5);

  for (let i = 0; i < shapeCount; i++) {
    const x = rng.float(0, width);
    const y = rng.float(0, height);
    const size = rng.float(50, 200);
    const shapeType = rng.int(0, 5);
    const filled = rng.bool(0.4);
    const color = rng.pick([colors.primary, colors.secondary, colors.accent]);

    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rng.float(0, Math.PI * 2));

    ctx.strokeStyle = colors.stroke;
    ctx.fillStyle = color;
    ctx.lineWidth = lineWidth;

    ctx.beginPath();

    switch (shapeType) {
      case 0: // Circle
        ctx.arc(0, 0, size / 2, 0, Math.PI * 2);
        break;
      case 1: // Rectangle
        ctx.rect(-size / 2, -size / 3, size, size * 0.66);
        break;
      case 2: // Triangle
        ctx.moveTo(0, -size / 2);
        ctx.lineTo(size / 2, size / 2);
        ctx.lineTo(-size / 2, size / 2);
        ctx.closePath();
        break;
      case 3: // Semi-circle
        ctx.arc(0, 0, size / 2, 0, Math.PI);
        ctx.closePath();
        break;
      case 4: // Quarter circle
        ctx.moveTo(0, 0);
        ctx.arc(0, 0, size / 2, 0, Math.PI / 2);
        ctx.closePath();
        break;
      case 5: // Pill shape
        const pillWidth = size;
        const pillHeight = size / 3;
        ctx.moveTo(-pillWidth / 2 + pillHeight / 2, -pillHeight / 2);
        ctx.arc(
          pillWidth / 2 - pillHeight / 2,
          0,
          pillHeight / 2,
          -Math.PI / 2,
          Math.PI / 2
        );
        ctx.arc(
          -pillWidth / 2 + pillHeight / 2,
          0,
          pillHeight / 2,
          Math.PI / 2,
          -Math.PI / 2
        );
        ctx.closePath();
        break;
    }

    if (filled) {
      ctx.fill();
    }
    ctx.stroke();

    ctx.restore();
  }
}

function generateRibbonBanners(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  rng: SeededRandom,
  colors: VectorColors,
  density: number,
  lineWidth: number,
  style: string
) {
  const ribbonCount = 3 + Math.floor(density / 25);

  for (let i = 0; i < ribbonCount; i++) {
    const x = rng.float(width * 0.2, width * 0.8);
    const y = rng.float(height * 0.2, height * 0.8);
    const ribbonWidth = rng.float(300, 600);
    const ribbonHeight = rng.float(60, 120);

    drawRibbon(
      ctx,
      x,
      y,
      ribbonWidth,
      ribbonHeight,
      colors,
      lineWidth,
      style,
      rng
    );
  }
}

function drawRibbon(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  ribbonWidth: number,
  height: number,
  colors: VectorColors,
  lineWidth: number,
  style: string,
  rng: SeededRandom
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rng.float(-0.1, 0.1));

  // Main ribbon body
  ctx.beginPath();
  ctx.rect(-ribbonWidth / 2, -height / 2, ribbonWidth, height);
  ctx.fillStyle = colors.secondary;
  ctx.fill();
  ctx.strokeStyle = colors.stroke;
  ctx.lineWidth = lineWidth;
  ctx.stroke();

  // Left fold
  ctx.beginPath();
  ctx.moveTo(-ribbonWidth / 2, -height / 2);
  ctx.lineTo(-ribbonWidth / 2 - height * 0.5, 0);
  ctx.lineTo(-ribbonWidth / 2, height / 2);
  ctx.fillStyle = hexToRgba(colors.secondary, 0.7);
  ctx.fill();
  ctx.stroke();

  // Right fold
  ctx.beginPath();
  ctx.moveTo(ribbonWidth / 2, -height / 2);
  ctx.lineTo(ribbonWidth / 2 + height * 0.5, 0);
  ctx.lineTo(ribbonWidth / 2, height / 2);
  ctx.fill();
  ctx.stroke();

  ctx.restore();
}

function generateDecorativeFrames(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  rng: SeededRandom,
  colors: VectorColors,
  density: number,
  lineWidth: number,
  style: string
) {
  const frameCount = 2 + Math.floor(density / 30);

  for (let i = 0; i < frameCount; i++) {
    const x = rng.float(width * 0.2, width * 0.8);
    const y = rng.float(height * 0.2, height * 0.8);
    const frameWidth = rng.float(200, 500);
    const frameHeight = rng.float(200, 400);

    drawFrame(
      ctx,
      x,
      y,
      frameWidth,
      frameHeight,
      colors,
      lineWidth,
      style,
      rng
    );
  }
}

function drawFrame(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  frameWidth: number,
  frameHeight: number,
  colors: VectorColors,
  lineWidth: number,
  style: string,
  rng: SeededRandom
) {
  ctx.strokeStyle = colors.primary;
  ctx.lineWidth = lineWidth;

  const left = x - frameWidth / 2;
  const top = y - frameHeight / 2;

  // Main frame
  ctx.strokeRect(left, top, frameWidth, frameHeight);

  // Inner frame
  const inset = 15;
  ctx.strokeRect(
    left + inset,
    top + inset,
    frameWidth - inset * 2,
    frameHeight - inset * 2
  );

  // Corner decorations
  const cornerSize = 20;

  [
    [left, top],
    [left + frameWidth, top],
    [left, top + frameHeight],
    [left + frameWidth, top + frameHeight],
  ].forEach(([cx, cy], index) => {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate((index * Math.PI) / 2);

    ctx.beginPath();
    ctx.moveTo(0, cornerSize);
    ctx.lineTo(0, 0);
    ctx.lineTo(cornerSize, 0);
    ctx.stroke();

    ctx.restore();
  });
}

function generateSectionDividers(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  rng: SeededRandom,
  colors: VectorColors,
  density: number,
  lineWidth: number,
  style: string
) {
  const dividerCount = 5 + Math.floor(density / 15);

  for (let i = 0; i < dividerCount; i++) {
    const y = (height / (dividerCount + 1)) * (i + 1);
    const dividerType = rng.int(0, 4);

    drawDivider(ctx, width, y, dividerType, colors, lineWidth, style, rng);
  }
}

function drawDivider(
  ctx: CanvasRenderingContext2D,
  width: number,
  y: number,
  type: number,
  colors: VectorColors,
  lineWidth: number,
  style: string,
  rng: SeededRandom
) {
  ctx.strokeStyle = colors.primary;
  ctx.fillStyle = colors.primary;
  ctx.lineWidth = lineWidth;

  const padding = width * 0.1;
  const centerX = width / 2;

  switch (type) {
    case 0: // Simple line with center diamond
      ctx.beginPath();
      ctx.moveTo(padding, y);
      ctx.lineTo(centerX - 30, y);
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(centerX, y - 15);
      ctx.lineTo(centerX + 15, y);
      ctx.lineTo(centerX, y + 15);
      ctx.lineTo(centerX - 15, y);
      ctx.closePath();
      ctx.fill();

      ctx.beginPath();
      ctx.moveTo(centerX + 30, y);
      ctx.lineTo(width - padding, y);
      ctx.stroke();
      break;

    case 1: // Dotted line
      for (let x = padding; x < width - padding; x += 20) {
        ctx.beginPath();
        ctx.arc(x, y, 3, 0, Math.PI * 2);
        ctx.fill();
      }
      break;

    case 2: // Wavy line
      ctx.beginPath();
      ctx.moveTo(padding, y);
      for (let x = padding; x < width - padding; x += 20) {
        const waveY = y + Math.sin(x * 0.05) * 10;
        ctx.lineTo(x, waveY);
      }
      ctx.stroke();
      break;

    case 3: // Double line
      ctx.beginPath();
      ctx.moveTo(padding, y - 5);
      ctx.lineTo(width - padding, y - 5);
      ctx.moveTo(padding, y + 5);
      ctx.lineTo(width - padding, y + 5);
      ctx.stroke();
      break;

    case 4: // Line with arrows
      ctx.beginPath();
      ctx.moveTo(padding + 30, y);
      ctx.lineTo(width - padding - 30, y);
      ctx.stroke();

      // Left arrow
      ctx.beginPath();
      ctx.moveTo(padding, y);
      ctx.lineTo(padding + 20, y - 10);
      ctx.lineTo(padding + 20, y + 10);
      ctx.closePath();
      ctx.fill();

      // Right arrow
      ctx.beginPath();
      ctx.moveTo(width - padding, y);
      ctx.lineTo(width - padding - 20, y - 10);
      ctx.lineTo(width - padding - 20, y + 10);
      ctx.closePath();
      ctx.fill();
      break;
  }
}

function generateCornerOrnaments(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  rng: SeededRandom,
  colors: VectorColors,
  density: number,
  lineWidth: number,
  style: string
) {
  const ornamentSize = 150 + density;

  // Four corners
  const corners = [
    { x: 0, y: 0, rotation: 0 },
    { x: width, y: 0, rotation: Math.PI / 2 },
    { x: width, y: height, rotation: Math.PI },
    { x: 0, y: height, rotation: -Math.PI / 2 },
  ];

  for (const corner of corners) {
    drawCornerOrnament(
      ctx,
      corner.x,
      corner.y,
      ornamentSize,
      corner.rotation,
      colors,
      lineWidth,
      style,
      rng
    );
  }
}

function drawCornerOrnament(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  rotation: number,
  colors: VectorColors,
  lineWidth: number,
  style: string,
  rng: SeededRandom
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rotation);

  ctx.strokeStyle = colors.primary;
  ctx.fillStyle = colors.secondary;
  ctx.lineWidth = lineWidth;

  // Main corner lines
  ctx.beginPath();
  ctx.moveTo(0, size);
  ctx.lineTo(0, 0);
  ctx.lineTo(size, 0);
  ctx.stroke();

  // Decorative swirls
  ctx.beginPath();
  ctx.arc(size * 0.3, size * 0.3, size * 0.15, Math.PI, Math.PI * 1.5);
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(size * 0.5, size * 0.5, size * 0.1, Math.PI, Math.PI * 1.5);
  ctx.stroke();

  // Corner flourish
  ctx.beginPath();
  ctx.moveTo(size * 0.6, 0);
  ctx.quadraticCurveTo(size * 0.4, size * 0.2, size * 0.2, size * 0.2);
  ctx.stroke();

  ctx.restore();
}

function generateSeamlessBorders(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  rng: SeededRandom,
  colors: VectorColors,
  density: number,
  lineWidth: number,
  style: string
) {
  const borderWidth = 100 + density;

  ctx.strokeStyle = colors.primary;
  ctx.fillStyle = colors.secondary;
  ctx.lineWidth = lineWidth;

  // Top border pattern
  const patternWidth = 100;

  for (let x = 0; x < width; x += patternWidth) {
    drawBorderPattern(
      ctx,
      x,
      0,
      patternWidth,
      borderWidth,
      colors,
      lineWidth,
      0
    );
    drawBorderPattern(
      ctx,
      x,
      height - borderWidth,
      patternWidth,
      borderWidth,
      colors,
      lineWidth,
      Math.PI
    );
  }

  // Side borders
  for (let y = borderWidth; y < height - borderWidth; y += patternWidth) {
    drawBorderPattern(
      ctx,
      0,
      y,
      borderWidth,
      patternWidth,
      colors,
      lineWidth,
      -Math.PI / 2
    );
    drawBorderPattern(
      ctx,
      width - borderWidth,
      y,
      borderWidth,
      patternWidth,
      colors,
      lineWidth,
      Math.PI / 2
    );
  }
}

function drawBorderPattern(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  patternWidth: number,
  patternHeight: number,
  colors: VectorColors,
  lineWidth: number,
  rotation: number
) {
  ctx.save();
  ctx.translate(x + patternWidth / 2, y + patternHeight / 2);
  ctx.rotate(rotation);

  ctx.strokeStyle = colors.primary;
  ctx.lineWidth = lineWidth;

  // Greek key pattern element
  const size = Math.min(patternWidth, patternHeight) * 0.4;

  ctx.beginPath();
  ctx.moveTo(-size, -size);
  ctx.lineTo(size, -size);
  ctx.lineTo(size, 0);
  ctx.lineTo(0, 0);
  ctx.lineTo(0, size);
  ctx.lineTo(-size, size);
  ctx.stroke();

  ctx.restore();
}

function generateInfographicElements(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  rng: SeededRandom,
  colors: VectorColors,
  density: number,
  lineWidth: number,
  style: string
) {
  // Draw various infographic elements
  const elementCount = 5 + Math.floor(density / 20);

  for (let i = 0; i < elementCount; i++) {
    const x = rng.float(width * 0.15, width * 0.85);
    const y = rng.float(height * 0.15, height * 0.85);
    const size = rng.float(80, 180);
    const elementType = rng.int(0, 4);

    drawInfographicElement(
      ctx,
      x,
      y,
      size,
      elementType,
      colors,
      lineWidth,
      rng
    );
  }
}

function drawInfographicElement(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  type: number,
  colors: VectorColors,
  lineWidth: number,
  rng: SeededRandom
) {
  ctx.save();
  ctx.translate(x, y);

  ctx.strokeStyle = colors.stroke;
  ctx.lineWidth = lineWidth;

  switch (type) {
    case 0: // Pie chart
      const segments = rng.int(3, 6);
      let startAngle = -Math.PI / 2;

      for (let s = 0; s < segments; s++) {
        const sweepAngle = ((Math.PI * 2) / segments) * rng.float(0.5, 1.5);

        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.arc(0, 0, size / 2, startAngle, startAngle + sweepAngle);
        ctx.closePath();
        ctx.fillStyle = s % 2 === 0 ? colors.primary : colors.secondary;
        ctx.fill();
        ctx.stroke();

        startAngle += sweepAngle;
      }
      break;

    case 1: // Bar chart
      const bars = rng.int(3, 6);
      const barWidth = (size / bars) * 0.7;

      for (let b = 0; b < bars; b++) {
        const barHeight = rng.float(size * 0.3, size);
        const barX = (b - bars / 2) * (size / bars) + barWidth / 4;

        ctx.fillStyle = b % 2 === 0 ? colors.primary : colors.secondary;
        ctx.fillRect(barX, size / 2 - barHeight, barWidth, barHeight);
        ctx.strokeRect(barX, size / 2 - barHeight, barWidth, barHeight);
      }
      break;

    case 2: // Progress circle
      ctx.beginPath();
      ctx.arc(0, 0, size / 2, 0, Math.PI * 2);
      ctx.strokeStyle = colors.accent;
      ctx.lineWidth = lineWidth * 3;
      ctx.stroke();

      const progress = rng.float(0.3, 0.9);
      ctx.beginPath();
      ctx.arc(
        0,
        0,
        size / 2,
        -Math.PI / 2,
        -Math.PI / 2 + Math.PI * 2 * progress
      );
      ctx.strokeStyle = colors.secondary;
      ctx.stroke();
      break;

    case 3: // Number badge
      ctx.beginPath();
      ctx.arc(0, 0, size / 2, 0, Math.PI * 2);
      ctx.fillStyle = colors.secondary;
      ctx.fill();
      ctx.strokeStyle = colors.stroke;
      ctx.lineWidth = lineWidth;
      ctx.stroke();
      break;

    case 4: // Connector line with dots
      ctx.beginPath();
      ctx.moveTo(-size / 2, 0);
      ctx.lineTo(size / 2, 0);
      ctx.strokeStyle = colors.primary;
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(-size / 2, 0, 8, 0, Math.PI * 2);
      ctx.arc(size / 2, 0, 8, 0, Math.PI * 2);
      ctx.fillStyle = colors.secondary;
      ctx.fill();
      break;
  }

  ctx.restore();
}
