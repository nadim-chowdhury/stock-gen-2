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
  perlin2D,
  simplex2D,
  ridgeNoise,
} from "../../lib/noise";
import {
  PALETTES,
  getRandomPalette,
  hexToRgb,
  hexToRgba,
  hslToHex,
} from "../../lib/colors";
import { generateMetadata, StockMetadata } from "../../lib/metadata";
import {
  applyOrganicStack,
  addFilmGrain,
  addOrganicVignette,
  addMicroTexture,
} from "../../lib/organic";

// 40 Generation Algorithms for Maximum Variety
const ALGORITHMS = [
  // Fluid Dynamics (6)
  { value: "smoke-flow", label: "Smoke Flow", category: "fluid" },
  { value: "liquid-metal", label: "Liquid Metal", category: "fluid" },
  { value: "plasma-storm", label: "Plasma Storm", category: "fluid" },
  { value: "ink-cloud", label: "Ink Cloud", category: "fluid" },
  { value: "nebula-gas", label: "Nebula Gas", category: "fluid" },
  { value: "ocean-waves", label: "Ocean Waves", category: "fluid" },
  // Organic Systems (6)
  { value: "cell-growth", label: "Cellular Growth", category: "organic" },
  { value: "coral-reef", label: "Coral Reef", category: "organic" },
  { value: "moss-spread", label: "Moss Spread", category: "organic" },
  { value: "tree-rings", label: "Tree Rings", category: "organic" },
  { value: "crystal-form", label: "Crystal Formation", category: "organic" },
  { value: "neural-network", label: "Neural Network", category: "organic" },
  // Geometric (7)
  { value: "sacred-geo", label: "Sacred Geometry", category: "geometric" },
  { value: "isometric-grid", label: "Isometric Grid", category: "geometric" },
  { value: "voronoi-cells", label: "Voronoi Cells", category: "geometric" },
  { value: "hexagon-mesh", label: "Hexagon Mesh", category: "geometric" },
  { value: "fractal-tiles", label: "Fractal Tiles", category: "geometric" },
  { value: "spiral-pattern", label: "Spiral Pattern", category: "geometric" },
  { value: "topographic", label: "Topographic Lines", category: "geometric" },
  // Atmospheric (5)
  { value: "bokeh-lights", label: "Bokeh Lights", category: "atmospheric" },
  { value: "lens-flare", label: "Lens Flare", category: "atmospheric" },
  { value: "light-leak", label: "Light Leak", category: "atmospheric" },
  { value: "sun-rays", label: "Sun Rays", category: "atmospheric" },
  { value: "aurora-sky", label: "Aurora Sky", category: "atmospheric" },
  // Painterly (5)
  { value: "oil-strokes", label: "Oil Strokes", category: "painterly" },
  { value: "watercolor", label: "Watercolor Wash", category: "painterly" },
  { value: "impasto", label: "Impasto Texture", category: "painterly" },
  { value: "splatter", label: "Paint Splatter", category: "painterly" },
  { value: "gradient-mesh", label: "Gradient Mesh", category: "painterly" },
  // Fractal (4)
  { value: "mandelbrot", label: "Mandelbrot Set", category: "fractal" },
  { value: "julia-set", label: "Julia Set", category: "fractal" },
  { value: "recursive-tree", label: "Recursive Tree", category: "fractal" },
  { value: "sierpinski", label: "Sierpinski Pattern", category: "fractal" },
  // Digital/Tech (4)
  { value: "glitch-art", label: "Glitch Art", category: "digital" },
  { value: "circuit-board", label: "Circuit Board", category: "digital" },
  { value: "neon-grid", label: "Neon Grid", category: "digital" },
  { value: "halftone", label: "Halftone Dots", category: "digital" },
  // Retro/Vintage (3)
  { value: "retro-waves", label: "Retro Waves", category: "retro" },
  { value: "dither-gradient", label: "Dither Gradient", category: "retro" },
  { value: "noise-gradient", label: "Noise Gradient", category: "retro" },
];

const CATEGORIES = [
  { value: "all", label: "🎲 All (Maximum Variety)" },
  { value: "fluid", label: "💨 Fluid Dynamics" },
  { value: "organic", label: "🌿 Organic Systems" },
  { value: "geometric", label: "📐 Geometric" },
  { value: "atmospheric", label: "✨ Atmospheric" },
  { value: "painterly", label: "🎨 Painterly" },
  { value: "fractal", label: "🔮 Fractal" },
  { value: "digital", label: "💻 Digital/Tech" },
  { value: "retro", label: "📼 Retro/Vintage" },
];

const PALETTES_OPTIONS = [
  { value: "random", label: "🎲 Random (All Palettes)" },
  { value: "luxury", label: "✨ Luxury & Gold" },
  { value: "minimal", label: "◻️ Minimal Clean" },
  { value: "nature", label: "🌿 Nature & Forest" },
  { value: "tech", label: "💠 Technology & Cyber" },
  { value: "pastel", label: "🎀 Soft Pastel" },
  { value: "bold", label: "🔴 Bold & Vibrant" },
  { value: "dark", label: "🌑 Dark Mode" },
  { value: "earth", label: "🏜️ Earth & Terracotta" },
  { value: "abstract", label: "🎨 Abstract Art" },
  { value: "ocean", label: "🌊 Ocean & Water" },
  { value: "sunset", label: "🌅 Sunset & Warm" },
  { value: "neon", label: "💜 Neon & Electric" },
  { value: "monochrome", label: "⬛ Monochrome" },
];

const BLEND_MODES: GlobalCompositeOperation[] = [
  "source-over",
  "multiply",
  "screen",
  "overlay",
  "soft-light",
  "hard-light",
  "color-dodge",
  "color-burn",
  "difference",
  "exclusion",
  "hue",
  "saturation",
  "luminosity",
];

export default function UltimateGenerator() {
  const [category, setCategory] = useState("all");
  const [paletteCategory, setPaletteCategory] = useState("random");
  const [complexity, setComplexity] = useState(60);
  const [layers, setLayers] = useState(3);
  const [organicIntensity, setOrganicIntensity] = useState(50);
  const [enableSecondLayer, setEnableSecondLayer] = useState(true);
  const [enableAtmosphere, setEnableAtmosphere] = useState(true);
  const [fullRandomMode, setFullRandomMode] = useState(true); // NEW: Full random mode
  const [metadata, setMetadata] = useState<StockMetadata | null>(null);
  const [lastAlgorithm, setLastAlgorithm] = useState<string>("");

  const generate = useCallback(
    (canvas: HTMLCanvasElement) => {
      const ctx = canvas.getContext("2d")!;
      const { width, height } = canvas;

      const seed = createUniqueSeed();
      const rng = new SeededRandom(seed);
      initNoise(seed);

      // FULL RANDOM MODE: Randomize ALL settings for maximum uniqueness
      const actualComplexity = fullRandomMode ? rng.int(30, 100) : complexity;
      const actualLayers = fullRandomMode ? rng.int(2, 8) : layers;
      const actualOrganic = fullRandomMode ? rng.int(20, 80) : organicIntensity;
      const actualSecondLayer = fullRandomMode
        ? rng.bool(0.7)
        : enableSecondLayer;
      const actualAtmosphere = fullRandomMode
        ? rng.bool(0.8)
        : enableAtmosphere;

      // Get algorithms - always pick randomly from selected category
      const availableAlgos =
        category === "all"
          ? ALGORITHMS
          : ALGORITHMS.filter((a) => a.category === category);

      // Pick random algorithm
      const algo = rng.pick(availableAlgos);
      setLastAlgorithm(algo.label);

      // Get palette - always pick randomly from selected palette category
      const palettes =
        paletteCategory === "random"
          ? PALETTES
          : PALETTES.filter((p) => p.category === paletteCategory);
      const palette = rng.pick(palettes.length > 0 ? palettes : PALETTES);

      // Sometimes shuffle or modify the palette colors for even more variety
      let colors = [...palette.colors];
      if (rng.bool(0.3)) {
        colors = rng.shuffle(colors);
      }
      if (rng.bool(0.2)) {
        // Randomly shift hue for completely unique colors
        colors = colors.map((c) => {
          const rgb = hexToRgb(c);
          const shift = rng.float(-20, 20);
          return hslToHex(
            ((Math.atan2(rgb.g - rgb.b, rgb.r - rgb.g) * 180) / Math.PI +
              360 +
              shift) %
              360,
            50 + rng.float(-10, 10),
            50 + rng.float(-10, 10)
          );
        });
      }

      // Layer 1: Base generation
      ctx.fillStyle = colors[0];
      ctx.fillRect(0, 0, width, height);

      generateLayer(
        ctx,
        width,
        height,
        algo.value,
        colors,
        actualComplexity,
        actualLayers,
        rng
      );

      // Layer 2: Optional secondary overlay with DIFFERENT algorithm
      if (actualSecondLayer && rng.bool(0.7)) {
        // Create offscreen canvas for proper layer mixing
        const offscreen = document.createElement("canvas");
        offscreen.width = width;
        offscreen.height = height;
        const offCtx = offscreen.getContext("2d")!;

        // Generate second layer on offscreen canvas
        const secondAlgo = rng.pick(
          ALGORITHMS.filter((a) => a.value !== algo.value)
        );

        // Fill with base color first
        offCtx.fillStyle = colors[0];
        offCtx.fillRect(0, 0, width, height);

        // Generate second algorithm
        generateLayer(
          offCtx,
          width,
          height,
          secondAlgo.value,
          colors,
          actualComplexity * 0.7,
          2,
          rng
        );

        // Blend onto main canvas with random blend mode
        const blendMode = rng.pick(BLEND_MODES);
        ctx.globalCompositeOperation = blendMode;
        ctx.globalAlpha = rng.float(0.15, 0.45);
        ctx.drawImage(offscreen, 0, 0);
        ctx.globalCompositeOperation = "source-over";
        ctx.globalAlpha = 1;
      }

      // Layer 3: Atmospheric effects
      if (actualAtmosphere) {
        addAtmosphericEffect(ctx, width, height, rng, colors);
      }

      // Layer 4: Organic imperfections (anti-AI detection)
      const orgIntensity = actualOrganic / 100;
      if (orgIntensity > 0) {
        applyOrganicStack(ctx, width, height, orgIntensity, rng, {
          grain: true,
          brush: orgIntensity > 0.3,
          asymmetry: orgIntensity > 0.2,
          vignette: rng.bool(0.6),
          texture: rng.bool(0.3)
            ? rng.pick(["paper", "canvas", "linen", "rough"])
            : null,
          vintage: rng.bool(0.2),
        });
      }

      // Generate metadata
      setMetadata(generateMetadata("ultimate", palette.category, algo.label));
    },
    [
      category,
      paletteCategory,
      complexity,
      layers,
      organicIntensity,
      enableSecondLayer,
      enableAtmosphere,
      fullRandomMode,
    ]
  );

  return (
    <div className="space-y-8">
      <div>
        <div className="flex items-center gap-3 mb-2">
          <h1 className="text-3xl font-bold text-white">Ultimate Generator</h1>
          <span className="px-2 py-1 bg-gradient-to-r from-violet-600 via-fuchsia-600 to-pink-600 text-white text-xs font-bold rounded-full animate-pulse">
            ∞ UNLIMITED
          </span>
        </div>
        <p className="text-zinc-400">
          40 algorithms × 14 palettes × 9 categories × randomized settings ={" "}
          <span className="text-violet-400 font-semibold">truly unlimited</span>{" "}
          unique combinations.
        </p>
        {lastAlgorithm && (
          <p className="text-xs text-zinc-500 mt-1">Last: {lastAlgorithm}</p>
        )}
      </div>

      <div className="grid lg:grid-cols-3 gap-8">
        <div className="lg:col-span-1 space-y-6">
          {/* Full Random Mode - Prominent Toggle */}
          <Card variant="glass" padding="md">
            <label className="flex items-center justify-between cursor-pointer">
              <div>
                <h3 className="text-sm font-semibold text-violet-400">
                  🎲 Full Random Mode
                </h3>
                <p className="text-xs text-zinc-500">
                  Randomize ALL settings each generate
                </p>
              </div>
              <input
                type="checkbox"
                checked={fullRandomMode}
                onChange={(e) => setFullRandomMode(e.target.checked)}
                className="w-5 h-5 rounded bg-violet-600 border-violet-500 accent-violet-500"
              />
            </label>
          </Card>

          <Card variant="glass" padding="md">
            <h3 className="text-sm font-semibold text-zinc-300 mb-4">
              Algorithm Settings
            </h3>
            <div className="space-y-5">
              <Select
                label="Category"
                options={CATEGORIES}
                value={category}
                onChange={setCategory}
              />
              <Select
                label="Color Palette"
                options={PALETTES_OPTIONS}
                value={paletteCategory}
                onChange={setPaletteCategory}
              />
              {!fullRandomMode && (
                <>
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
                    max={8}
                    onChange={setLayers}
                  />
                </>
              )}
            </div>
          </Card>

          <Card variant="glass" padding="md">
            <h3 className="text-sm font-semibold text-zinc-300 mb-4">
              Composition Engine
            </h3>
            <div className="space-y-4">
              <label className="flex items-center gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={enableSecondLayer}
                  onChange={(e) => setEnableSecondLayer(e.target.checked)}
                  className="w-4 h-4 rounded bg-zinc-800 border-zinc-700"
                  disabled={fullRandomMode}
                />
                <span
                  className={`text-sm ${
                    fullRandomMode ? "text-zinc-500" : "text-zinc-300"
                  }`}
                >
                  Secondary Layer Blend {fullRandomMode && "(auto)"}
                </span>
              </label>
              <label className="flex items-center gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={enableAtmosphere}
                  onChange={(e) => setEnableAtmosphere(e.target.checked)}
                  className="w-4 h-4 rounded bg-zinc-800 border-zinc-700"
                  disabled={fullRandomMode}
                />
                <span
                  className={`text-sm ${
                    fullRandomMode ? "text-zinc-500" : "text-zinc-300"
                  }`}
                >
                  Atmospheric Effects {fullRandomMode && "(auto)"}
                </span>
              </label>
            </div>
          </Card>

          <Card variant="glass" padding="md">
            <h3 className="text-sm font-semibold text-zinc-300 mb-4">
              🛡️ Anti-AI Detection
            </h3>
            <Slider
              label="Organic Imperfection"
              value={organicIntensity}
              min={0}
              max={100}
              onChange={setOrganicIntensity}
              unit="%"
            />
            <p className="text-xs text-zinc-500 mt-2">
              Adds film grain, brush marks, asymmetry, and natural textures
            </p>
          </Card>

          <MetadataPanel metadata={metadata} />
        </div>

        <div className="lg:col-span-2 space-y-6">
          <GeneratorCanvas generate={generate} />
          <Card variant="default" padding="md">
            <h3 className="text-sm font-semibold text-zinc-300 mb-4">
              Batch Generation
            </h3>
            <BatchGenerator generate={generate} generatorName="ultimate" />
          </Card>
        </div>
      </div>
    </div>
  );
}

// ========== GENERATION FUNCTIONS ==========

function generateLayer(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  algo: string,
  colors: string[],
  complexity: number,
  layerCount: number,
  rng: SeededRandom
) {
  switch (algo) {
    case "smoke-flow":
      generateSmokeFlow(ctx, w, h, colors, complexity, rng);
      break;
    case "liquid-metal":
      generateLiquidMetal(ctx, w, h, colors, complexity, rng);
      break;
    case "plasma-storm":
      generatePlasmaStorm(ctx, w, h, colors, complexity, rng);
      break;
    case "ink-cloud":
      generateInkCloud(ctx, w, h, colors, complexity, rng);
      break;
    case "nebula-gas":
      generateNebulaGas(ctx, w, h, colors, complexity, rng);
      break;
    case "cell-growth":
      generateCellGrowth(ctx, w, h, colors, complexity, rng);
      break;
    case "coral-reef":
      generateCoralReef(ctx, w, h, colors, complexity, rng);
      break;
    case "moss-spread":
      generateMossSpread(ctx, w, h, colors, complexity, rng);
      break;
    case "tree-rings":
      generateTreeRings(ctx, w, h, colors, complexity, rng);
      break;
    case "crystal-form":
      generateCrystalForm(ctx, w, h, colors, complexity, rng);
      break;
    case "sacred-geo":
      generateSacredGeometry(ctx, w, h, colors, complexity, rng);
      break;
    case "isometric-grid":
      generateIsometricGrid(ctx, w, h, colors, complexity, rng);
      break;
    case "voronoi-cells":
      generateVoronoiCells(ctx, w, h, colors, complexity, rng);
      break;
    case "hexagon-mesh":
      generateHexagonMesh(ctx, w, h, colors, complexity, rng);
      break;
    case "fractal-tiles":
      generateFractalTiles(ctx, w, h, colors, complexity, rng);
      break;
    case "bokeh-lights":
      generateBokeh(ctx, w, h, colors, complexity, rng);
      break;
    case "lens-flare":
      generateLensFlare(ctx, w, h, colors, complexity, rng);
      break;
    case "light-leak":
      generateLightLeak(ctx, w, h, colors, complexity, rng);
      break;
    case "sun-rays":
      generateSunRays(ctx, w, h, colors, complexity, rng);
      break;
    case "oil-strokes":
      generateOilStrokes(ctx, w, h, colors, complexity, layerCount, rng);
      break;
    case "watercolor":
      generateWatercolor(ctx, w, h, colors, complexity, rng);
      break;
    case "impasto":
      generateImpasto(ctx, w, h, colors, complexity, rng);
      break;
    case "mandelbrot":
      generateMandelbrot(ctx, w, h, colors, complexity, rng);
      break;
    case "julia-set":
      generateJuliaSet(ctx, w, h, colors, complexity, rng);
      break;
    case "recursive-tree":
      generateRecursiveTree(ctx, w, h, colors, complexity, rng);
      break;
    // NEW ALGORITHMS
    case "ocean-waves":
      generateOceanWaves(ctx, w, h, colors, complexity, rng);
      break;
    case "neural-network":
      generateNeuralNetwork(ctx, w, h, colors, complexity, rng);
      break;
    case "spiral-pattern":
      generateSpiralPattern(ctx, w, h, colors, complexity, rng);
      break;
    case "topographic":
      generateTopographic(ctx, w, h, colors, complexity, rng);
      break;
    case "aurora-sky":
      generateAuroraSky(ctx, w, h, colors, complexity, rng);
      break;
    case "splatter":
      generateSplatter(ctx, w, h, colors, complexity, rng);
      break;
    case "gradient-mesh":
      generateGradientMesh(ctx, w, h, colors, complexity, rng);
      break;
    case "sierpinski":
      generateSierpinski(ctx, w, h, colors, complexity, rng);
      break;
    case "glitch-art":
      generateGlitchArt(ctx, w, h, colors, complexity, rng);
      break;
    case "circuit-board":
      generateCircuitBoard(ctx, w, h, colors, complexity, rng);
      break;
    case "neon-grid":
      generateNeonGrid(ctx, w, h, colors, complexity, rng);
      break;
    case "halftone":
      generateHalftone(ctx, w, h, colors, complexity, rng);
      break;
    case "retro-waves":
      generateRetroWaves(ctx, w, h, colors, complexity, rng);
      break;
    case "dither-gradient":
      generateDitherGradient(ctx, w, h, colors, complexity, rng);
      break;
    case "noise-gradient":
      generateNoiseGradient(ctx, w, h, colors, complexity, rng);
      break;
    default:
      generateSmokeFlow(ctx, w, h, colors, complexity, rng);
  }
}

// ===== FLUID DYNAMICS =====

function generateSmokeFlow(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  colors: string[],
  complexity: number,
  rng: SeededRandom
) {
  const imageData = ctx.createImageData(w, h);
  const data = imageData.data;
  const scale = 2 + complexity / 25;
  const warpStr = 3 + complexity / 20;

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      let nx = (x / w) * scale,
        ny = (y / h) * scale;
      [nx, ny] = domainWarp(nx, ny, warpStr);
      [nx, ny] = domainWarp(nx, ny, warpStr * 0.5);

      const noise = (fbm(nx, ny, 6, 2, 0.5) + 1) / 2;
      const ci = Math.floor(noise * (colors.length - 1));
      const t = (noise * (colors.length - 1)) % 1;
      const c1 = hexToRgb(colors[ci]),
        c2 = hexToRgb(colors[Math.min(ci + 1, colors.length - 1)]);

      const idx = (y * w + x) * 4;
      data[idx] = c1.r * (1 - t) + c2.r * t;
      data[idx + 1] = c1.g * (1 - t) + c2.g * t;
      data[idx + 2] = c1.b * (1 - t) + c2.b * t;
      data[idx + 3] = 255;
    }
  }
  ctx.putImageData(imageData, 0, 0);
}

function generateLiquidMetal(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  colors: string[],
  complexity: number,
  rng: SeededRandom
) {
  const imageData = ctx.createImageData(w, h);
  const data = imageData.data;
  const scale = 3 + complexity / 30;

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const nx = (x / w) * scale,
        ny = (y / h) * scale;
      const noise = ridgeNoise(nx, ny, 5) / 2;
      const reflection = Math.pow(Math.abs(Math.sin(noise * Math.PI * 3)), 0.5);

      const ci = Math.floor(noise * (colors.length - 1));
      const c = hexToRgb(colors[ci]);
      const highlight = reflection * 100;

      const idx = (y * w + x) * 4;
      data[idx] = Math.min(255, c.r + highlight);
      data[idx + 1] = Math.min(255, c.g + highlight);
      data[idx + 2] = Math.min(255, c.b + highlight);
      data[idx + 3] = 255;
    }
  }
  ctx.putImageData(imageData, 0, 0);
}

function generatePlasmaStorm(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  colors: string[],
  complexity: number,
  rng: SeededRandom
) {
  const imageData = ctx.createImageData(w, h);
  const data = imageData.data;
  const scale = 4 + complexity / 20;
  const timeOffset = rng.float(0, 100);

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const nx = (x / w) * scale,
        ny = (y / h) * scale;
      const plasma =
        Math.sin(nx * 2 + fbm(nx, ny) * 3) * 0.5 +
        Math.sin(ny * 3 + fbm(nx + timeOffset, ny) * 2) * 0.5 +
        Math.sin((nx + ny) * 1.5 + turbulence(nx, ny) * 2) * 0.5;

      const norm = (plasma + 1.5) / 3;
      const ci = Math.floor(norm * (colors.length - 1));
      const c = hexToRgb(colors[Math.min(ci, colors.length - 1)]);

      const idx = (y * w + x) * 4;
      data[idx] = c.r;
      data[idx + 1] = c.g;
      data[idx + 2] = c.b;
      data[idx + 3] = 255;
    }
  }
  ctx.putImageData(imageData, 0, 0);
}

function generateInkCloud(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  colors: string[],
  complexity: number,
  rng: SeededRandom
) {
  ctx.fillStyle = colors[0];
  ctx.fillRect(0, 0, w, h);

  const drops = Math.floor(5 + complexity / 15);
  for (let i = 0; i < drops; i++) {
    const cx = rng.float(w * 0.1, w * 0.9),
      cy = rng.float(h * 0.1, h * 0.9);
    const maxR = rng.float(200, 600) * (complexity / 50);
    const color = rng.pick(colors.slice(1));

    for (let layer = 15; layer >= 0; layer--) {
      const r = maxR * (layer / 15);
      ctx.beginPath();
      for (let a = 0; a <= 40; a++) {
        const angle = (a / 40) * Math.PI * 2;
        const noise = fbm(Math.cos(angle) + i, Math.sin(angle) + i) * r * 0.4;
        const px = cx + Math.cos(angle) * (r + noise);
        const py = cy + Math.sin(angle) * (r + noise);
        a === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fillStyle = hexToRgba(color, 0.05 + (layer / 15) * 0.15);
      ctx.fill();
    }
  }
}

function generateNebulaGas(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  colors: string[],
  complexity: number,
  rng: SeededRandom
) {
  // Dark space background
  const bg = ctx.createLinearGradient(0, 0, w, h);
  bg.addColorStop(0, "#0a0a15");
  bg.addColorStop(1, "#050510");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // Nebula clouds
  for (let layer = 0; layer < 4; layer++) {
    const color = rng.pick(colors);
    const offsetX = rng.float(-50, 50),
      offsetY = rng.float(-50, 50);

    for (let y = 0; y < h; y += 2) {
      for (let x = 0; x < w; x += 2) {
        const nx = ((x + offsetX) / w) * 3,
          ny = ((y + offsetY) / h) * 3;
        let [wx, wy] = domainWarp(nx + layer, ny + layer, 2);
        const noise = (fbm(wx, wy, 5) + 1) / 2;

        if (noise > 0.4) {
          const alpha = (noise - 0.4) * 0.5;
          ctx.fillStyle = hexToRgba(color, alpha);
          ctx.fillRect(x, y, 3, 3);
        }
      }
    }
  }

  // Stars
  for (let i = 0; i < 200; i++) {
    const x = rng.float(0, w),
      y = rng.float(0, h);
    const size = rng.float(0.5, 2);
    ctx.beginPath();
    ctx.arc(x, y, size, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(255,255,255,${rng.float(0.3, 1)})`;
    ctx.fill();
  }
}

// ===== ORGANIC SYSTEMS =====

function generateCellGrowth(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  colors: string[],
  complexity: number,
  rng: SeededRandom
) {
  ctx.fillStyle = colors[0];
  ctx.fillRect(0, 0, w, h);

  const cells: { x: number; y: number; r: number; color: string }[] = [];
  const count = Math.floor(50 + complexity * 2);

  for (let i = 0; i < count; i++) {
    cells.push({
      x: rng.float(0, w),
      y: rng.float(0, h),
      r: rng.float(30, 150),
      color: rng.pick(colors.slice(1)),
    });
  }

  cells.forEach((cell) => {
    const grad = ctx.createRadialGradient(
      cell.x,
      cell.y,
      0,
      cell.x,
      cell.y,
      cell.r
    );
    grad.addColorStop(0, hexToRgba(cell.color, 0.8));
    grad.addColorStop(0.7, hexToRgba(cell.color, 0.3));
    grad.addColorStop(1, "transparent");
    ctx.fillStyle = grad;
    ctx.fillRect(cell.x - cell.r, cell.y - cell.r, cell.r * 2, cell.r * 2);
  });
}

function generateCoralReef(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  colors: string[],
  complexity: number,
  rng: SeededRandom
) {
  const bg = ctx.createLinearGradient(0, 0, 0, h);
  bg.addColorStop(0, colors[0]);
  bg.addColorStop(1, colors[1] || colors[0]);
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  const branches = Math.floor(20 + complexity);
  for (let i = 0; i < branches; i++) {
    drawBranch(
      ctx,
      rng.float(0, w),
      h,
      -Math.PI / 2 + rng.gaussian(0, 0.3),
      rng.float(100, 300),
      5,
      rng.pick(colors.slice(1)),
      rng
    );
  }
}

function drawBranch(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  angle: number,
  len: number,
  depth: number,
  color: string,
  rng: SeededRandom
) {
  if (depth <= 0 || len < 10) return;

  const endX = x + Math.cos(angle) * len;
  const endY = y + Math.sin(angle) * len;

  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(endX, endY);
  ctx.strokeStyle = hexToRgba(color, 0.6 + depth * 0.08);
  ctx.lineWidth = depth * 3;
  ctx.lineCap = "round";
  ctx.stroke();

  if (rng.bool(0.8))
    drawBranch(
      ctx,
      endX,
      endY,
      angle - 0.4 + rng.gaussian(0, 0.2),
      len * 0.7,
      depth - 1,
      color,
      rng
    );
  if (rng.bool(0.8))
    drawBranch(
      ctx,
      endX,
      endY,
      angle + 0.4 + rng.gaussian(0, 0.2),
      len * 0.7,
      depth - 1,
      color,
      rng
    );
}

function generateMossSpread(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  colors: string[],
  complexity: number,
  rng: SeededRandom
) {
  ctx.fillStyle = colors[0];
  ctx.fillRect(0, 0, w, h);

  const points = Math.floor(5000 * (complexity / 50));
  for (let i = 0; i < points; i++) {
    const x = rng.float(0, w),
      y = rng.float(0, h);
    const nx = (x / w) * 5,
      ny = (y / h) * 5;
    const noise = (fbm(nx, ny, 4) + 1) / 2;

    if (noise > 0.4) {
      const size = rng.float(2, 8) * noise;
      const color = rng.pick(colors.slice(1));
      ctx.beginPath();
      ctx.arc(x, y, size, 0, Math.PI * 2);
      ctx.fillStyle = hexToRgba(color, 0.3 + noise * 0.5);
      ctx.fill();
    }
  }
}

function generateTreeRings(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  colors: string[],
  complexity: number,
  rng: SeededRandom
) {
  const cx = w / 2 + rng.gaussian(0, w * 0.1);
  const cy = h / 2 + rng.gaussian(0, h * 0.1);
  const rings = Math.floor(30 + complexity);

  ctx.fillStyle = colors[0];
  ctx.fillRect(0, 0, w, h);

  for (let r = rings; r > 0; r--) {
    const radius = (Math.min(w, h) / 2) * (r / rings);
    ctx.beginPath();
    for (let a = 0; a <= 60; a++) {
      const angle = (a / 60) * Math.PI * 2;
      const wobble =
        fbm(Math.cos(angle) * 2 + r * 0.1, Math.sin(angle) * 2) * radius * 0.1;
      const px = cx + Math.cos(angle) * (radius + wobble);
      const py = cy + Math.sin(angle) * (radius + wobble);
      a === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
    }
    ctx.closePath();
    const ci = Math.floor((r / rings) * (colors.length - 1));
    ctx.fillStyle = colors[ci];
    ctx.fill();
  }
}

function generateCrystalForm(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  colors: string[],
  complexity: number,
  rng: SeededRandom
) {
  ctx.fillStyle = colors[0];
  ctx.fillRect(0, 0, w, h);

  const crystals = Math.floor(10 + complexity / 5);
  for (let i = 0; i < crystals; i++) {
    const cx = rng.float(0, w),
      cy = rng.float(0, h);
    const sides = rng.int(4, 8);
    const size = rng.float(100, 400);
    const color = rng.pick(colors.slice(1));

    ctx.beginPath();
    for (let s = 0; s <= sides; s++) {
      const angle = (s / sides) * Math.PI * 2 + rng.float(-0.1, 0.1);
      const r = size * (0.7 + rng.float(0, 0.6));
      const px = cx + Math.cos(angle) * r;
      const py = cy + Math.sin(angle) * r;
      s === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
    }
    ctx.closePath();

    const grad = ctx.createRadialGradient(
      cx - size * 0.3,
      cy - size * 0.3,
      0,
      cx,
      cy,
      size
    );
    grad.addColorStop(0, hexToRgba(color, 0.9));
    grad.addColorStop(1, hexToRgba(color, 0.3));
    ctx.fillStyle = grad;
    ctx.fill();
    ctx.strokeStyle = hexToRgba(color, 0.5);
    ctx.lineWidth = 2;
    ctx.stroke();
  }
}

// ===== GEOMETRIC =====

function generateSacredGeometry(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  colors: string[],
  complexity: number,
  rng: SeededRandom
) {
  ctx.fillStyle = colors[0];
  ctx.fillRect(0, 0, w, h);
  const cx = w / 2,
    cy = h / 2;
  const maxR = Math.min(w, h) * 0.45;
  const circles = Math.floor(6 + complexity / 10);

  ctx.strokeStyle = hexToRgba(colors[1] || colors[0], 0.5);
  ctx.lineWidth = 2;

  // Seed of life pattern
  for (let ring = 0; ring < circles; ring++) {
    const ringR = maxR * ((ring + 1) / circles);
    for (let i = 0; i < 6; i++) {
      const angle = (i / 6) * Math.PI * 2;
      const x = cx + Math.cos(angle) * ringR * 0.5;
      const y = cy + Math.sin(angle) * ringR * 0.5;
      ctx.beginPath();
      ctx.arc(x, y, ringR * 0.5, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.arc(cx, cy, ringR * 0.5, 0, Math.PI * 2);
    ctx.stroke();
  }
}

function generateIsometricGrid(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  colors: string[],
  complexity: number,
  rng: SeededRandom
) {
  ctx.fillStyle = colors[0];
  ctx.fillRect(0, 0, w, h);

  const size = 80 - complexity * 0.3;
  const cols = Math.ceil(w / size) + 2;
  const rows = Math.ceil(h / (size * 0.866)) + 2;

  for (let row = -1; row < rows; row++) {
    for (let col = -1; col < cols; col++) {
      const x = col * size + (row % 2) * (size / 2);
      const y = row * size * 0.866;

      if (rng.bool(0.7)) {
        const color = rng.pick(colors.slice(1));
        const height = rng.float(20, 80);
        drawIsoCube(ctx, x, y, size * 0.4, height, color, rng);
      }
    }
  }
}

function drawIsoCube(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  height: number,
  color: string,
  rng: SeededRandom
) {
  const rgb = hexToRgb(color);

  // Top face
  ctx.beginPath();
  ctx.moveTo(x, y - height);
  ctx.lineTo(x + size, y - height + size * 0.5);
  ctx.lineTo(x, y - height + size);
  ctx.lineTo(x - size, y - height + size * 0.5);
  ctx.closePath();
  ctx.fillStyle = `rgb(${Math.min(255, rgb.r + 40)},${Math.min(
    255,
    rgb.g + 40
  )},${Math.min(255, rgb.b + 40)})`;
  ctx.fill();

  // Left face
  ctx.beginPath();
  ctx.moveTo(x - size, y - height + size * 0.5);
  ctx.lineTo(x, y - height + size);
  ctx.lineTo(x, y + size);
  ctx.lineTo(x - size, y + size * 0.5);
  ctx.closePath();
  ctx.fillStyle = `rgb(${Math.max(0, rgb.r - 30)},${Math.max(
    0,
    rgb.g - 30
  )},${Math.max(0, rgb.b - 30)})`;
  ctx.fill();

  // Right face
  ctx.beginPath();
  ctx.moveTo(x + size, y - height + size * 0.5);
  ctx.lineTo(x, y - height + size);
  ctx.lineTo(x, y + size);
  ctx.lineTo(x + size, y + size * 0.5);
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
}

function generateVoronoiCells(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  colors: string[],
  complexity: number,
  rng: SeededRandom
) {
  const imageData = ctx.createImageData(w, h);
  const data = imageData.data;

  const pointCount = Math.floor(20 + complexity);
  const points = Array.from({ length: pointCount }, () => ({
    x: rng.float(0, w),
    y: rng.float(0, h),
    color: rng.pick(colors),
  }));

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      let minDist = Infinity,
        closest = points[0];
      for (const p of points) {
        const d = Math.hypot(x - p.x, y - p.y);
        if (d < minDist) {
          minDist = d;
          closest = p;
        }
      }
      const c = hexToRgb(closest.color);
      const edge = minDist < 5 ? 0.3 : 1;
      const idx = (y * w + x) * 4;
      data[idx] = c.r * edge;
      data[idx + 1] = c.g * edge;
      data[idx + 2] = c.b * edge;
      data[idx + 3] = 255;
    }
  }
  ctx.putImageData(imageData, 0, 0);
}

function generateHexagonMesh(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  colors: string[],
  complexity: number,
  rng: SeededRandom
) {
  ctx.fillStyle = colors[0];
  ctx.fillRect(0, 0, w, h);

  const size = 60 - complexity * 0.3;
  const hexH = size * 2;
  const hexW = Math.sqrt(3) * size;
  const cols = Math.ceil(w / hexW) + 1;
  const rows = Math.ceil(h / (hexH * 0.75)) + 1;

  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      const x = col * hexW + (row % 2) * (hexW / 2);
      const y = row * hexH * 0.75;
      const color = rng.pick(colors.slice(1));

      ctx.beginPath();
      for (let i = 0; i < 6; i++) {
        const angle = (i / 6) * Math.PI * 2 - Math.PI / 6;
        const px = x + Math.cos(angle) * size;
        const py = y + Math.sin(angle) * size;
        i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fillStyle = hexToRgba(color, rng.float(0.3, 0.9));
      ctx.fill();
      ctx.strokeStyle = hexToRgba(colors[0], 0.3);
      ctx.lineWidth = 2;
      ctx.stroke();
    }
  }
}

function generateFractalTiles(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  colors: string[],
  complexity: number,
  rng: SeededRandom
) {
  ctx.fillStyle = colors[0];
  ctx.fillRect(0, 0, w, h);
  subdivide(ctx, 0, 0, w, h, Math.floor(3 + complexity / 25), colors, rng);
}

function subdivide(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  depth: number,
  colors: string[],
  rng: SeededRandom
) {
  if (depth <= 0 || w < 20 || h < 20) {
    ctx.fillStyle = rng.pick(colors);
    ctx.fillRect(x + 2, y + 2, w - 4, h - 4);
    return;
  }

  const splitH = rng.bool();
  if (splitH) {
    const split = rng.float(0.3, 0.7);
    subdivide(ctx, x, y, w * split, h, depth - 1, colors, rng);
    subdivide(
      ctx,
      x + w * split,
      y,
      w * (1 - split),
      h,
      depth - 1,
      colors,
      rng
    );
  } else {
    const split = rng.float(0.3, 0.7);
    subdivide(ctx, x, y, w, h * split, depth - 1, colors, rng);
    subdivide(
      ctx,
      x,
      y + h * split,
      w,
      h * (1 - split),
      depth - 1,
      colors,
      rng
    );
  }
}

// ===== ATMOSPHERIC =====

function generateBokeh(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  colors: string[],
  complexity: number,
  rng: SeededRandom
) {
  const bg = ctx.createLinearGradient(0, 0, w, h);
  bg.addColorStop(0, colors[0]);
  bg.addColorStop(1, colors[1] || colors[0]);
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  const count = Math.floor(30 + complexity * 1.5);
  for (let i = 0; i < count; i++) {
    const x = rng.float(0, w),
      y = rng.float(0, h);
    const r = rng.float(20, 200);
    const color = rng.pick(colors.slice(1));

    const grad = ctx.createRadialGradient(x, y, 0, x, y, r);
    grad.addColorStop(0, hexToRgba(color, 0.4));
    grad.addColorStop(0.5, hexToRgba(color, 0.2));
    grad.addColorStop(1, "transparent");
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
}

function generateLensFlare(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  colors: string[],
  complexity: number,
  rng: SeededRandom
) {
  ctx.fillStyle = colors[0];
  ctx.fillRect(0, 0, w, h);

  const sourceX = rng.float(w * 0.2, w * 0.8);
  const sourceY = rng.float(h * 0.2, h * 0.8);
  const flareCount = Math.floor(5 + complexity / 15);

  for (let i = 0; i < flareCount; i++) {
    const t = (i + 1) / flareCount;
    const x = sourceX + (w / 2 - sourceX) * t * 2;
    const y = sourceY + (h / 2 - sourceY) * t * 2;
    const r = rng.float(50, 200) * (1 - t * 0.5);
    const color = rng.pick(colors.slice(1));

    const grad = ctx.createRadialGradient(x, y, 0, x, y, r);
    grad.addColorStop(0, hexToRgba(color, 0.6));
    grad.addColorStop(1, "transparent");
    ctx.globalCompositeOperation = "screen";
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalCompositeOperation = "source-over";
}

function generateLightLeak(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  colors: string[],
  complexity: number,
  rng: SeededRandom
) {
  ctx.fillStyle = colors[0];
  ctx.fillRect(0, 0, w, h);

  const leaks = Math.floor(3 + complexity / 20);
  ctx.globalCompositeOperation = "screen";

  for (let i = 0; i < leaks; i++) {
    const edge = rng.int(0, 3); // 0=top, 1=right, 2=bottom, 3=left
    let x1, y1, x2, y2;

    switch (edge) {
      case 0:
        x1 = rng.float(0, w);
        y1 = 0;
        x2 = x1 + rng.gaussian(0, 200);
        y2 = h;
        break;
      case 1:
        x1 = w;
        y1 = rng.float(0, h);
        x2 = 0;
        y2 = y1 + rng.gaussian(0, 200);
        break;
      case 2:
        x1 = rng.float(0, w);
        y1 = h;
        x2 = x1 + rng.gaussian(0, 200);
        y2 = 0;
        break;
      default:
        x1 = 0;
        y1 = rng.float(0, h);
        x2 = w;
        y2 = y1 + rng.gaussian(0, 200);
    }

    const grad = ctx.createLinearGradient(x1, y1, x2, y2);
    const color = rng.pick(colors.slice(1));
    grad.addColorStop(0, hexToRgba(color, 0.7));
    grad.addColorStop(0.3, hexToRgba(color, 0.3));
    grad.addColorStop(1, "transparent");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);
  }
  ctx.globalCompositeOperation = "source-over";
}

function generateSunRays(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  colors: string[],
  complexity: number,
  rng: SeededRandom
) {
  const bg = ctx.createRadialGradient(
    w / 2,
    h / 2,
    0,
    w / 2,
    h / 2,
    Math.max(w, h)
  );
  bg.addColorStop(0, colors[1] || colors[0]);
  bg.addColorStop(1, colors[0]);
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  const cx = rng.float(w * 0.3, w * 0.7);
  const cy = rng.float(h * 0.2, h * 0.5);
  const rays = Math.floor(12 + complexity / 5);

  ctx.globalCompositeOperation = "screen";
  for (let i = 0; i < rays; i++) {
    const angle = (i / rays) * Math.PI * 2 + rng.gaussian(0, 0.1);
    const length = Math.max(w, h) * 1.5;
    const width = rng.float(0.02, 0.08);

    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(
      cx + Math.cos(angle - width) * length,
      cy + Math.sin(angle - width) * length
    );
    ctx.lineTo(
      cx + Math.cos(angle + width) * length,
      cy + Math.sin(angle + width) * length
    );
    ctx.closePath();

    const grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, length * 0.5);
    const color = rng.pick(colors.slice(1));
    grad.addColorStop(0, hexToRgba(color, 0.5));
    grad.addColorStop(1, "transparent");
    ctx.fillStyle = grad;
    ctx.fill();
  }
  ctx.globalCompositeOperation = "source-over";
}

// ===== PAINTERLY =====

function generateOilStrokes(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  colors: string[],
  complexity: number,
  layerCount: number,
  rng: SeededRandom
) {
  ctx.fillStyle = colors[0];
  ctx.fillRect(0, 0, w, h);

  const strokes = Math.floor(200 + complexity * 10);
  for (let i = 0; i < strokes; i++) {
    const x = rng.float(-100, w + 100);
    const y = rng.float(-100, h + 100);
    const angle = rng.float(0, Math.PI * 2);
    const len = rng.float(50, 300);
    const width = rng.float(10, 60);
    const color = rng.pick(colors.slice(1));

    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);

    const grad = ctx.createLinearGradient(-len / 2, 0, len / 2, 0);
    grad.addColorStop(0, "transparent");
    grad.addColorStop(0.2, hexToRgba(color, 0.7));
    grad.addColorStop(0.8, hexToRgba(color, 0.7));
    grad.addColorStop(1, "transparent");

    ctx.beginPath();
    ctx.ellipse(0, 0, len / 2, width / 2, 0, 0, Math.PI * 2);
    ctx.fillStyle = grad;
    ctx.fill();
    ctx.restore();
  }
}

function generateWatercolor(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  colors: string[],
  complexity: number,
  rng: SeededRandom
) {
  ctx.fillStyle = "#faf8f5";
  ctx.fillRect(0, 0, w, h);

  const blobs = Math.floor(10 + complexity / 5);
  for (let i = 0; i < blobs; i++) {
    const cx = rng.float(0, w),
      cy = rng.float(0, h);
    const maxR = rng.float(200, 600);
    const color = rng.pick(colors);

    for (let layer = 5; layer >= 0; layer--) {
      const r = maxR * ((layer + 1) / 6);
      ctx.beginPath();
      for (let a = 0; a <= 30; a++) {
        const angle = (a / 30) * Math.PI * 2;
        const noise =
          fbm(Math.cos(angle) * 2 + i, Math.sin(angle) * 2 + layer) * r * 0.3;
        const px = cx + Math.cos(angle) * (r + noise);
        const py = cy + Math.sin(angle) * (r + noise);
        a === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fillStyle = hexToRgba(color, 0.03 + layer * 0.02);
      ctx.fill();
    }
  }
}

function generateImpasto(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  colors: string[],
  complexity: number,
  rng: SeededRandom
) {
  ctx.fillStyle = colors[0];
  ctx.fillRect(0, 0, w, h);

  const strokes = Math.floor(100 + complexity * 5);
  for (let i = 0; i < strokes; i++) {
    const x = rng.float(0, w),
      y = rng.float(0, h);
    const angle = rng.float(0, Math.PI);
    const len = rng.float(30, 150);
    const width = rng.float(20, 80);
    const color = rng.pick(colors.slice(1));

    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);

    // Thick paint look with highlight
    ctx.beginPath();
    ctx.ellipse(0, 0, len / 2, width / 2, 0, 0, Math.PI * 2);
    ctx.fillStyle = color;
    ctx.fill();

    // Highlight edge
    ctx.beginPath();
    ctx.ellipse(
      -len * 0.1,
      -width * 0.2,
      len * 0.3,
      width * 0.2,
      0,
      0,
      Math.PI * 2
    );
    const rgb = hexToRgb(color);
    ctx.fillStyle = `rgba(${Math.min(255, rgb.r + 60)},${Math.min(
      255,
      rgb.g + 60
    )},${Math.min(255, rgb.b + 60)},0.5)`;
    ctx.fill();

    ctx.restore();
  }
}

// ===== FRACTAL =====

function generateMandelbrot(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  colors: string[],
  complexity: number,
  rng: SeededRandom
) {
  const imageData = ctx.createImageData(w, h);
  const data = imageData.data;

  const maxIter = Math.floor(50 + complexity);
  const zoom = 2.5 + rng.float(0, 1);
  const offsetX = -0.5 + rng.float(-0.3, 0.3);
  const offsetY = rng.float(-0.3, 0.3);

  for (let py = 0; py < h; py++) {
    for (let px = 0; px < w; px++) {
      const x0 = (px / w - 0.5) * zoom + offsetX;
      const y0 = (py / h - 0.5) * zoom * (h / w) + offsetY;

      let x = 0,
        y = 0,
        iter = 0;
      while (x * x + y * y <= 4 && iter < maxIter) {
        const xTemp = x * x - y * y + x0;
        y = 2 * x * y + y0;
        x = xTemp;
        iter++;
      }

      const ci = Math.floor((iter / maxIter) * (colors.length - 1));
      const c = iter === maxIter ? { r: 0, g: 0, b: 0 } : hexToRgb(colors[ci]);
      const idx = (py * w + px) * 4;
      data[idx] = c.r;
      data[idx + 1] = c.g;
      data[idx + 2] = c.b;
      data[idx + 3] = 255;
    }
  }
  ctx.putImageData(imageData, 0, 0);
}

function generateJuliaSet(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  colors: string[],
  complexity: number,
  rng: SeededRandom
) {
  const imageData = ctx.createImageData(w, h);
  const data = imageData.data;

  const maxIter = Math.floor(50 + complexity);
  const cRe = rng.float(-0.8, 0.4);
  const cIm = rng.float(-0.8, 0.8);
  const zoom = 2.5;

  for (let py = 0; py < h; py++) {
    for (let px = 0; px < w; px++) {
      let x = (px / w - 0.5) * zoom;
      let y = (py / h - 0.5) * zoom * (h / w);
      let iter = 0;

      while (x * x + y * y <= 4 && iter < maxIter) {
        const xTemp = x * x - y * y + cRe;
        y = 2 * x * y + cIm;
        x = xTemp;
        iter++;
      }

      const t = iter / maxIter;
      const ci = Math.floor(t * (colors.length - 1));
      const c = iter === maxIter ? { r: 0, g: 0, b: 0 } : hexToRgb(colors[ci]);
      const idx = (py * w + px) * 4;
      data[idx] = c.r;
      data[idx + 1] = c.g;
      data[idx + 2] = c.b;
      data[idx + 3] = 255;
    }
  }
  ctx.putImageData(imageData, 0, 0);
}

function generateRecursiveTree(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  colors: string[],
  complexity: number,
  rng: SeededRandom
) {
  ctx.fillStyle = colors[0];
  ctx.fillRect(0, 0, w, h);

  const trees = rng.int(1, 3);
  for (let t = 0; t < trees; t++) {
    const startX = rng.float(w * 0.2, w * 0.8);
    drawTreeBranch(
      ctx,
      startX,
      h,
      -Math.PI / 2,
      250 + complexity,
      12,
      rng.pick(colors.slice(1)),
      rng
    );
  }
}

function drawTreeBranch(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  angle: number,
  len: number,
  depth: number,
  color: string,
  rng: SeededRandom
) {
  if (depth <= 0 || len < 5) return;

  const endX = x + Math.cos(angle) * len;
  const endY = y + Math.sin(angle) * len;

  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(endX, endY);
  ctx.strokeStyle = hexToRgba(color, 0.5 + depth * 0.04);
  ctx.lineWidth = depth * 1.5;
  ctx.lineCap = "round";
  ctx.stroke();

  const spread = 0.4 + rng.float(-0.1, 0.1);
  const shrink = 0.7 + rng.float(-0.05, 0.05);

  drawTreeBranch(
    ctx,
    endX,
    endY,
    angle - spread,
    len * shrink,
    depth - 1,
    color,
    rng
  );
  drawTreeBranch(
    ctx,
    endX,
    endY,
    angle + spread,
    len * shrink,
    depth - 1,
    color,
    rng
  );
  if (rng.bool(0.3))
    drawTreeBranch(
      ctx,
      endX,
      endY,
      angle,
      len * shrink * 0.8,
      depth - 1,
      color,
      rng
    );
}

// ===== ATMOSPHERIC EFFECTS =====

function addAtmosphericEffect(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  rng: SeededRandom,
  colors: string[]
) {
  const effect = rng.pick(["glow", "dust", "flare", "mist", "none", "none"]);

  switch (effect) {
    case "glow": {
      const x = rng.float(w * 0.2, w * 0.8);
      const y = rng.float(h * 0.2, h * 0.8);
      const grad = ctx.createRadialGradient(
        x,
        y,
        0,
        x,
        y,
        Math.max(w, h) * 0.5
      );
      grad.addColorStop(0, hexToRgba(rng.pick(colors), 0.3));
      grad.addColorStop(1, "transparent");
      ctx.globalCompositeOperation = "screen";
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);
      ctx.globalCompositeOperation = "source-over";
      break;
    }
    case "dust": {
      for (let i = 0; i < 50; i++) {
        ctx.beginPath();
        ctx.arc(
          rng.float(0, w),
          rng.float(0, h),
          rng.float(1, 3),
          0,
          Math.PI * 2
        );
        ctx.fillStyle = `rgba(255,255,255,${rng.float(0.1, 0.3)})`;
        ctx.fill();
      }
      break;
    }
    case "mist": {
      ctx.globalAlpha = 0.1;
      for (let i = 0; i < 3; i++) {
        const y = rng.float(h * 0.3, h);
        const grad = ctx.createLinearGradient(0, y - 200, 0, y + 200);
        grad.addColorStop(0, "transparent");
        grad.addColorStop(0.5, `rgba(255,255,255,0.3)`);
        grad.addColorStop(1, "transparent");
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, w, h);
      }
      ctx.globalAlpha = 1;
      break;
    }
  }
}

// ===== NEW GENERATION ALGORITHMS =====

function generateOceanWaves(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  colors: string[],
  complexity: number,
  rng: SeededRandom
) {
  const bg = ctx.createLinearGradient(0, 0, 0, h);
  bg.addColorStop(0, colors[0]);
  bg.addColorStop(1, colors[1] || colors[0]);
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  const waveCount = Math.floor(8 + complexity / 10);
  for (let i = 0; i < waveCount; i++) {
    const baseY = h * (0.3 + i * 0.08);
    const amplitude = rng.float(30, 100) * (complexity / 50);
    const freq = rng.float(0.002, 0.005);
    const color = rng.pick(colors);

    ctx.beginPath();
    ctx.moveTo(0, h);
    for (let x = 0; x <= w; x += 10) {
      const y =
        baseY + Math.sin(x * freq + i) * amplitude + fbm(x * 0.005, i) * 50;
      ctx.lineTo(x, y);
    }
    ctx.lineTo(w, h);
    ctx.closePath();
    ctx.fillStyle = hexToRgba(color, 0.3 + i * 0.05);
    ctx.fill();
  }
}

function generateNeuralNetwork(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  colors: string[],
  complexity: number,
  rng: SeededRandom
) {
  ctx.fillStyle = colors[0];
  ctx.fillRect(0, 0, w, h);

  const nodes: { x: number; y: number }[] = [];
  const nodeCount = Math.floor(30 + complexity);
  for (let i = 0; i < nodeCount; i++)
    nodes.push({ x: rng.float(50, w - 50), y: rng.float(50, h - 50) });

  // Draw connections
  ctx.strokeStyle = hexToRgba(colors[1] || colors[0], 0.3);
  ctx.lineWidth = 1;
  for (let i = 0; i < nodes.length; i++) {
    for (let j = i + 1; j < nodes.length; j++) {
      const dist = Math.hypot(nodes[i].x - nodes[j].x, nodes[i].y - nodes[j].y);
      if (dist < 300) {
        ctx.beginPath();
        ctx.moveTo(nodes[i].x, nodes[i].y);
        ctx.lineTo(nodes[j].x, nodes[j].y);
        ctx.globalAlpha = 1 - dist / 300;
        ctx.stroke();
      }
    }
  }
  ctx.globalAlpha = 1;

  // Draw nodes
  nodes.forEach((n) => {
    const size = rng.float(5, 15);
    const grad = ctx.createRadialGradient(n.x, n.y, 0, n.x, n.y, size);
    grad.addColorStop(0, rng.pick(colors));
    grad.addColorStop(1, "transparent");
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(n.x, n.y, size, 0, Math.PI * 2);
    ctx.fill();
  });
}

function generateSpiralPattern(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  colors: string[],
  complexity: number,
  rng: SeededRandom
) {
  ctx.fillStyle = colors[0];
  ctx.fillRect(0, 0, w, h);
  const cx = w / 2 + rng.gaussian(0, w * 0.1),
    cy = h / 2 + rng.gaussian(0, h * 0.1);
  const arms = rng.int(3, 8);
  const turns = 5 + complexity / 20;

  for (let arm = 0; arm < arms; arm++) {
    const armOffset = (arm / arms) * Math.PI * 2;
    const color = rng.pick(colors.slice(1));
    ctx.strokeStyle = color;
    ctx.lineWidth = 3 + complexity / 30;

    ctx.beginPath();
    for (let t = 0; t < turns * Math.PI * 2; t += 0.1) {
      const r = t * 30;
      const x = cx + Math.cos(t + armOffset) * r;
      const y = cy + Math.sin(t + armOffset) * r;
      t === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
    }
    ctx.globalAlpha = 0.6;
    ctx.stroke();
    ctx.globalAlpha = 1;
  }
}

function generateTopographic(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  colors: string[],
  complexity: number,
  rng: SeededRandom
) {
  ctx.fillStyle = colors[0];
  ctx.fillRect(0, 0, w, h);
  const levels = Math.floor(15 + complexity / 5);
  const scale = 3 + rng.float(0, 2);

  for (let level = 0; level < levels; level++) {
    const threshold = level / levels;
    const color =
      colors[Math.floor((level / levels) * (colors.length - 1)) + 1] ||
      colors[1];
    ctx.strokeStyle = hexToRgba(color, 0.6);
    ctx.lineWidth = 1;

    for (let y = 0; y < h; y += 3) {
      let inContour = false;
      ctx.beginPath();
      for (let x = 0; x < w; x += 3) {
        const noise = (fbm((x / w) * scale, (y / h) * scale, 4) + 1) / 2;
        if (Math.abs(noise - threshold) < 0.02) {
          if (!inContour) {
            ctx.moveTo(x, y);
            inContour = true;
          } else ctx.lineTo(x, y);
        } else inContour = false;
      }
      ctx.stroke();
    }
  }
}

function generateAuroraSky(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  colors: string[],
  complexity: number,
  rng: SeededRandom
) {
  const bg = ctx.createLinearGradient(0, 0, 0, h);
  bg.addColorStop(0, "#0a0a1a");
  bg.addColorStop(1, "#000005");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // Stars
  for (let i = 0; i < 150; i++) {
    ctx.beginPath();
    ctx.arc(
      rng.float(0, w),
      rng.float(0, h * 0.7),
      rng.float(0.5, 1.5),
      0,
      Math.PI * 2
    );
    ctx.fillStyle = `rgba(255,255,255,${rng.float(0.3, 1)})`;
    ctx.fill();
  }

  // Aurora bands
  ctx.globalCompositeOperation = "screen";
  for (let band = 0; band < 5; band++) {
    const baseY = rng.float(h * 0.2, h * 0.5);
    const color = rng.pick(colors);

    for (let x = 0; x < w; x += 5) {
      const noise = fbm(x * 0.003 + band, band * 0.5) * 150;
      const height = rng.float(100, 300);
      const grad = ctx.createLinearGradient(
        x,
        baseY + noise,
        x,
        baseY + noise + height
      );
      grad.addColorStop(0, hexToRgba(color, 0.6));
      grad.addColorStop(1, "transparent");
      ctx.fillStyle = grad;
      ctx.fillRect(x, baseY + noise, 6, height);
    }
  }
  ctx.globalCompositeOperation = "source-over";
}

function generateSplatter(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  colors: string[],
  complexity: number,
  rng: SeededRandom
) {
  ctx.fillStyle = colors[0];
  ctx.fillRect(0, 0, w, h);
  const splatters = Math.floor(20 + complexity);

  for (let i = 0; i < splatters; i++) {
    const cx = rng.float(0, w),
      cy = rng.float(0, h);
    const color = rng.pick(colors.slice(1));
    const droplets = rng.int(10, 40);

    for (let d = 0; d < droplets; d++) {
      const angle = rng.float(0, Math.PI * 2);
      const dist = rng.float(5, 150);
      const size = rng.float(3, 30) * (1 - dist / 200);
      const x = cx + Math.cos(angle) * dist,
        y = cy + Math.sin(angle) * dist;
      ctx.beginPath();
      ctx.arc(x, y, Math.max(1, size), 0, Math.PI * 2);
      ctx.fillStyle = hexToRgba(color, rng.float(0.5, 1));
      ctx.fill();
    }
  }
}

function generateGradientMesh(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  colors: string[],
  complexity: number,
  rng: SeededRandom
) {
  const gridSize = Math.floor(4 + complexity / 20);
  const cellW = w / gridSize,
    cellH = h / gridSize;

  for (let row = 0; row < gridSize; row++) {
    for (let col = 0; col < gridSize; col++) {
      const x = col * cellW,
        y = row * cellH;
      const c1 = rng.pick(colors),
        c2 = rng.pick(colors),
        c3 = rng.pick(colors),
        c4 = rng.pick(colors);

      const grad = ctx.createLinearGradient(x, y, x + cellW, y + cellH);
      grad.addColorStop(0, c1);
      grad.addColorStop(0.33, c2);
      grad.addColorStop(0.66, c3);
      grad.addColorStop(1, c4);
      ctx.fillStyle = grad;
      ctx.fillRect(x, y, cellW + 1, cellH + 1);
    }
  }
}

function generateSierpinski(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  colors: string[],
  complexity: number,
  rng: SeededRandom
) {
  ctx.fillStyle = colors[0];
  ctx.fillRect(0, 0, w, h);
  const depth = Math.floor(5 + complexity / 20);

  function drawTriangle(
    x1: number,
    y1: number,
    x2: number,
    y2: number,
    x3: number,
    y3: number,
    d: number
  ) {
    if (d === 0) {
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.lineTo(x3, y3);
      ctx.closePath();
      ctx.fillStyle = colors[d % colors.length] || colors[1];
      ctx.fill();
      return;
    }
    const mx1 = (x1 + x2) / 2,
      my1 = (y1 + y2) / 2;
    const mx2 = (x2 + x3) / 2,
      my2 = (y2 + y3) / 2;
    const mx3 = (x3 + x1) / 2,
      my3 = (y3 + y1) / 2;
    drawTriangle(x1, y1, mx1, my1, mx3, my3, d - 1);
    drawTriangle(mx1, my1, x2, y2, mx2, my2, d - 1);
    drawTriangle(mx3, my3, mx2, my2, x3, y3, d - 1);
  }

  const margin = 100;
  drawTriangle(
    w / 2,
    margin,
    margin,
    h - margin,
    w - margin,
    h - margin,
    depth
  );
}

function generateGlitchArt(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  colors: string[],
  complexity: number,
  rng: SeededRandom
) {
  // Base gradient
  const grad = ctx.createLinearGradient(0, 0, w, h);
  grad.addColorStop(0, colors[0]);
  grad.addColorStop(1, colors[1] || colors[0]);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  // Glitch bars
  const glitches = Math.floor(10 + complexity / 5);
  for (let i = 0; i < glitches; i++) {
    const y = rng.float(0, h);
    const barH = rng.float(5, 50);
    const offset = rng.float(-100, 100);

    const imgData = ctx.getImageData(0, y, w, barH);
    ctx.putImageData(imgData, offset, y);

    ctx.fillStyle = hexToRgba(rng.pick(colors), 0.3);
    ctx.fillRect(0, y, w, barH);
  }

  // RGB shift
  ctx.globalCompositeOperation = "screen";
  ctx.fillStyle = hexToRgba("#ff0000", 0.1);
  ctx.fillRect(rng.float(-20, 20), 0, w, h);
  ctx.fillStyle = hexToRgba("#00ff00", 0.1);
  ctx.fillRect(rng.float(-20, 20), 0, w, h);
  ctx.fillStyle = hexToRgba("#0000ff", 0.1);
  ctx.fillRect(rng.float(-20, 20), 0, w, h);
  ctx.globalCompositeOperation = "source-over";
}

function generateCircuitBoard(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  colors: string[],
  complexity: number,
  rng: SeededRandom
) {
  ctx.fillStyle = colors[0];
  ctx.fillRect(0, 0, w, h);
  const gridSize = 40 - complexity / 5;
  const lineColor = colors[1] || "#00ff00";

  ctx.strokeStyle = hexToRgba(lineColor, 0.8);
  ctx.lineWidth = 2;

  for (let y = 0; y < h; y += gridSize) {
    for (let x = 0; x < w; x += gridSize) {
      if (rng.bool(0.6)) {
        ctx.beginPath();
        ctx.moveTo(x, y);
        const dir = rng.int(0, 3);
        if (dir === 0) ctx.lineTo(x + gridSize, y);
        else if (dir === 1) ctx.lineTo(x, y + gridSize);
        else if (dir === 2) {
          ctx.lineTo(x + gridSize / 2, y);
          ctx.lineTo(x + gridSize / 2, y + gridSize);
        } else {
          ctx.lineTo(x, y + gridSize / 2);
          ctx.lineTo(x + gridSize, y + gridSize / 2);
        }
        ctx.stroke();
      }
      if (rng.bool(0.15)) {
        ctx.beginPath();
        ctx.arc(x, y, rng.float(3, 8), 0, Math.PI * 2);
        ctx.fillStyle = rng.pick(colors.slice(1));
        ctx.fill();
      }
    }
  }
}

function generateNeonGrid(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  colors: string[],
  complexity: number,
  rng: SeededRandom
) {
  ctx.fillStyle = "#0a0a1a";
  ctx.fillRect(0, 0, w, h);
  const gridSize = 80 - complexity / 3;
  const perspective = 0.5 + complexity / 200;

  ctx.strokeStyle = colors[1] || "#ff00ff";
  ctx.lineWidth = 2;
  ctx.shadowBlur = 20;

  // Horizontal lines with perspective
  for (
    let y = h * 0.5;
    y < h;
    y += gridSize * (1 + ((y - h * 0.5) / h) * perspective)
  ) {
    ctx.shadowColor = colors[1] || "#ff00ff";
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(w, y);
    ctx.stroke();
  }

  // Vertical lines converging
  const vanishX = w / 2,
    vanishY = h * 0.4;
  for (let x = 0; x < w; x += gridSize) {
    ctx.beginPath();
    ctx.moveTo(x, h);
    ctx.lineTo(vanishX + (x - vanishX) * 0.1, vanishY);
    ctx.stroke();
  }

  ctx.shadowBlur = 0;
}

function generateHalftone(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  colors: string[],
  complexity: number,
  rng: SeededRandom
) {
  ctx.fillStyle = colors[0];
  ctx.fillRect(0, 0, w, h);
  const dotSpacing = 20 - complexity / 10;
  const maxRadius = dotSpacing * 0.45;

  for (let y = 0; y < h; y += dotSpacing) {
    for (let x = 0; x < w; x += dotSpacing) {
      const noise = (fbm((x / w) * 4, (y / h) * 4) + 1) / 2;
      const radius = noise * maxRadius;
      if (radius > 1) {
        ctx.beginPath();
        ctx.arc(x, y, radius, 0, Math.PI * 2);
        ctx.fillStyle =
          colors[Math.floor(noise * (colors.length - 1)) + 1] || colors[1];
        ctx.fill();
      }
    }
  }
}

function generateRetroWaves(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  colors: string[],
  complexity: number,
  rng: SeededRandom
) {
  // Synthwave gradient background
  const bg = ctx.createLinearGradient(0, 0, 0, h);
  bg.addColorStop(0, "#2d1b4e");
  bg.addColorStop(0.5, "#1a0533");
  bg.addColorStop(1, "#0d0015");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // Sun
  const sunY = h * 0.4;
  const sunGrad = ctx.createRadialGradient(w / 2, sunY, 0, w / 2, sunY, 200);
  sunGrad.addColorStop(0, "#ff6b35");
  sunGrad.addColorStop(0.5, "#f72585");
  sunGrad.addColorStop(1, "transparent");
  ctx.fillStyle = sunGrad;
  ctx.beginPath();
  ctx.arc(w / 2, sunY, 200, 0, Math.PI * 2);
  ctx.fill();

  // Horizontal stripes through sun
  for (let i = 0; i < 10; i++) {
    const y = sunY - 100 + i * 25;
    ctx.fillStyle = "#0d0015";
    ctx.fillRect(w / 2 - 200, y, 400, 8 + i * 2);
  }

  // Grid perspective
  ctx.strokeStyle = "#ff00ff";
  ctx.lineWidth = 2;
  ctx.shadowColor = "#ff00ff";
  ctx.shadowBlur = 10;
  for (let y = h * 0.6; y < h; y += 30) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(w, y);
    ctx.stroke();
  }
  for (let x = 0; x < w; x += 60) {
    ctx.beginPath();
    ctx.moveTo(x, h * 0.6);
    ctx.lineTo(w / 2 + (x - w / 2) * 0.2, h);
    ctx.stroke();
  }
  ctx.shadowBlur = 0;
}

function generateDitherGradient(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  colors: string[],
  complexity: number,
  rng: SeededRandom
) {
  const c1 = hexToRgb(colors[0]),
    c2 = hexToRgb(colors[1] || colors[0]);
  const imageData = ctx.createImageData(w, h);
  const data = imageData.data;
  const ditherSize = 4 - Math.floor(complexity / 40);

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const t = x / w;
      const threshold =
        ((x % ditherSize) + (y % ditherSize)) / (ditherSize * 2);
      const use2 = t > threshold;
      const c = use2 ? c2 : c1;
      const idx = (y * w + x) * 4;
      data[idx] = c.r;
      data[idx + 1] = c.g;
      data[idx + 2] = c.b;
      data[idx + 3] = 255;
    }
  }
  ctx.putImageData(imageData, 0, 0);
}

function generateNoiseGradient(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  colors: string[],
  complexity: number,
  rng: SeededRandom
) {
  const imageData = ctx.createImageData(w, h);
  const data = imageData.data;
  const scale = 2 + complexity / 30;
  const angle = rng.float(0, Math.PI);

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const gradT =
        ((Math.cos(angle) * x) / w + (Math.sin(angle) * y) / h + 1) / 2;
      const noise = (fbm((x / w) * scale, (y / h) * scale) + 1) / 2;
      const t = gradT * 0.7 + noise * 0.3;

      const ci = Math.floor(t * (colors.length - 1));
      const ct = (t * (colors.length - 1)) % 1;
      const c1 = hexToRgb(colors[ci]),
        c2 = hexToRgb(colors[Math.min(ci + 1, colors.length - 1)]);

      const idx = (y * w + x) * 4;
      data[idx] = c1.r * (1 - ct) + c2.r * ct;
      data[idx + 1] = c1.g * (1 - ct) + c2.g * ct;
      data[idx + 2] = c1.b * (1 - ct) + c2.b * ct;
      data[idx + 3] = 255;
    }
  }
  ctx.putImageData(imageData, 0, 0);
}
