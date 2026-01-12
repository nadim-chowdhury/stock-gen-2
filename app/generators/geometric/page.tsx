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
import { PALETTES, hexToRgb, hexToRgba } from "../../lib/colors";
import { generateMetadata, StockMetadata } from "../../lib/metadata";

const PATTERN_TYPES = [
  { value: "hexagon", label: "Hexagonal Grid" },
  { value: "triangle", label: "Triangle Tessellation" },
  { value: "diamond", label: "Diamond Pattern" },
  { value: "islamic", label: "Islamic Geometry" },
  { value: "deco", label: "Art Deco" },
  { value: "mondrian", label: "Mondrian Style" },
  { value: "voronoi", label: "Voronoi Cells" },
  { value: "circles", label: "Concentric Circles" },
  { value: "waves", label: "Wave Pattern" },
  { value: "maze", label: "Maze Pattern" },
];

const PALETTE_OPTIONS = [
  { value: "random", label: "Random" },
  { value: "minimal", label: "Minimal" },
  { value: "bold", label: "Bold Colors" },
  { value: "pastel", label: "Pastel" },
  { value: "dark", label: "Dark Mode" },
  { value: "luxury", label: "Luxury" },
];

export default function GeometricGenerator() {
  const [patternType, setPatternType] = useState("hexagon");
  const [paletteCategory, setPaletteCategory] = useState("random");
  const [scale, setScale] = useState(50);
  const [strokeWidth, setStrokeWidth] = useState(2);
  const [metadata, setMetadata] = useState<StockMetadata | null>(null);

  const generate = useCallback(
    (canvas: HTMLCanvasElement) => {
      const ctx = canvas.getContext("2d")!;
      const { width, height } = canvas;

      const seed = createUniqueSeed();
      const rng = new SeededRandom(seed);
      initNoise(seed);

      const palettes =
        paletteCategory === "random"
          ? PALETTES
          : PALETTES.filter((p) => p.category === paletteCategory);
      const palette = rng.pick(palettes.length > 0 ? palettes : PALETTES);

      // Background
      ctx.fillStyle = palette.colors[0];
      ctx.fillRect(0, 0, width, height);

      switch (patternType) {
        case "hexagon":
          generateHexagonGrid(
            ctx,
            width,
            height,
            rng,
            palette.colors,
            scale,
            strokeWidth
          );
          break;
        case "triangle":
          generateTriangleGrid(
            ctx,
            width,
            height,
            rng,
            palette.colors,
            scale,
            strokeWidth
          );
          break;
        case "diamond":
          generateDiamondPattern(
            ctx,
            width,
            height,
            rng,
            palette.colors,
            scale,
            strokeWidth
          );
          break;
        case "islamic":
          generateIslamicPattern(
            ctx,
            width,
            height,
            rng,
            palette.colors,
            scale,
            strokeWidth
          );
          break;
        case "deco":
          generateArtDeco(
            ctx,
            width,
            height,
            rng,
            palette.colors,
            scale,
            strokeWidth
          );
          break;
        case "mondrian":
          generateMondrian(ctx, width, height, rng, palette.colors);
          break;
        case "voronoi":
          generateVoronoiPattern(
            ctx,
            width,
            height,
            rng,
            palette.colors,
            scale,
            strokeWidth
          );
          break;
        case "circles":
          generateConcentricCircles(
            ctx,
            width,
            height,
            rng,
            palette.colors,
            scale
          );
          break;
        case "waves":
          generateWavePattern(
            ctx,
            width,
            height,
            rng,
            palette.colors,
            scale,
            strokeWidth
          );
          break;
        case "maze":
          generateMazePattern(
            ctx,
            width,
            height,
            rng,
            palette.colors,
            scale,
            strokeWidth
          );
          break;
      }

      setMetadata(generateMetadata("geometric", palette.category, patternType));
    },
    [patternType, paletteCategory, scale, strokeWidth]
  );

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-white mb-2">
          Geometric Pattern Generator
        </h1>
        <p className="text-zinc-400">
          Create stunning geometric patterns, tessellations, and mathematical
          art.
        </p>
      </div>

      <div className="grid lg:grid-cols-3 gap-8">
        <div className="lg:col-span-1 space-y-6">
          <Card variant="glass" padding="md">
            <h3 className="text-sm font-semibold text-zinc-300 mb-4">
              Pattern Settings
            </h3>

            <div className="space-y-5">
              <Select
                label="Pattern Type"
                options={PATTERN_TYPES}
                value={patternType}
                onChange={setPatternType}
              />

              <Select
                label="Color Palette"
                options={PALETTE_OPTIONS}
                value={paletteCategory}
                onChange={setPaletteCategory}
              />

              <Slider
                label="Scale"
                value={scale}
                min={20}
                max={100}
                onChange={setScale}
                unit="%"
              />

              <Slider
                label="Line Width"
                value={strokeWidth}
                min={0}
                max={10}
                onChange={setStrokeWidth}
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
            <BatchGenerator generate={generate} generatorName="geometric" />
          </Card>
        </div>
      </div>
    </div>
  );
}

function generateHexagonGrid(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  rng: SeededRandom,
  colors: string[],
  scale: number,
  strokeWidth: number
) {
  const size = 50 + scale;
  const h = size * Math.sqrt(3);

  for (let row = -1; row < height / (h * 0.75) + 2; row++) {
    for (let col = -1; col < width / (size * 1.5) + 2; col++) {
      const x = col * size * 1.5;
      const y = row * h * 0.75 + (col % 2 === 0 ? 0 : h * 0.375);

      const color = rng.pick(colors.slice(1));
      drawHexagon(
        ctx,
        x,
        y,
        size * 0.45,
        color,
        strokeWidth > 0 ? colors[0] : undefined,
        strokeWidth
      );
    }
  }
}

function drawHexagon(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  size: number,
  fill: string,
  stroke?: string,
  strokeWidth: number = 1
) {
  ctx.beginPath();
  for (let i = 0; i < 6; i++) {
    const angle = (Math.PI / 3) * i - Math.PI / 6;
    const x = cx + size * Math.cos(angle);
    const y = cy + size * Math.sin(angle);
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();

  ctx.fillStyle = fill;
  ctx.fill();

  if (stroke && strokeWidth > 0) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = strokeWidth;
    ctx.stroke();
  }
}

function generateTriangleGrid(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  rng: SeededRandom,
  colors: string[],
  scale: number,
  strokeWidth: number
) {
  const size = 80 + scale;
  const h = (size * Math.sqrt(3)) / 2;

  for (let row = -1; row < height / h + 2; row++) {
    for (let col = -1; col < width / (size / 2) + 2; col++) {
      const x = col * (size / 2);
      const y = row * h;
      const pointUp = (col + row) % 2 === 0;

      const color = rng.pick(colors.slice(1));
      drawTriangle(
        ctx,
        x,
        y,
        size / 2,
        pointUp,
        color,
        strokeWidth > 0 ? colors[0] : undefined,
        strokeWidth
      );
    }
  }
}

function drawTriangle(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  pointUp: boolean,
  fill: string,
  stroke?: string,
  strokeWidth: number = 1
) {
  const h = (size * 2 * Math.sqrt(3)) / 2;

  ctx.beginPath();
  if (pointUp) {
    ctx.moveTo(x, y);
    ctx.lineTo(x - size, y + h);
    ctx.lineTo(x + size, y + h);
  } else {
    ctx.moveTo(x - size, y);
    ctx.lineTo(x + size, y);
    ctx.lineTo(x, y + h);
  }
  ctx.closePath();

  ctx.fillStyle = fill;
  ctx.fill();

  if (stroke && strokeWidth > 0) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = strokeWidth;
    ctx.stroke();
  }
}

function generateDiamondPattern(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  rng: SeededRandom,
  colors: string[],
  scale: number,
  strokeWidth: number
) {
  const size = 60 + scale;

  for (let row = -1; row < height / size + 2; row++) {
    for (let col = -1; col < width / size + 2; col++) {
      const x = col * size + (row % 2 === 0 ? 0 : size / 2);
      const y = row * size * 0.5;

      const color = rng.pick(colors.slice(1));

      ctx.beginPath();
      ctx.moveTo(x, y - size / 2);
      ctx.lineTo(x + size / 2, y);
      ctx.lineTo(x, y + size / 2);
      ctx.lineTo(x - size / 2, y);
      ctx.closePath();

      ctx.fillStyle = color;
      ctx.fill();

      if (strokeWidth > 0) {
        ctx.strokeStyle = colors[0];
        ctx.lineWidth = strokeWidth;
        ctx.stroke();
      }
    }
  }
}

function generateIslamicPattern(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  rng: SeededRandom,
  colors: string[],
  scale: number,
  strokeWidth: number
) {
  const size = 100 + scale;

  ctx.fillStyle = colors[0];
  ctx.fillRect(0, 0, width, height);

  for (let row = -1; row < height / size + 2; row++) {
    for (let col = -1; col < width / size + 2; col++) {
      const x = col * size;
      const y = row * size;

      // 8-pointed star
      drawIslamicStar(ctx, x, y, size * 0.45, colors.slice(1), strokeWidth);
    }
  }
}

function drawIslamicStar(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  size: number,
  colors: string[],
  strokeWidth: number
) {
  const points = 8;
  const innerRadius = size * 0.4;

  ctx.beginPath();
  for (let i = 0; i < points * 2; i++) {
    const angle = (Math.PI / points) * i - Math.PI / 2;
    const r = i % 2 === 0 ? size : innerRadius;
    const x = cx + r * Math.cos(angle);
    const y = cy + r * Math.sin(angle);
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();

  ctx.fillStyle = colors[0] || "#d4af37";
  ctx.fill();

  if (strokeWidth > 0) {
    ctx.strokeStyle = colors[1] || "#ffffff";
    ctx.lineWidth = strokeWidth;
    ctx.stroke();
  }
}

function generateArtDeco(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  rng: SeededRandom,
  colors: string[],
  scale: number,
  strokeWidth: number
) {
  const size = 150 + scale * 2;

  // Background
  ctx.fillStyle = colors[0];
  ctx.fillRect(0, 0, width, height);

  // Sunburst rays
  const centerX = width / 2;
  const centerY = height;
  const rayCount = 20 + Math.floor(scale / 5);

  for (let i = 0; i < rayCount; i++) {
    const angle1 = (Math.PI / rayCount) * i - Math.PI / 2;
    const angle2 = (Math.PI / rayCount) * (i + 0.5) - Math.PI / 2;

    ctx.beginPath();
    ctx.moveTo(centerX, centerY);
    ctx.lineTo(
      centerX + Math.cos(angle1) * height * 1.5,
      centerY + Math.sin(angle1) * height * 1.5
    );
    ctx.lineTo(
      centerX + Math.cos(angle2) * height * 1.5,
      centerY + Math.sin(angle2) * height * 1.5
    );
    ctx.closePath();

    ctx.fillStyle =
      i % 2 === 0 ? colors[1] || colors[0] : colors[2] || colors[0];
    ctx.fill();
  }

  // Concentric arcs
  for (let i = 3; i < 8; i++) {
    ctx.beginPath();
    ctx.arc(centerX, centerY, i * size * 0.3, -Math.PI, 0);
    ctx.strokeStyle = colors[3] || colors[1] || "#d4af37";
    ctx.lineWidth = strokeWidth + 2;
    ctx.stroke();
  }
}

function generateMondrian(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  rng: SeededRandom,
  colors: string[]
) {
  const mondrianColors = [
    "#ffffff",
    "#ff0000",
    "#0000ff",
    "#ffff00",
    "#000000",
  ];
  const lineWidth = 10;

  // White background
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, width, height);

  // Recursive subdivision
  function subdivide(
    x: number,
    y: number,
    w: number,
    h: number,
    depth: number
  ) {
    if (depth > 5 || w < 200 || h < 200) {
      // Fill with color
      if (rng.bool(0.3)) {
        ctx.fillStyle = rng.pick(["#ff0000", "#0000ff", "#ffff00", "#ffffff"]);
        ctx.fillRect(
          x + lineWidth,
          y + lineWidth,
          w - lineWidth * 2,
          h - lineWidth * 2
        );
      }
      return;
    }

    const horizontal = rng.bool();

    if (horizontal && h > 300) {
      const split = y + rng.float(h * 0.3, h * 0.7);
      subdivide(x, y, w, split - y, depth + 1);
      subdivide(x, split, w, y + h - split, depth + 1);

      // Draw line
      ctx.fillStyle = "#000000";
      ctx.fillRect(x, split - lineWidth / 2, w, lineWidth);
    } else if (w > 300) {
      const split = x + rng.float(w * 0.3, w * 0.7);
      subdivide(x, y, split - x, h, depth + 1);
      subdivide(split, y, x + w - split, h, depth + 1);

      // Draw line
      ctx.fillStyle = "#000000";
      ctx.fillRect(split - lineWidth / 2, y, lineWidth, h);
    }
  }

  subdivide(0, 0, width, height, 0);

  // Border
  ctx.strokeStyle = "#000000";
  ctx.lineWidth = lineWidth * 2;
  ctx.strokeRect(0, 0, width, height);
}

function generateVoronoiPattern(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  rng: SeededRandom,
  colors: string[],
  scale: number,
  strokeWidth: number
) {
  const pointCount = 30 + Math.floor(scale / 2);
  const points: { x: number; y: number; color: string }[] = [];

  for (let i = 0; i < pointCount; i++) {
    points.push({
      x: rng.float(0, width),
      y: rng.float(0, height),
      color: rng.pick(colors.slice(1)),
    });
  }

  // Simple Voronoi by checking closest point for each pixel
  const imageData = ctx.createImageData(width, height);
  const data = imageData.data;

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      let minDist = Infinity;
      let closestColor = colors[0];

      for (const point of points) {
        const dist = Math.sqrt((x - point.x) ** 2 + (y - point.y) ** 2);
        if (dist < minDist) {
          minDist = dist;
          closestColor = point.color;
        }
      }

      const c = hexToRgb(closestColor);
      const idx = (y * width + x) * 4;
      data[idx] = c.r;
      data[idx + 1] = c.g;
      data[idx + 2] = c.b;
      data[idx + 3] = 255;
    }
  }

  ctx.putImageData(imageData, 0, 0);

  // Draw cell borders if stroke width > 0
  if (strokeWidth > 0) {
    ctx.strokeStyle = colors[0];
    ctx.lineWidth = strokeWidth;

    for (const point of points) {
      ctx.beginPath();
      ctx.arc(point.x, point.y, 3, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

function generateConcentricCircles(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  rng: SeededRandom,
  colors: string[],
  scale: number
) {
  const centerCount = 3 + Math.floor(scale / 30);

  // Background
  ctx.fillStyle = colors[0];
  ctx.fillRect(0, 0, width, height);

  for (let c = 0; c < centerCount; c++) {
    const cx = rng.float(width * 0.2, width * 0.8);
    const cy = rng.float(height * 0.2, height * 0.8);
    const maxRadius = rng.float(300, 800);
    const ringCount = 10 + Math.floor(scale / 10);

    for (let i = ringCount; i >= 0; i--) {
      const radius = (i / ringCount) * maxRadius;
      const color = colors[(i % (colors.length - 1)) + 1];

      ctx.beginPath();
      ctx.arc(cx, cy, radius, 0, Math.PI * 2);
      ctx.fillStyle = hexToRgba(color, 0.7);
      ctx.fill();
    }
  }
}

function generateWavePattern(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  rng: SeededRandom,
  colors: string[],
  scale: number,
  strokeWidth: number
) {
  ctx.fillStyle = colors[0];
  ctx.fillRect(0, 0, width, height);

  const waveCount = 20 + Math.floor(scale / 5);
  const amplitude = 30 + scale / 2;
  const frequency = 0.01 + scale / 5000;

  for (let i = 0; i < waveCount; i++) {
    const y = (height / waveCount) * i;
    const phase = rng.float(0, Math.PI * 2);
    const color = colors[(i % (colors.length - 1)) + 1];

    ctx.beginPath();
    ctx.moveTo(0, y);

    for (let x = 0; x <= width; x += 5) {
      const waveY = y + Math.sin(x * frequency + phase) * amplitude;
      ctx.lineTo(x, waveY);
    }

    ctx.strokeStyle = color;
    ctx.lineWidth = strokeWidth + 2;
    ctx.stroke();
  }
}

function generateMazePattern(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  rng: SeededRandom,
  colors: string[],
  scale: number,
  strokeWidth: number
) {
  const cellSize = 30 + scale / 2;
  const cols = Math.ceil(width / cellSize);
  const rows = Math.ceil(height / cellSize);

  ctx.fillStyle = colors[0];
  ctx.fillRect(0, 0, width, height);

  ctx.strokeStyle = colors[1] || "#ffffff";
  ctx.lineWidth = strokeWidth + 2;
  ctx.lineCap = "round";

  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      const x = col * cellSize;
      const y = row * cellSize;

      ctx.beginPath();
      if (rng.bool()) {
        ctx.moveTo(x, y);
        ctx.lineTo(x + cellSize, y + cellSize);
      } else {
        ctx.moveTo(x + cellSize, y);
        ctx.lineTo(x, y + cellSize);
      }
      ctx.stroke();
    }
  }
}
