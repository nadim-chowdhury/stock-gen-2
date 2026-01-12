"use client";

import { useState, useCallback } from "react";
import {
  GeneratorCanvas,
  BatchGenerator,
  MetadataPanel,
} from "../../components";
import { Select, Slider, Card } from "../../components/ui";
import { SeededRandom, createUniqueSeed } from "../../lib/random";
import { initNoise, fbm, perlin2D, worley } from "../../lib/noise";
import { hexToRgb, hexToRgba } from "../../lib/colors";
import { generateMetadata, StockMetadata } from "../../lib/metadata";

const PATTERN_TYPES = [
  { value: "stripes", label: "Stripes" },
  { value: "polka-dots", label: "Polka Dots" },
  { value: "chevron", label: "Chevron/Zigzag" },
  { value: "plaid", label: "Plaid/Tartan" },
  { value: "houndstooth", label: "Houndstooth" },
  { value: "herringbone", label: "Herringbone" },
  { value: "argyle", label: "Argyle" },
  { value: "gingham", label: "Gingham Check" },
  { value: "paisley", label: "Paisley-like" },
  { value: "damask", label: "Damask Pattern" },
  { value: "ikat", label: "Ikat Weave" },
  { value: "tribal", label: "Tribal/Ethnic" },
  { value: "moroccan", label: "Moroccan Tile" },
  { value: "japanese", label: "Japanese Wave" },
  { value: "memphis", label: "Memphis Style" },
];

const COLOR_SCHEMES = [
  { value: "classic", label: "Classic" },
  { value: "navy", label: "Navy & White" },
  { value: "earth", label: "Earth Tones" },
  { value: "pastel", label: "Pastel" },
  { value: "bold", label: "Bold & Bright" },
  { value: "monochrome", label: "Monochrome" },
  { value: "vintage", label: "Vintage" },
  { value: "neon", label: "Neon" },
];

export default function PatternsGenerator() {
  const [patternType, setPatternType] = useState("stripes");
  const [colorScheme, setColorScheme] = useState("classic");
  const [scale, setScale] = useState(50);
  const [rotation, setRotation] = useState(0);
  const [complexity, setComplexity] = useState(50);
  const [metadata, setMetadata] = useState<StockMetadata | null>(null);

  const generate = useCallback(
    (canvas: HTMLCanvasElement) => {
      const ctx = canvas.getContext("2d")!;
      const { width, height } = canvas;
      const seed = createUniqueSeed();
      const rng = new SeededRandom(seed);
      initNoise(seed);

      const colors = getPatternColors(colorScheme, rng);

      ctx.save();
      ctx.translate(width / 2, height / 2);
      ctx.rotate(((rotation / 100) * Math.PI) / 4);
      ctx.translate(-width / 2, -height / 2);

      switch (patternType) {
        case "stripes":
          generateStripes(ctx, width, height, colors, scale, rng);
          break;
        case "polka-dots":
          generatePolkaDots(ctx, width, height, colors, scale, rng);
          break;
        case "chevron":
          generateChevron(ctx, width, height, colors, scale, rng);
          break;
        case "plaid":
          generatePlaid(ctx, width, height, colors, scale, rng);
          break;
        case "houndstooth":
          generateHoundstooth(ctx, width, height, colors, scale, rng);
          break;
        case "herringbone":
          generateHerringbone(ctx, width, height, colors, scale, rng);
          break;
        case "argyle":
          generateArgyle(ctx, width, height, colors, scale, rng);
          break;
        case "gingham":
          generateGingham(ctx, width, height, colors, scale, rng);
          break;
        case "paisley":
          generatePaisley(ctx, width, height, colors, scale, complexity, rng);
          break;
        case "damask":
          generateDamask(ctx, width, height, colors, scale, complexity, rng);
          break;
        case "ikat":
          generateIkat(ctx, width, height, colors, scale, rng);
          break;
        case "tribal":
          generateTribal(ctx, width, height, colors, scale, complexity, rng);
          break;
        case "moroccan":
          generateMoroccan(ctx, width, height, colors, scale, rng);
          break;
        case "japanese":
          generateJapaneseWave(ctx, width, height, colors, scale, rng);
          break;
        case "memphis":
          generateMemphis(ctx, width, height, colors, scale, complexity, rng);
          break;
      }

      ctx.restore();
      setMetadata(
        generateMetadata("geometric", colorScheme, patternType + " pattern")
      );
    },
    [patternType, colorScheme, scale, rotation, complexity]
  );

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-white mb-2">
          Pattern Generator
        </h1>
        <p className="text-zinc-400">
          Create seamless patterns: stripes, plaid, chevron, tribal, and
          decorative motifs.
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
                label="Color Scheme"
                options={COLOR_SCHEMES}
                value={colorScheme}
                onChange={setColorScheme}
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
                label="Rotation"
                value={rotation}
                min={0}
                max={100}
                onChange={setRotation}
                unit="°"
              />
              <Slider
                label="Complexity"
                value={complexity}
                min={20}
                max={100}
                onChange={setComplexity}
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
            <BatchGenerator generate={generate} generatorName="pattern" />
          </Card>
        </div>
      </div>
    </div>
  );
}

function getPatternColors(scheme: string, rng: SeededRandom): string[] {
  const schemes: Record<string, string[]> = {
    classic: ["#ffffff", "#1a1a1a", "#dc2626", "#1d4ed8"],
    navy: ["#ffffff", "#1e3a5f", "#0a2463", "#3e92cc"],
    earth: ["#f5f0e6", "#8b7355", "#5c4033", "#2f4f4f"],
    pastel: ["#fdf2f8", "#fce7f3", "#a5b4fc", "#c4b5fd"],
    bold: ["#fef08a", "#22c55e", "#3b82f6", "#ec4899"],
    monochrome: ["#ffffff", "#d4d4d4", "#737373", "#262626"],
    vintage: ["#f5f5dc", "#daa520", "#8b4513", "#2f4f4f"],
    neon: ["#0a0a0a", "#ff00ff", "#00ffff", "#39ff14"],
  };
  return rng.shuffle([...(schemes[scheme] || schemes["classic"])]);
}

function generateStripes(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  colors: string[],
  scale: number,
  rng: SeededRandom
) {
  const stripeWidth = 20 + scale;
  for (let x = -h; x < w + h; x += stripeWidth) {
    ctx.fillStyle = colors[Math.floor(x / stripeWidth) % colors.length];
    ctx.fillRect(x, 0, stripeWidth, h * 2);
  }
}

function generatePolkaDots(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  colors: string[],
  scale: number,
  rng: SeededRandom
) {
  ctx.fillStyle = colors[0];
  ctx.fillRect(0, 0, w, h);
  const spacing = 40 + scale;
  const radius = spacing * 0.25;
  for (let y = 0; y < h + spacing; y += spacing) {
    for (let x = 0; x < w + spacing; x += spacing) {
      const offset = ((Math.floor(y / spacing) % 2) * spacing) / 2;
      ctx.beginPath();
      ctx.arc(x + offset, y, radius, 0, Math.PI * 2);
      ctx.fillStyle = colors[1];
      ctx.fill();
    }
  }
}

function generateChevron(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  colors: string[],
  scale: number,
  rng: SeededRandom
) {
  ctx.fillStyle = colors[0];
  ctx.fillRect(0, 0, w, h);
  const size = 40 + scale;
  ctx.strokeStyle = colors[1];
  ctx.lineWidth = size * 0.4;
  for (let y = -size; y < h + size * 2; y += size) {
    ctx.beginPath();
    for (let x = -size; x < w + size * 2; x += size * 2) {
      ctx.moveTo(x, y);
      ctx.lineTo(x + size, y + size / 2);
      ctx.lineTo(x + size * 2, y);
    }
    ctx.stroke();
  }
}

function generatePlaid(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  colors: string[],
  scale: number,
  rng: SeededRandom
) {
  ctx.fillStyle = colors[0];
  ctx.fillRect(0, 0, w, h);
  const size = 60 + scale;
  ctx.globalAlpha = 0.5;
  for (let x = 0; x < w; x += size) {
    ctx.fillStyle = colors[1];
    ctx.fillRect(x, 0, size / 3, h);
  }
  for (let y = 0; y < h; y += size) {
    ctx.fillStyle = colors[2];
    ctx.fillRect(0, y, w, size / 3);
  }
  ctx.globalAlpha = 0.3;
  for (let x = size / 2; x < w; x += size) {
    ctx.fillStyle = colors[3] || colors[1];
    ctx.fillRect(x, 0, size / 6, h);
  }
  ctx.globalAlpha = 1;
}

function generateHoundstooth(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  colors: string[],
  scale: number,
  rng: SeededRandom
) {
  ctx.fillStyle = colors[0];
  ctx.fillRect(0, 0, w, h);
  const size = 30 + scale / 2;
  ctx.fillStyle = colors[1];
  for (let y = 0; y < h + size; y += size) {
    for (let x = 0; x < w + size; x += size * 2) {
      const ox = (Math.floor(y / size) % 2) * size;
      ctx.beginPath();
      ctx.moveTo(x + ox, y);
      ctx.lineTo(x + ox + size / 2, y);
      ctx.lineTo(x + ox + size / 2, y + size / 2);
      ctx.lineTo(x + ox + size, y + size / 2);
      ctx.lineTo(x + ox + size, y + size);
      ctx.lineTo(x + ox + size / 2, y + size);
      ctx.lineTo(x + ox + size / 2, y + size / 2);
      ctx.lineTo(x + ox, y + size / 2);
      ctx.closePath();
      ctx.fill();
    }
  }
}

function generateHerringbone(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  colors: string[],
  scale: number,
  rng: SeededRandom
) {
  ctx.fillStyle = colors[0];
  ctx.fillRect(0, 0, w, h);
  const brickW = 60 + scale,
    brickH = 15 + scale / 4;
  for (let y = 0; y < h + brickW; y += brickH * 2) {
    for (let x = -brickW; x < w + brickW; x += brickW * 2) {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(Math.PI / 4);
      ctx.fillStyle = colors[1];
      ctx.fillRect(0, 0, brickW, brickH);
      ctx.fillStyle = colors[2] || colors[0];
      ctx.fillRect(0, brickH, brickW, brickH);
      ctx.restore();
    }
  }
}

function generateArgyle(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  colors: string[],
  scale: number,
  rng: SeededRandom
) {
  ctx.fillStyle = colors[0];
  ctx.fillRect(0, 0, w, h);
  const size = 80 + scale;
  for (let y = -size; y < h + size; y += size) {
    for (let x = -size; x < w + size; x += size) {
      const ox = ((Math.floor(y / size) % 2) * size) / 2;
      ctx.beginPath();
      ctx.moveTo(x + ox + size / 2, y);
      ctx.lineTo(x + ox + size, y + size / 2);
      ctx.lineTo(x + ox + size / 2, y + size);
      ctx.lineTo(x + ox, y + size / 2);
      ctx.closePath();
      ctx.fillStyle = colors[1];
      ctx.fill();
    }
  }
  ctx.strokeStyle = colors[2];
  ctx.lineWidth = 2;
  for (let y = -size; y < h + size * 2; y += size / 2) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(w, y + w);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(w, y);
    ctx.lineTo(0, y + w);
    ctx.stroke();
  }
}

function generateGingham(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  colors: string[],
  scale: number,
  rng: SeededRandom
) {
  ctx.fillStyle = colors[0];
  ctx.fillRect(0, 0, w, h);
  const size = 40 + scale;
  ctx.globalAlpha = 0.5;
  ctx.fillStyle = colors[1];
  for (let x = 0; x < w; x += size * 2) ctx.fillRect(x, 0, size, h);
  for (let y = 0; y < h; y += size * 2) ctx.fillRect(0, y, w, size);
  ctx.globalAlpha = 1;
}

function generatePaisley(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  colors: string[],
  scale: number,
  complexity: number,
  rng: SeededRandom
) {
  ctx.fillStyle = colors[0];
  ctx.fillRect(0, 0, w, h);
  const count = 20 + complexity / 3;
  for (let i = 0; i < count; i++) {
    const x = rng.float(0, w),
      y = rng.float(0, h),
      size = 50 + scale * rng.float(0.5, 1.5);
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rng.float(0, Math.PI * 2));
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.bezierCurveTo(
      size * 0.5,
      -size,
      size,
      -size * 0.5,
      size * 0.3,
      size * 0.3
    );
    ctx.bezierCurveTo(-size * 0.2, size, -size * 0.5, size * 0.5, 0, 0);
    ctx.fillStyle = colors[(i % 3) + 1] || colors[1];
    ctx.fill();
    ctx.restore();
  }
}

function generateDamask(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  colors: string[],
  scale: number,
  complexity: number,
  rng: SeededRandom
) {
  ctx.fillStyle = colors[0];
  ctx.fillRect(0, 0, w, h);
  const size = 100 + scale;
  ctx.fillStyle = hexToRgba(colors[1], 0.3);
  for (let y = 0; y < h + size; y += size) {
    for (let x = 0; x < w + size; x += size) {
      ctx.save();
      ctx.translate(x + size / 2, y + size / 2);
      ctx.beginPath();
      for (let a = 0; a < Math.PI * 2; a += Math.PI / 4) {
        const r1 = size * 0.3,
          r2 = size * 0.15;
        ctx.moveTo(0, 0);
        ctx.quadraticCurveTo(
          Math.cos(a) * r1,
          Math.sin(a) * r1,
          Math.cos(a + 0.3) * r2,
          Math.sin(a + 0.3) * r2
        );
      }
      ctx.fill();
      ctx.restore();
    }
  }
}

function generateIkat(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  colors: string[],
  scale: number,
  rng: SeededRandom
) {
  ctx.fillStyle = colors[0];
  ctx.fillRect(0, 0, w, h);
  const stripeW = 30 + scale / 2;
  for (let x = 0; x < w + stripeW; x += stripeW) {
    const color = colors[(Math.floor(x / stripeW) % (colors.length - 1)) + 1];
    for (let y = 0; y < h; y += 3) {
      const offset = fbm(y * 0.01, x * 0.01, 3) * 10;
      ctx.fillStyle = color;
      ctx.fillRect(x + offset, y, stripeW * 0.6, 3);
    }
  }
}

function generateTribal(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  colors: string[],
  scale: number,
  complexity: number,
  rng: SeededRandom
) {
  ctx.fillStyle = colors[0];
  ctx.fillRect(0, 0, w, h);
  const bandH = 80 + scale;
  for (let y = 0; y < h; y += bandH) {
    const patternType = Math.floor(rng.next() * 3);
    ctx.fillStyle = colors[(Math.floor(y / bandH) % 2) + 1];
    if (patternType === 0) {
      for (let x = 0; x < w; x += bandH / 2) {
        ctx.beginPath();
        ctx.moveTo(x, y + bandH / 2);
        ctx.lineTo(x + bandH / 4, y);
        ctx.lineTo(x + bandH / 2, y + bandH / 2);
        ctx.closePath();
        ctx.fill();
      }
    } else if (patternType === 1) {
      ctx.fillRect(0, y + bandH * 0.3, w, bandH * 0.4);
    } else {
      for (let x = 0; x < w; x += bandH / 3) {
        ctx.beginPath();
        ctx.arc(x, y + bandH / 2, bandH / 6, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }
}

function generateMoroccan(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  colors: string[],
  scale: number,
  rng: SeededRandom
) {
  ctx.fillStyle = colors[0];
  ctx.fillRect(0, 0, w, h);
  const size = 60 + scale;
  ctx.strokeStyle = colors[1];
  ctx.lineWidth = 3;
  for (let y = 0; y < h + size; y += size * 0.75) {
    for (let x = 0; x < w + size; x += size) {
      const ox = ((Math.floor(y / (size * 0.75)) % 2) * size) / 2;
      ctx.beginPath();
      ctx.arc(x + ox, y, size / 3, Math.PI, 0);
      ctx.arc(x + ox + size / 3, y, size / 3, Math.PI, 0);
      ctx.stroke();
    }
  }
}

function generateJapaneseWave(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  colors: string[],
  scale: number,
  rng: SeededRandom
) {
  ctx.fillStyle = colors[0];
  ctx.fillRect(0, 0, w, h);
  const size = 40 + scale / 2;
  ctx.strokeStyle = colors[1];
  ctx.lineWidth = 2;
  for (let y = 0; y < h + size * 2; y += size) {
    for (let x = -size; x < w + size; x += size * 2) {
      const ox = (Math.floor(y / size) % 2) * size;
      for (let r = size; r > 5; r -= size / 4) {
        ctx.beginPath();
        ctx.arc(x + ox, y, r, 0, Math.PI);
        ctx.stroke();
      }
    }
  }
}

function generateMemphis(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  colors: string[],
  scale: number,
  complexity: number,
  rng: SeededRandom
) {
  ctx.fillStyle = colors[0];
  ctx.fillRect(0, 0, w, h);
  const count = 30 + complexity;
  for (let i = 0; i < count; i++) {
    const x = rng.float(0, w),
      y = rng.float(0, h),
      size = 20 + scale * rng.float(0.3, 1);
    const shape = Math.floor(rng.next() * 4);
    ctx.fillStyle = colors[(i % 3) + 1] || colors[1];
    ctx.strokeStyle = colors[(i % 3) + 1] || colors[1];
    ctx.lineWidth = 3;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rng.float(0, Math.PI));
    if (shape === 0) {
      ctx.beginPath();
      ctx.arc(0, 0, size / 2, 0, Math.PI * 2);
      ctx.fill();
    } else if (shape === 1) {
      ctx.fillRect(-size / 2, -size / 2, size, size);
    } else if (shape === 2) {
      ctx.beginPath();
      ctx.moveTo(0, -size / 2);
      ctx.lineTo(size / 2, size / 2);
      ctx.lineTo(-size / 2, size / 2);
      ctx.closePath();
      ctx.fill();
    } else {
      ctx.beginPath();
      ctx.moveTo(-size / 2, 0);
      ctx.bezierCurveTo(-size / 4, -size / 2, size / 4, -size / 2, size / 2, 0);
      ctx.stroke();
    }
    ctx.restore();
  }
}
