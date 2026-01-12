/**
 * Core Rendering Engine for 4K Stock Image Generation
 * Provides canvas utilities, effects, and rendering primitives
 */

import { SeededRandom, createUniqueSeed } from "./random";
import {
  initNoise,
  perlin2D,
  fbm,
  domainWarp,
  worley,
  turbulence,
  ridgeNoise,
  simplex2D,
} from "./noise";
import {
  hexToRgb,
  hexToRgba,
  mixColors,
  ColorPalette,
  GradientStop,
} from "./colors";

// 4K Resolution Constants
export const WIDTH_4K = 3840;
export const HEIGHT_4K = 2160;

export interface RenderContext {
  canvas: HTMLCanvasElement;
  ctx: CanvasRenderingContext2D;
  width: number;
  height: number;
  rng: SeededRandom;
  palette: ColorPalette;
  seed: number;
}

/**
 * Create a 4K canvas with proper settings
 */
export function create4KCanvas(): {
  canvas: HTMLCanvasElement;
  ctx: CanvasRenderingContext2D;
} {
  const canvas = document.createElement("canvas");
  canvas.width = WIDTH_4K;
  canvas.height = HEIGHT_4K;
  const ctx = canvas.getContext("2d", {
    alpha: false,
    desynchronized: true,
  })!;
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";
  return { canvas, ctx };
}

/**
 * Initialize render context with unique seed
 */
export function createRenderContext(
  palette: ColorPalette,
  existingSeed?: number
): RenderContext {
  const seed = existingSeed ?? createUniqueSeed();
  const rng = new SeededRandom(seed);
  initNoise(seed);

  const { canvas, ctx } = create4KCanvas();

  return {
    canvas,
    ctx,
    width: WIDTH_4K,
    height: HEIGHT_4K,
    rng,
    palette,
    seed,
  };
}

// === Drawing Primitives ===

/**
 * Fill canvas with solid color
 */
export function fillBackground(
  ctx: CanvasRenderingContext2D,
  color: string
): void {
  ctx.fillStyle = color;
  ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height);
}

/**
 * Draw a filled circle
 */
export function drawCircle(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  radius: number,
  color: string
): void {
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.fillStyle = color;
  ctx.fill();
}

/**
 * Draw a smooth blob shape
 */
export function drawBlob(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  radius: number,
  points: number,
  irregularity: number,
  rng: SeededRandom,
  color: string
): void {
  ctx.beginPath();

  const angleStep = (Math.PI * 2) / points;
  const controlDistance = radius * 0.5;

  const pts: { x: number; y: number; r: number }[] = [];
  for (let i = 0; i < points; i++) {
    const angle = angleStep * i + rng.gaussian(0, 0.2);
    const r = radius * (1 + rng.gaussian(0, irregularity));
    pts.push({
      x: cx + r * Math.cos(angle),
      y: cy + r * Math.sin(angle),
      r,
    });
  }

  ctx.moveTo(pts[0].x, pts[0].y);

  for (let i = 0; i < points; i++) {
    const curr = pts[i];
    const next = pts[(i + 1) % points];

    const midX = (curr.x + next.x) / 2;
    const midY = (curr.y + next.y) / 2;

    ctx.quadraticCurveTo(curr.x, curr.y, midX, midY);
  }

  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
}

/**
 * Draw smooth flowing curves
 */
export function drawFlowLine(
  ctx: CanvasRenderingContext2D,
  points: { x: number; y: number }[],
  color: string,
  lineWidth: number
): void {
  if (points.length < 2) return;

  ctx.beginPath();
  ctx.moveTo(points[0].x, points[0].y);

  for (let i = 1; i < points.length - 1; i++) {
    const xc = (points[i].x + points[i + 1].x) / 2;
    const yc = (points[i].y + points[i + 1].y) / 2;
    ctx.quadraticCurveTo(points[i].x, points[i].y, xc, yc);
  }

  ctx.lineTo(points[points.length - 1].x, points[points.length - 1].y);
  ctx.strokeStyle = color;
  ctx.lineWidth = lineWidth;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.stroke();
}

// === Effects ===

/**
 * Apply grain/noise texture overlay
 */
export function applyGrain(
  ctx: CanvasRenderingContext2D,
  intensity: number = 0.05
): void {
  const { width, height } = ctx.canvas;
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

/**
 * Apply vignette effect
 */
export function applyVignette(
  ctx: CanvasRenderingContext2D,
  strength: number = 0.3
): void {
  const { width, height } = ctx.canvas;
  const gradient = ctx.createRadialGradient(
    width / 2,
    height / 2,
    0,
    width / 2,
    height / 2,
    Math.max(width, height) * 0.7
  );
  gradient.addColorStop(0, "rgba(0,0,0,0)");
  gradient.addColorStop(1, `rgba(0,0,0,${strength})`);

  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, width, height);
}

/**
 * Apply blur effect (expensive, use sparingly)
 */
export function applyBlur(ctx: CanvasRenderingContext2D, radius: number): void {
  ctx.filter = `blur(${radius}px)`;
  ctx.drawImage(ctx.canvas, 0, 0);
  ctx.filter = "none";
}

/**
 * Apply glow effect to current content
 */
export function applyGlow(
  ctx: CanvasRenderingContext2D,
  color: string,
  blur: number = 20
): void {
  ctx.shadowColor = color;
  ctx.shadowBlur = blur;
  ctx.shadowOffsetX = 0;
  ctx.shadowOffsetY = 0;
}

/**
 * Reset glow/shadow effects
 */
export function resetGlow(ctx: CanvasRenderingContext2D): void {
  ctx.shadowColor = "transparent";
  ctx.shadowBlur = 0;
}

// === Noise-Based Rendering ===

/**
 * Render noise to canvas as color values
 */
export function renderNoiseLayer(
  ctx: CanvasRenderingContext2D,
  scale: number,
  colorFunc: (noiseValue: number) => string,
  noiseType:
    | "perlin"
    | "simplex"
    | "fbm"
    | "turbulence"
    | "worley"
    | "ridge" = "fbm",
  warp: boolean = false,
  warpStrength: number = 4
): void {
  const { width, height } = ctx.canvas;
  const imageData = ctx.createImageData(width, height);
  const data = imageData.data;

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      let nx = (x / width) * scale;
      let ny = (y / height) * scale;

      if (warp) {
        [nx, ny] = domainWarp(nx, ny, warpStrength);
      }

      let noiseValue: number;
      switch (noiseType) {
        case "perlin":
          noiseValue = (perlin2D(nx, ny) + 1) / 2;
          break;
        case "simplex":
          noiseValue = (simplex2D(nx, ny) + 1) / 2;
          break;
        case "fbm":
          noiseValue = (fbm(nx, ny) + 1) / 2;
          break;
        case "turbulence":
          noiseValue = turbulence(nx, ny);
          break;
        case "worley":
          noiseValue = Math.min(1, worley(nx, ny));
          break;
        case "ridge":
          noiseValue = ridgeNoise(nx, ny) / 2;
          break;
        default:
          noiseValue = (fbm(nx, ny) + 1) / 2;
      }

      const color = colorFunc(noiseValue);
      const rgb = hexToRgb(color);

      const idx = (y * width + x) * 4;
      data[idx] = rgb.r;
      data[idx + 1] = rgb.g;
      data[idx + 2] = rgb.b;
      data[idx + 3] = 255;
    }
  }

  ctx.putImageData(imageData, 0, 0);
}

/**
 * Render flow field visualization
 */
export function renderFlowField(
  ctx: CanvasRenderingContext2D,
  rng: SeededRandom,
  particleCount: number,
  stepCount: number,
  colors: string[],
  scale: number = 4,
  lineWidth: number = 2
): void {
  const { width, height } = ctx.canvas;

  for (let i = 0; i < particleCount; i++) {
    let x = rng.float(0, width);
    let y = rng.float(0, height);
    const color = rng.pick(colors);
    const points: { x: number; y: number }[] = [{ x, y }];

    for (let step = 0; step < stepCount; step++) {
      const nx = (x / width) * scale;
      const ny = (y / height) * scale;
      const angle = fbm(nx, ny) * Math.PI * 4;

      x += Math.cos(angle) * 3;
      y += Math.sin(angle) * 3;

      if (x < 0 || x > width || y < 0 || y > height) break;

      points.push({ x, y });
    }

    if (points.length > 2) {
      ctx.globalAlpha = rng.float(0.3, 0.8);
      drawFlowLine(ctx, points, color, lineWidth);
    }
  }

  ctx.globalAlpha = 1;
}

// === Blend Modes ===

export function setBlendMode(
  ctx: CanvasRenderingContext2D,
  mode: GlobalCompositeOperation
): void {
  ctx.globalCompositeOperation = mode;
}

export function resetBlendMode(ctx: CanvasRenderingContext2D): void {
  ctx.globalCompositeOperation = "source-over";
}

// === Export Functions ===

/**
 * Export canvas as PNG data URL
 */
export function exportAsPNG(canvas: HTMLCanvasElement): string {
  return canvas.toDataURL("image/png");
}

/**
 * Export canvas as JPEG data URL
 */
export function exportAsJPEG(
  canvas: HTMLCanvasElement,
  quality: number = 0.95
): string {
  return canvas.toDataURL("image/jpeg", quality);
}

/**
 * Download canvas as file
 */
export function downloadCanvas(
  canvas: HTMLCanvasElement,
  filename: string,
  format: "png" | "jpeg" = "png",
  quality: number = 0.95
): void {
  const link = document.createElement("a");
  link.download = filename;
  link.href =
    format === "png" ? exportAsPNG(canvas) : exportAsJPEG(canvas, quality);
  link.click();
}

// === Utility Functions ===

/**
 * Get a position on the canvas based on normalized coordinates
 */
export function positionOnCanvas(
  normalizedX: number,
  normalizedY: number,
  width: number = WIDTH_4K,
  height: number = HEIGHT_4K
): { x: number; y: number } {
  return {
    x: normalizedX * width,
    y: normalizedY * height,
  };
}

/**
 * Create multiple render layers and composite them
 */
export function composeLayers(
  baseCanvas: HTMLCanvasElement,
  layers: {
    canvas: HTMLCanvasElement;
    blendMode?: GlobalCompositeOperation;
    opacity?: number;
  }[]
): void {
  const ctx = baseCanvas.getContext("2d")!;

  for (const layer of layers) {
    if (layer.blendMode) ctx.globalCompositeOperation = layer.blendMode;
    if (layer.opacity !== undefined) ctx.globalAlpha = layer.opacity;

    ctx.drawImage(layer.canvas, 0, 0);

    ctx.globalCompositeOperation = "source-over";
    ctx.globalAlpha = 1;
  }
}

/**
 * Scale down canvas for preview
 */
export function createPreview(
  canvas: HTMLCanvasElement,
  maxWidth: number = 800,
  maxHeight: number = 450
): HTMLCanvasElement {
  const preview = document.createElement("canvas");
  const scale = Math.min(maxWidth / canvas.width, maxHeight / canvas.height);
  preview.width = canvas.width * scale;
  preview.height = canvas.height * scale;

  const ctx = preview.getContext("2d")!;
  ctx.drawImage(canvas, 0, 0, preview.width, preview.height);

  return preview;
}
