/**
 * Organic Imperfection Library
 * Adds human-like qualities to generated images to avoid AI detection
 * and create more natural, hand-crafted aesthetic
 */

import { SeededRandom } from "./random";
import { perlin2D, fbm } from "./noise";

/**
 * Add subtle film grain that mimics real photography
 */
export function addFilmGrain(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  intensity: number = 0.03,
  rng: SeededRandom
): void {
  const imageData = ctx.getImageData(0, 0, width, height);
  const data = imageData.data;

  // Variable grain intensity across the image
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const idx = (y * width + x) * 4;

      // Get luminance for adaptive grain (darker areas get more grain)
      const luminance =
        (data[idx] * 0.299 + data[idx + 1] * 0.587 + data[idx + 2] * 0.114) /
        255;
      const adaptiveIntensity = intensity * (1.5 - luminance * 0.8);

      // Add varying grain
      const grain = (rng.next() - 0.5) * adaptiveIntensity * 255;

      data[idx] = Math.max(0, Math.min(255, data[idx] + grain));
      data[idx + 1] = Math.max(0, Math.min(255, data[idx + 1] + grain));
      data[idx + 2] = Math.max(0, Math.min(255, data[idx + 2] + grain));
    }
  }

  ctx.putImageData(imageData, 0, 0);
}

/**
 * Add subtle brush stroke imperfections
 */
export function addBrushImperfection(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  intensity: number = 0.3,
  rng: SeededRandom
): void {
  const strokeCount = Math.floor(5 + intensity * 20);

  ctx.save();
  ctx.globalCompositeOperation = "overlay";
  ctx.globalAlpha = 0.02 + intensity * 0.03;

  for (let i = 0; i < strokeCount; i++) {
    const startX = rng.float(-width * 0.2, width * 1.2);
    const startY = rng.float(-height * 0.2, height * 1.2);
    const angle = rng.float(0, Math.PI);
    const length = rng.float(200, 1000);
    const strokeWidth = rng.float(50, 200);

    ctx.beginPath();
    ctx.moveTo(startX, startY);

    // Create wavy brush stroke
    const segments = 20;
    for (let j = 1; j <= segments; j++) {
      const t = j / segments;
      const x = startX + Math.cos(angle) * length * t;
      const y = startY + Math.sin(angle) * length * t;
      const wobble = rng.gaussian(0, 20);

      ctx.lineTo(
        x + Math.cos(angle + Math.PI / 2) * wobble,
        y + Math.sin(angle + Math.PI / 2) * wobble
      );
    }

    ctx.lineWidth = strokeWidth;
    ctx.lineCap = "round";
    ctx.strokeStyle = rng.bool() ? "rgba(255,255,255,0.5)" : "rgba(0,0,0,0.3)";
    ctx.stroke();
  }

  ctx.restore();
}

/**
 * Add subtle asymmetry to break perfect computer-generated patterns
 */
export function addAsymmetry(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  strength: number = 0.02,
  rng: SeededRandom
): void {
  const tempCanvas = document.createElement("canvas");
  tempCanvas.width = width;
  tempCanvas.height = height;
  const tempCtx = tempCanvas.getContext("2d")!;

  tempCtx.drawImage(ctx.canvas, 0, 0);

  // Apply subtle distortion
  const imageData = ctx.getImageData(0, 0, width, height);
  const srcData = tempCtx.getImageData(0, 0, width, height);
  const data = imageData.data;
  const src = srcData.data;

  const scale = 3 + rng.float(0, 2);

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const nx = (x / width) * scale;
      const ny = (y / height) * scale;

      const offsetX = perlin2D(nx, ny) * strength * width;
      const offsetY = perlin2D(nx + 100, ny + 100) * strength * height;

      const srcX = Math.floor(x + offsetX);
      const srcY = Math.floor(y + offsetY);

      if (srcX >= 0 && srcX < width && srcY >= 0 && srcY < height) {
        const dstIdx = (y * width + x) * 4;
        const srcIdx = (srcY * width + srcX) * 4;

        data[dstIdx] = src[srcIdx];
        data[dstIdx + 1] = src[srcIdx + 1];
        data[dstIdx + 2] = src[srcIdx + 2];
        data[dstIdx + 3] = src[srcIdx + 3];
      }
    }
  }

  ctx.putImageData(imageData, 0, 0);
}

/**
 * Add hand-drawn wobble effect for line work
 */
export function addHandDrawnWobble(
  points: { x: number; y: number }[],
  wobbleAmount: number,
  rng: SeededRandom
): { x: number; y: number }[] {
  return points.map((point, i) => ({
    x:
      point.x +
      rng.gaussian(0, wobbleAmount) +
      Math.sin(i * 0.3) * wobbleAmount * 0.5,
    y:
      point.y +
      rng.gaussian(0, wobbleAmount) +
      Math.cos(i * 0.3) * wobbleAmount * 0.5,
  }));
}

/**
 * Add vintage color temperature shift
 */
export function addVintageColor(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  warmth: number = 0,
  saturationShift: number = 0,
  rng: SeededRandom
): void {
  const imageData = ctx.getImageData(0, 0, width, height);
  const data = imageData.data;

  // Random subtle variations
  const redShift = warmth * 15 + rng.gaussian(0, 3);
  const blueShift = -warmth * 10 + rng.gaussian(0, 2);
  const greenShift = rng.gaussian(0, 2);

  for (let i = 0; i < data.length; i += 4) {
    // RGB to HSL conversion for saturation adjustment
    let r = data[i] / 255;
    let g = data[i + 1] / 255;
    let b = data[i + 2] / 255;

    // Apply color temperature
    r = Math.max(0, Math.min(1, r + redShift / 255));
    g = Math.max(0, Math.min(1, g + greenShift / 255));
    b = Math.max(0, Math.min(1, b + blueShift / 255));

    // Apply subtle saturation shift
    const gray = r * 0.299 + g * 0.587 + b * 0.114;
    const satMult = 1 + saturationShift * 0.3;

    r = gray + (r - gray) * satMult;
    g = gray + (g - gray) * satMult;
    b = gray + (b - gray) * satMult;

    data[i] = Math.max(0, Math.min(255, r * 255));
    data[i + 1] = Math.max(0, Math.min(255, g * 255));
    data[i + 2] = Math.max(0, Math.min(255, b * 255));
  }

  ctx.putImageData(imageData, 0, 0);
}

/**
 * Add subtle edge softening to remove computer-sharp edges
 */
export function softEdges(
  ctx: CanvasRenderingContext2D,
  radius: number = 1
): void {
  ctx.filter = `blur(${radius}px)`;
  ctx.drawImage(ctx.canvas, 0, 0);
  ctx.filter = "none";
}

/**
 * Add natural vignette with irregular edges
 */
export function addOrganicVignette(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  strength: number = 0.3,
  rng: SeededRandom
): void {
  const centerX = width / 2 + rng.gaussian(0, width * 0.05);
  const centerY = height / 2 + rng.gaussian(0, height * 0.05);
  const radiusX = width * (0.7 + rng.float(-0.1, 0.1));
  const radiusY = height * (0.7 + rng.float(-0.1, 0.1));

  const gradient = ctx.createRadialGradient(
    centerX,
    centerY,
    0,
    centerX,
    centerY,
    Math.max(radiusX, radiusY)
  );

  gradient.addColorStop(0, "rgba(0,0,0,0)");
  gradient.addColorStop(0.5, "rgba(0,0,0,0)");
  gradient.addColorStop(0.8, `rgba(0,0,0,${strength * 0.3})`);
  gradient.addColorStop(1, `rgba(0,0,0,${strength})`);

  ctx.save();
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, width, height);
  ctx.restore();
}

/**
 * Add random micro-textures that mimic paper or canvas
 */
export function addMicroTexture(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  textureType: "paper" | "canvas" | "linen" | "rough",
  intensity: number = 0.1,
  rng: SeededRandom
): void {
  const imageData = ctx.getImageData(0, 0, width, height);
  const data = imageData.data;

  const scaleMap = {
    paper: 50,
    canvas: 30,
    linen: 20,
    rough: 15,
  };

  const scale = scaleMap[textureType];

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const idx = (y * width + x) * 4;

      // Generate texture noise
      const nx = x / scale;
      const ny = y / scale;
      let textureValue = 0;

      switch (textureType) {
        case "paper":
          textureValue = fbm(nx, ny, 4, 2, 0.5);
          break;
        case "canvas":
          // Weave pattern
          textureValue =
            Math.sin(nx * 0.5) * Math.sin(ny * 0.5) +
            fbm(nx * 2, ny * 2, 2, 2, 0.5) * 0.3;
          break;
        case "linen":
          // Diagonal weave
          textureValue =
            Math.sin((nx + ny) * 0.3) * 0.7 + fbm(nx, ny, 3, 2, 0.5) * 0.3;
          break;
        case "rough":
          textureValue = fbm(nx * 3, ny * 3, 5, 2, 0.6);
          break;
      }

      const adjustment = textureValue * intensity * 30;

      data[idx] = Math.max(0, Math.min(255, data[idx] + adjustment));
      data[idx + 1] = Math.max(0, Math.min(255, data[idx + 1] + adjustment));
      data[idx + 2] = Math.max(0, Math.min(255, data[idx + 2] + adjustment));
    }
  }

  ctx.putImageData(imageData, 0, 0);
}

/**
 * Apply full organic treatment stack
 */
export function applyOrganicStack(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  intensity: number = 0.5,
  rng: SeededRandom,
  options: {
    grain?: boolean;
    brush?: boolean;
    asymmetry?: boolean;
    vignette?: boolean;
    texture?: "paper" | "canvas" | "linen" | "rough" | null;
    vintage?: boolean;
  } = {}
): void {
  const {
    grain = true,
    brush = true,
    asymmetry = true,
    vignette = true,
    texture = null,
    vintage = false,
  } = options;

  if (asymmetry && intensity > 0.2) {
    addAsymmetry(ctx, width, height, intensity * 0.02, rng);
  }

  if (brush && intensity > 0.3) {
    addBrushImperfection(ctx, width, height, intensity, rng);
  }

  if (texture) {
    addMicroTexture(ctx, width, height, texture, intensity * 0.15, rng);
  }

  if (vintage) {
    addVintageColor(
      ctx,
      width,
      height,
      rng.float(-0.3, 0.3),
      rng.float(-0.1, 0.1),
      rng
    );
  }

  if (vignette) {
    addOrganicVignette(ctx, width, height, intensity * 0.4, rng);
  }

  if (grain) {
    addFilmGrain(ctx, width, height, intensity * 0.04, rng);
  }
}
