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
import { PALETTES, hexToRgb, hexToRgba } from "../../lib/colors";
import { generateMetadata, StockMetadata } from "../../lib/metadata";

const TECH_TYPES = [
  { value: "circuit", label: "Circuit Board" },
  { value: "network", label: "Network Nodes" },
  { value: "data-stream", label: "Data Stream" },
  { value: "hologram", label: "Holographic" },
  { value: "glitch", label: "Glitch Art" },
  { value: "matrix", label: "Matrix Code" },
  { value: "grid", label: "Tech Grid" },
  { value: "particles", label: "Particle Network" },
  { value: "wave", label: "Digital Wave" },
  { value: "binary", label: "Binary Pattern" },
];

const COLOR_SCHEMES = [
  { value: "cyber", label: "Cyber Neon" },
  { value: "matrix", label: "Matrix Green" },
  { value: "blue-tech", label: "Blue Tech" },
  { value: "purple", label: "Purple Holo" },
  { value: "orange", label: "Orange Data" },
  { value: "minimal", label: "Minimal Gray" },
];

export default function TechGenerator() {
  const [techType, setTechType] = useState("circuit");
  const [colorScheme, setColorScheme] = useState("cyber");
  const [density, setDensity] = useState(60);
  const [glow, setGlow] = useState(50);
  const [metadata, setMetadata] = useState<StockMetadata | null>(null);

  const generate = useCallback(
    (canvas: HTMLCanvasElement) => {
      const ctx = canvas.getContext("2d")!;
      const { width, height } = canvas;

      const seed = createUniqueSeed();
      const rng = new SeededRandom(seed);
      initNoise(seed);

      const colors = getTechColors(colorScheme);

      switch (techType) {
        case "circuit":
          generateCircuitBoard(ctx, width, height, rng, colors, density, glow);
          break;
        case "network":
          generateNetwork(ctx, width, height, rng, colors, density, glow);
          break;
        case "data-stream":
          generateDataStream(ctx, width, height, rng, colors, density, glow);
          break;
        case "hologram":
          generateHologram(ctx, width, height, rng, colors, density, glow);
          break;
        case "glitch":
          generateGlitch(ctx, width, height, rng, colors, density);
          break;
        case "matrix":
          generateMatrix(ctx, width, height, rng, colors, density);
          break;
        case "grid":
          generateTechGrid(ctx, width, height, rng, colors, density, glow);
          break;
        case "particles":
          generateParticleNetwork(
            ctx,
            width,
            height,
            rng,
            colors,
            density,
            glow
          );
          break;
        case "wave":
          generateDigitalWave(ctx, width, height, rng, colors, density, glow);
          break;
        case "binary":
          generateBinaryPattern(ctx, width, height, rng, colors, density);
          break;
      }

      setMetadata(generateMetadata("tech", colorScheme, techType));
    },
    [techType, colorScheme, density, glow]
  );

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-white mb-2">
          Technology Generator
        </h1>
        <p className="text-zinc-400">
          Create futuristic digital art: circuits, networks, holograms, and data
          visualizations.
        </p>
      </div>

      <div className="grid lg:grid-cols-3 gap-8">
        <div className="lg:col-span-1 space-y-6">
          <Card variant="glass" padding="md">
            <h3 className="text-sm font-semibold text-zinc-300 mb-4">
              Tech Settings
            </h3>

            <div className="space-y-5">
              <Select
                label="Style"
                options={TECH_TYPES}
                value={techType}
                onChange={setTechType}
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
                label="Glow Intensity"
                value={glow}
                min={0}
                max={100}
                onChange={setGlow}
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
            <BatchGenerator generate={generate} generatorName="tech" />
          </Card>
        </div>
      </div>
    </div>
  );
}

function getTechColors(scheme: string): string[] {
  const schemes: Record<string, string[]> = {
    cyber: ["#0a0a0f", "#00f5ff", "#ff00ff", "#39ff14", "#ffffff"],
    matrix: ["#000000", "#001100", "#003300", "#00ff00", "#88ff88"],
    "blue-tech": ["#0a0a1a", "#0066ff", "#00aaff", "#00ddff", "#ffffff"],
    purple: ["#0d0015", "#7b2cbf", "#a855f7", "#d8b4fe", "#ffffff"],
    orange: ["#1a0a00", "#ff6600", "#ff9900", "#ffcc00", "#ffffff"],
    minimal: ["#0a0a0a", "#333333", "#666666", "#999999", "#ffffff"],
  };

  return schemes[scheme] || schemes["cyber"];
}

function generateCircuitBoard(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  rng: SeededRandom,
  colors: string[],
  density: number,
  glow: number
) {
  // Dark background
  ctx.fillStyle = colors[0];
  ctx.fillRect(0, 0, width, height);

  const gridSize = 40 + Math.floor((100 - density) / 2);
  const cols = Math.ceil(width / gridSize);
  const rows = Math.ceil(height / gridSize);

  ctx.strokeStyle = colors[1];
  ctx.lineWidth = 2;

  if (glow > 0) {
    ctx.shadowColor = colors[1];
    ctx.shadowBlur = glow / 5;
  }

  // Draw traces
  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      const x = col * gridSize;
      const y = row * gridSize;

      if (rng.bool(0.4)) {
        ctx.beginPath();

        // Random trace patterns
        const pattern = rng.int(0, 5);

        switch (pattern) {
          case 0: // Horizontal line
            ctx.moveTo(x, y + gridSize / 2);
            ctx.lineTo(x + gridSize, y + gridSize / 2);
            break;
          case 1: // Vertical line
            ctx.moveTo(x + gridSize / 2, y);
            ctx.lineTo(x + gridSize / 2, y + gridSize);
            break;
          case 2: // Corner
            ctx.moveTo(x, y + gridSize / 2);
            ctx.lineTo(x + gridSize / 2, y + gridSize / 2);
            ctx.lineTo(x + gridSize / 2, y + gridSize);
            break;
          case 3: // T-junction
            ctx.moveTo(x, y + gridSize / 2);
            ctx.lineTo(x + gridSize, y + gridSize / 2);
            ctx.moveTo(x + gridSize / 2, y + gridSize / 2);
            ctx.lineTo(x + gridSize / 2, y + gridSize);
            break;
          case 4: // Via (connection point)
            ctx.arc(x + gridSize / 2, y + gridSize / 2, 5, 0, Math.PI * 2);
            break;
        }

        ctx.stroke();
      }

      // Add components
      if (rng.bool(0.1)) {
        ctx.fillStyle = colors[2] || colors[1];
        const compX = x + gridSize / 4;
        const compY = y + gridSize / 4;
        const compW = gridSize / 2;
        const compH = gridSize / 2;
        ctx.fillRect(compX, compY, compW, compH);
      }
    }
  }

  ctx.shadowBlur = 0;
}

function generateNetwork(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  rng: SeededRandom,
  colors: string[],
  density: number,
  glow: number
) {
  ctx.fillStyle = colors[0];
  ctx.fillRect(0, 0, width, height);

  const nodeCount = 20 + Math.floor(density / 2);
  const nodes: { x: number; y: number; size: number }[] = [];

  // Create nodes
  for (let i = 0; i < nodeCount; i++) {
    nodes.push({
      x: rng.float(100, width - 100),
      y: rng.float(100, height - 100),
      size: rng.float(5, 20),
    });
  }

  // Draw connections
  ctx.strokeStyle = hexToRgba(colors[1], 0.3);
  ctx.lineWidth = 1;

  for (let i = 0; i < nodes.length; i++) {
    for (let j = i + 1; j < nodes.length; j++) {
      const dist = Math.sqrt(
        (nodes[i].x - nodes[j].x) ** 2 + (nodes[i].y - nodes[j].y) ** 2
      );

      if (dist < 400) {
        const alpha = 1 - dist / 400;
        ctx.strokeStyle = hexToRgba(colors[1], alpha * 0.5);

        ctx.beginPath();
        ctx.moveTo(nodes[i].x, nodes[i].y);
        ctx.lineTo(nodes[j].x, nodes[j].y);
        ctx.stroke();
      }
    }
  }

  // Draw nodes
  if (glow > 0) {
    ctx.shadowColor = colors[1];
    ctx.shadowBlur = glow / 3;
  }

  for (const node of nodes) {
    const gradient = ctx.createRadialGradient(
      node.x,
      node.y,
      0,
      node.x,
      node.y,
      node.size * 2
    );
    gradient.addColorStop(0, colors[1]);
    gradient.addColorStop(0.5, colors[2] || colors[1]);
    gradient.addColorStop(1, "transparent");

    ctx.beginPath();
    ctx.arc(node.x, node.y, node.size, 0, Math.PI * 2);
    ctx.fillStyle = gradient;
    ctx.fill();
  }

  ctx.shadowBlur = 0;
}

function generateDataStream(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  rng: SeededRandom,
  colors: string[],
  density: number,
  glow: number
) {
  ctx.fillStyle = colors[0];
  ctx.fillRect(0, 0, width, height);

  const streamCount = 10 + Math.floor(density / 5);

  if (glow > 0) {
    ctx.shadowColor = colors[1];
    ctx.shadowBlur = glow / 5;
  }

  for (let s = 0; s < streamCount; s++) {
    const startY = rng.float(0, height);
    const amplitude = rng.float(50, 150);
    const frequency = rng.float(0.005, 0.02);
    const phase = rng.float(0, Math.PI * 2);
    const color = rng.pick(colors.slice(1));

    ctx.strokeStyle = hexToRgba(color, 0.7);
    ctx.lineWidth = rng.float(1, 4);

    ctx.beginPath();
    ctx.moveTo(0, startY);

    for (let x = 0; x <= width; x += 5) {
      const noise = fbm(x * 0.002, s, 3) * amplitude * 0.5;
      const y = startY + Math.sin(x * frequency + phase) * amplitude + noise;
      ctx.lineTo(x, y);
    }

    ctx.stroke();

    // Add data points
    for (let x = 0; x < width; x += rng.float(50, 150)) {
      const y =
        startY +
        Math.sin(x * frequency + phase) * amplitude +
        fbm(x * 0.002, s, 3) * amplitude * 0.5;

      ctx.beginPath();
      ctx.arc(x, y, 3, 0, Math.PI * 2);
      ctx.fillStyle = color;
      ctx.fill();
    }
  }

  ctx.shadowBlur = 0;
}

function generateHologram(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  rng: SeededRandom,
  colors: string[],
  density: number,
  glow: number
) {
  ctx.fillStyle = colors[0];
  ctx.fillRect(0, 0, width, height);

  // Scanlines
  const lineSpacing = 4;
  ctx.strokeStyle = hexToRgba(colors[1], 0.1);
  ctx.lineWidth = 1;

  for (let y = 0; y < height; y += lineSpacing) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(width, y);
    ctx.stroke();
  }

  // Holographic elements
  if (glow > 0) {
    ctx.shadowBlur = glow / 3;
  }

  const shapeCount = 5 + Math.floor(density / 15);

  for (let i = 0; i < shapeCount; i++) {
    const cx = rng.float(width * 0.2, width * 0.8);
    const cy = rng.float(height * 0.2, height * 0.8);
    const size = rng.float(100, 300);
    const sides = rng.int(3, 8);
    const color = rng.pick(colors.slice(1));

    ctx.shadowColor = color;

    // Draw multiple offset shapes for chromatic aberration effect
    for (let offset = -2; offset <= 2; offset++) {
      ctx.beginPath();
      for (let j = 0; j <= sides; j++) {
        const angle = (j / sides) * Math.PI * 2;
        const x = cx + Math.cos(angle) * size + offset * 3;
        const y = cy + Math.sin(angle) * size;

        if (j === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.closePath();

      ctx.strokeStyle = hexToRgba(
        offset === 0 ? color : colors[(Math.abs(offset) + 1) % colors.length],
        0.5
      );
      ctx.lineWidth = 2;
      ctx.stroke();
    }
  }

  ctx.shadowBlur = 0;

  // Noise overlay
  const imageData = ctx.getImageData(0, 0, width, height);
  const data = imageData.data;

  for (let i = 0; i < data.length; i += 4) {
    const noise = (rng.next() - 0.5) * 20;
    data[i] = Math.max(0, Math.min(255, data[i] + noise));
    data[i + 1] = Math.max(0, Math.min(255, data[i + 1] + noise));
    data[i + 2] = Math.max(0, Math.min(255, data[i + 2] + noise));
  }

  ctx.putImageData(imageData, 0, 0);
}

function generateGlitch(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  rng: SeededRandom,
  colors: string[],
  density: number
) {
  // Base gradient
  const gradient = ctx.createLinearGradient(0, 0, width, height);
  gradient.addColorStop(0, colors[0]);
  gradient.addColorStop(1, colors[1]);
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, width, height);

  // Glitch blocks
  const blockCount = 10 + Math.floor(density / 3);

  for (let i = 0; i < blockCount; i++) {
    const y = rng.float(0, height);
    const blockHeight = rng.float(5, 50);
    const offset = rng.float(-100, 100);
    const color = rng.pick(colors.slice(1));

    // Horizontal displacement
    ctx.fillStyle = hexToRgba(color, 0.8);
    ctx.fillRect(
      offset < 0 ? 0 : offset,
      y,
      width - Math.abs(offset),
      blockHeight
    );
  }

  // RGB split effect
  const imageData = ctx.getImageData(0, 0, width, height);
  const data = imageData.data;
  const tempData = new Uint8ClampedArray(data);

  const splitAmount = 5 + density / 10;

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const idx = (y * width + x) * 4;

      // Shift red channel
      const redX = Math.min(
        width - 1,
        Math.max(0, x + Math.floor(splitAmount))
      );
      const redIdx = (y * width + redX) * 4;
      data[idx] = tempData[redIdx];

      // Shift blue channel
      const blueX = Math.min(
        width - 1,
        Math.max(0, x - Math.floor(splitAmount))
      );
      const blueIdx = (y * width + blueX) * 4;
      data[idx + 2] = tempData[blueIdx + 2];
    }
  }

  ctx.putImageData(imageData, 0, 0);

  // Scanlines
  ctx.fillStyle = "rgba(0,0,0,0.1)";
  for (let y = 0; y < height; y += 4) {
    ctx.fillRect(0, y, width, 2);
  }
}

function generateMatrix(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  rng: SeededRandom,
  colors: string[],
  density: number
) {
  ctx.fillStyle = colors[0];
  ctx.fillRect(0, 0, width, height);

  const fontSize = 14;
  const columns = Math.ceil(width / fontSize);
  const chars =
    "アイウエオカキクケコサシスセソタチツテトナニヌネノハヒフヘホマミムメモヤユヨラリルレロワヲン0123456789";

  ctx.font = `${fontSize}px monospace`;

  for (let col = 0; col < columns; col++) {
    const x = col * fontSize;
    const streamLength = rng.int(10, height / fontSize);
    const startY = rng.float(-streamLength * fontSize, height);

    for (let i = 0; i < streamLength; i++) {
      const y = startY + i * fontSize;

      if (y < 0 || y > height) continue;

      const char = chars[rng.int(0, chars.length - 1)];
      const brightness = 1 - i / streamLength;

      if (i === streamLength - 1) {
        ctx.fillStyle = colors[colors.length - 1]; // Brightest at head
      } else {
        ctx.fillStyle = hexToRgba(colors[3] || colors[1], brightness);
      }

      ctx.fillText(char, x, y);
    }
  }
}

function generateTechGrid(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  rng: SeededRandom,
  colors: string[],
  density: number,
  glow: number
) {
  ctx.fillStyle = colors[0];
  ctx.fillRect(0, 0, width, height);

  const gridSize = 60 + Math.floor((100 - density) / 2);

  if (glow > 0) {
    ctx.shadowColor = colors[1];
    ctx.shadowBlur = glow / 5;
  }

  ctx.strokeStyle = hexToRgba(colors[1], 0.3);
  ctx.lineWidth = 1;

  // Vertical lines
  for (let x = 0; x <= width; x += gridSize) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, height);
    ctx.stroke();
  }

  // Horizontal lines
  for (let y = 0; y <= height; y += gridSize) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(width, y);
    ctx.stroke();
  }

  // Accent points
  ctx.fillStyle = colors[1];

  for (let x = 0; x <= width; x += gridSize) {
    for (let y = 0; y <= height; y += gridSize) {
      if (rng.bool(0.3)) {
        ctx.beginPath();
        ctx.arc(x, y, 4, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  // Random highlighted cells
  for (let i = 0; i < density / 5; i++) {
    const cellX = Math.floor(rng.float(0, width / gridSize)) * gridSize;
    const cellY = Math.floor(rng.float(0, height / gridSize)) * gridSize;
    const color = rng.pick(colors.slice(1));

    ctx.fillStyle = hexToRgba(color, 0.2);
    ctx.fillRect(cellX, cellY, gridSize, gridSize);

    ctx.strokeStyle = color;
    ctx.lineWidth = 2;
    ctx.strokeRect(cellX, cellY, gridSize, gridSize);
  }

  ctx.shadowBlur = 0;
}

function generateParticleNetwork(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  rng: SeededRandom,
  colors: string[],
  density: number,
  glow: number
) {
  ctx.fillStyle = colors[0];
  ctx.fillRect(0, 0, width, height);

  const particleCount = 100 + density * 3;
  const particles: { x: number; y: number; vx: number; vy: number }[] = [];

  for (let i = 0; i < particleCount; i++) {
    particles.push({
      x: rng.float(0, width),
      y: rng.float(0, height),
      vx: rng.float(-1, 1),
      vy: rng.float(-1, 1),
    });
  }

  // Draw connections
  const connectionDist = 150;
  ctx.lineWidth = 0.5;

  for (let i = 0; i < particles.length; i++) {
    for (let j = i + 1; j < particles.length; j++) {
      const dist = Math.sqrt(
        (particles[i].x - particles[j].x) ** 2 +
          (particles[i].y - particles[j].y) ** 2
      );

      if (dist < connectionDist) {
        const alpha = (1 - dist / connectionDist) * 0.5;
        ctx.strokeStyle = hexToRgba(colors[1], alpha);

        ctx.beginPath();
        ctx.moveTo(particles[i].x, particles[i].y);
        ctx.lineTo(particles[j].x, particles[j].y);
        ctx.stroke();
      }
    }
  }

  // Draw particles
  if (glow > 0) {
    ctx.shadowColor = colors[1];
    ctx.shadowBlur = glow / 5;
  }

  ctx.fillStyle = colors[1];

  for (const particle of particles) {
    ctx.beginPath();
    ctx.arc(particle.x, particle.y, 2, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.shadowBlur = 0;
}

function generateDigitalWave(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  rng: SeededRandom,
  colors: string[],
  density: number,
  glow: number
) {
  ctx.fillStyle = colors[0];
  ctx.fillRect(0, 0, width, height);

  const waveCount = 5 + Math.floor(density / 15);

  if (glow > 0) {
    ctx.shadowColor = colors[1];
    ctx.shadowBlur = glow / 3;
  }

  for (let w = 0; w < waveCount; w++) {
    const baseY = height / 2 + (w - waveCount / 2) * 80;
    const amplitude = 50 + rng.float(0, 100);
    const frequency = 0.005 + rng.float(0, 0.01);
    const phase = rng.float(0, Math.PI * 2);
    const color = colors[(w % (colors.length - 1)) + 1];

    // Fill under wave
    ctx.beginPath();
    ctx.moveTo(0, height);

    for (let x = 0; x <= width; x += 5) {
      const y = baseY + Math.sin(x * frequency + phase) * amplitude;
      ctx.lineTo(x, y);
    }

    ctx.lineTo(width, height);
    ctx.closePath();

    const gradient = ctx.createLinearGradient(0, baseY - amplitude, 0, height);
    gradient.addColorStop(0, hexToRgba(color, 0.5));
    gradient.addColorStop(1, "transparent");
    ctx.fillStyle = gradient;
    ctx.fill();

    // Draw wave line
    ctx.beginPath();
    for (let x = 0; x <= width; x += 5) {
      const y = baseY + Math.sin(x * frequency + phase) * amplitude;
      if (x === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }

    ctx.strokeStyle = color;
    ctx.lineWidth = 2;
    ctx.stroke();
  }

  ctx.shadowBlur = 0;
}

function generateBinaryPattern(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  rng: SeededRandom,
  colors: string[],
  density: number
) {
  ctx.fillStyle = colors[0];
  ctx.fillRect(0, 0, width, height);

  const fontSize = 12;
  const cols = Math.ceil(width / (fontSize * 0.7));
  const rows = Math.ceil(height / fontSize);

  ctx.font = `${fontSize}px monospace`;

  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      const x = col * fontSize * 0.7;
      const y = row * fontSize + fontSize;

      const char = rng.bool() ? "1" : "0";
      const brightness = rng.float(0.1, 1);

      // Some characters are highlighted
      if (rng.bool(density / 500)) {
        ctx.fillStyle = rng.pick(colors.slice(1));
      } else {
        ctx.fillStyle = hexToRgba(colors[3] || colors[1], brightness);
      }

      ctx.fillText(char, x, y);
    }
  }
}
