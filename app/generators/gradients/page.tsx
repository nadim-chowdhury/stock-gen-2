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

const GRADIENT_TYPES = [
  { value: "linear", label: "Linear Gradient" },
  { value: "radial", label: "Radial Gradient" },
  { value: "conic", label: "Conic/Angular" },
  { value: "mesh", label: "Mesh Gradient" },
  { value: "aurora", label: "Aurora Gradient" },
  { value: "sunset", label: "Sunset Sky" },
  { value: "ocean", label: "Ocean Depth" },
  { value: "neon", label: "Neon Glow" },
  { value: "pastel", label: "Soft Pastel" },
  { value: "dark-mode", label: "Dark Mode" },
  { value: "holographic", label: "Holographic" },
  { value: "fire", label: "Fire Gradient" },
];

const DIRECTION_OPTIONS = [
  { value: "diagonal-1", label: "Diagonal ↘" },
  { value: "diagonal-2", label: "Diagonal ↙" },
  { value: "top-bottom", label: "Top to Bottom" },
  { value: "left-right", label: "Left to Right" },
  { value: "random", label: "Random" },
];

export default function GradientsGenerator() {
  const [gradientType, setGradientType] = useState("linear");
  const [direction, setDirection] = useState("diagonal-1");
  const [smoothness, setSmoothness] = useState(80);
  const [saturation, setSaturation] = useState(70);
  const [noise, setNoise] = useState(20);
  const [metadata, setMetadata] = useState<StockMetadata | null>(null);

  const generate = useCallback(
    (canvas: HTMLCanvasElement) => {
      const ctx = canvas.getContext("2d")!;
      const { width, height } = canvas;
      const seed = createUniqueSeed();
      const rng = new SeededRandom(seed);
      initNoise(seed);

      generateGradient(
        ctx,
        width,
        height,
        gradientType,
        direction,
        smoothness,
        saturation,
        noise,
        rng
      );
      setMetadata(generateMetadata("abstract", "gradient", gradientType));
    },
    [gradientType, direction, smoothness, saturation, noise]
  );

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-white mb-2">
          Gradient Generator
        </h1>
        <p className="text-zinc-400">
          Create stunning gradients: linear, radial, mesh, aurora, and themed
          blends.
        </p>
      </div>
      <div className="grid lg:grid-cols-3 gap-8">
        <div className="lg:col-span-1 space-y-6">
          <Card variant="glass" padding="md">
            <h3 className="text-sm font-semibold text-zinc-300 mb-4">
              Settings
            </h3>
            <div className="space-y-5">
              <Select
                label="Type"
                options={GRADIENT_TYPES}
                value={gradientType}
                onChange={setGradientType}
              />
              <Select
                label="Direction"
                options={DIRECTION_OPTIONS}
                value={direction}
                onChange={setDirection}
              />
              <Slider
                label="Smoothness"
                value={smoothness}
                min={20}
                max={100}
                onChange={setSmoothness}
                unit="%"
              />
              <Slider
                label="Saturation"
                value={saturation}
                min={20}
                max={100}
                onChange={setSaturation}
                unit="%"
              />
              <Slider
                label="Grain"
                value={noise}
                min={0}
                max={50}
                onChange={setNoise}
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
            <BatchGenerator generate={generate} generatorName="gradient" />
          </Card>
        </div>
      </div>
    </div>
  );
}

function generateGradient(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  type: string,
  dir: string,
  smooth: number,
  sat: number,
  noise: number,
  rng: SeededRandom
) {
  const themed: Record<string, string[]> = {
    aurora: ["#0a0a1a", "#00ff87", "#60efff", "#0061ff", "#ff00ff"],
    sunset: ["#1a1a2e", "#5c3d6e", "#e94560", "#ff9a3c", "#ffcd3c"],
    ocean: ["#caf0f8", "#90e0ef", "#00b4d8", "#0077b6", "#03045e"],
    neon: ["#0a0a0a", "#ff00ff", "#00ffff", "#ff0080", "#80ff00"],
    pastel: ["#ffc8dd", "#ffafcc", "#bde0fe", "#a2d2ff", "#cdb4db"],
    "dark-mode": ["#0d1117", "#161b22", "#21262d", "#30363d", "#484f58"],
    holographic: ["#ff71ce", "#01cdfe", "#05ffa1", "#b967ff", "#fffb96"],
    fire: ["#1a0000", "#8b0000", "#ff4500", "#ffa500", "#ffff00"],
  };

  let colors = themed[type] || generateRandomColors(4, sat, rng);

  if (type === "mesh") {
    ctx.fillStyle = colors[0];
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 5; i++) {
      const x = rng.float(0, w),
        y = rng.float(0, h),
        r = rng.float(400, 900);
      const g = ctx.createRadialGradient(x, y, 0, x, y, r);
      g.addColorStop(0, hexToRgba(colors[(i + 1) % colors.length], 0.8));
      g.addColorStop(1, "transparent");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
    }
  } else if (type === "radial") {
    const cx = w / 2 + rng.float(-200, 200),
      cy = h / 2 + rng.float(-200, 200);
    const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, Math.max(w, h));
    colors.forEach((c, i) => g.addColorStop(i / (colors.length - 1), c));
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
  } else if (type === "conic") {
    const id = ctx.createImageData(w, h);
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const angle = Math.atan2(y - h / 2, x - w / 2);
        const norm = (angle + Math.PI) / (Math.PI * 2);
        const ci = Math.floor(norm * (colors.length - 1));
        const blend = (norm * (colors.length - 1)) % 1;
        const c1 = hexToRgb(colors[ci]),
          c2 = hexToRgb(colors[Math.min(ci + 1, colors.length - 1)]);
        const idx = (y * w + x) * 4;
        id.data[idx] = c1.r * (1 - blend) + c2.r * blend;
        id.data[idx + 1] = c1.g * (1 - blend) + c2.g * blend;
        id.data[idx + 2] = c1.b * (1 - blend) + c2.b * blend;
        id.data[idx + 3] = 255;
      }
    }
    ctx.putImageData(id, 0, 0);
  } else if (type === "holographic") {
    const id = ctx.createImageData(w, h);
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const nx = x / w,
          ny = y / h;
        const hue = ((nx + ny) * 180 + fbm(nx * 3, ny * 3, 3) * 60) % 360;
        const rgb = hslToRgb(hue, 80, 60);
        const idx = (y * w + x) * 4;
        id.data[idx] = rgb.r;
        id.data[idx + 1] = rgb.g;
        id.data[idx + 2] = rgb.b;
        id.data[idx + 3] = 255;
      }
    }
    ctx.putImageData(id, 0, 0);
  } else {
    const pts = getEndpoints(dir, w, h, rng);
    const g = ctx.createLinearGradient(pts.x1, pts.y1, pts.x2, pts.y2);
    colors.forEach((c, i) => g.addColorStop(i / (colors.length - 1), c));
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
  }

  if (noise > 0) addGrain(ctx, w, h, noise, rng);
}

function generateRandomColors(
  count: number,
  sat: number,
  rng: SeededRandom
): string[] {
  const base = rng.float(0, 360);
  return Array.from({ length: count }, (_, i) => {
    const h = (base + i * (360 / count) + rng.float(-20, 20)) % 360;
    return hslToHex(h, sat, 50 + rng.float(-10, 10));
  });
}

function hslToHex(h: number, s: number, l: number): string {
  s /= 100;
  l /= 100;
  const a = s * Math.min(l, 1 - l);
  const f = (n: number) => {
    const k = (n + h / 30) % 12;
    return l - a * Math.max(Math.min(k - 3, 9 - k, 1), -1);
  };
  return (
    "#" +
    [f(0), f(8), f(4)]
      .map((x) =>
        Math.round(x * 255)
          .toString(16)
          .padStart(2, "0")
      )
      .join("")
  );
}

function hslToRgb(h: number, s: number, l: number) {
  s /= 100;
  l /= 100;
  const a = s * Math.min(l, 1 - l);
  const f = (n: number) => {
    const k = (n + h / 30) % 12;
    return l - a * Math.max(Math.min(k - 3, 9 - k, 1), -1);
  };
  return {
    r: Math.round(f(0) * 255),
    g: Math.round(f(8) * 255),
    b: Math.round(f(4) * 255),
  };
}

function getEndpoints(dir: string, w: number, h: number, rng: SeededRandom) {
  if (dir === "diagonal-1") return { x1: 0, y1: 0, x2: w, y2: h };
  if (dir === "diagonal-2") return { x1: w, y1: 0, x2: 0, y2: h };
  if (dir === "top-bottom") return { x1: w / 2, y1: 0, x2: w / 2, y2: h };
  if (dir === "left-right") return { x1: 0, y1: h / 2, x2: w, y2: h / 2 };
  return {
    x1: rng.float(0, w),
    y1: rng.float(0, h),
    x2: rng.float(0, w),
    y2: rng.float(0, h),
  };
}

function addGrain(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  intensity: number,
  rng: SeededRandom
) {
  const id = ctx.getImageData(0, 0, w, h);
  const amt = (intensity / 100) * 30;
  for (let i = 0; i < id.data.length; i += 4) {
    const n = (rng.next() - 0.5) * amt;
    id.data[i] = Math.max(0, Math.min(255, id.data[i] + n));
    id.data[i + 1] = Math.max(0, Math.min(255, id.data[i + 1] + n));
    id.data[i + 2] = Math.max(0, Math.min(255, id.data[i + 2] + n));
  }
  ctx.putImageData(id, 0, 0);
}
