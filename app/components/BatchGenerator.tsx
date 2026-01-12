"use client";

import { useState, useCallback, useRef } from "react";
import { Button } from "./ui";
import { downloadCanvas } from "../lib/engine";
import JSZip from "jszip";

interface BatchGeneratorProps {
  generate: (canvas: HTMLCanvasElement) => void;
  generatorName: string;
}

interface BatchItem {
  id: string;
  canvas: HTMLCanvasElement;
  previewUrl: string;
  status: "pending" | "generating" | "complete";
}

export function BatchGenerator({
  generate,
  generatorName,
}: BatchGeneratorProps) {
  const [batchSize, setBatchSize] = useState(5);
  const [items, setItems] = useState<BatchItem[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [progress, setProgress] = useState(0);

  const generateBatch = useCallback(async () => {
    setIsGenerating(true);
    setProgress(0);
    setItems([]);

    const newItems: BatchItem[] = [];

    for (let i = 0; i < batchSize; i++) {
      // Create canvas
      const canvas = document.createElement("canvas");
      canvas.width = 3840;
      canvas.height = 2160;

      // Generate
      generate(canvas);

      // Create preview
      const previewCanvas = document.createElement("canvas");
      const scale = 200 / canvas.width;
      previewCanvas.width = 200;
      previewCanvas.height = canvas.height * scale;
      const previewCtx = previewCanvas.getContext("2d")!;
      previewCtx.drawImage(
        canvas,
        0,
        0,
        previewCanvas.width,
        previewCanvas.height
      );

      newItems.push({
        id: `${Date.now()}_${i}`,
        canvas,
        previewUrl: previewCanvas.toDataURL("image/jpeg", 0.8),
        status: "complete",
      });

      setProgress(((i + 1) / batchSize) * 100);
      setItems([...newItems]);

      // Small delay to prevent UI freeze
      await new Promise((resolve) => setTimeout(resolve, 100));
    }

    setIsGenerating(false);
  }, [batchSize, generate]);

  const downloadAll = useCallback(
    async (format: "png" | "jpeg" = "png") => {
      if (items.length === 0) return;

      // Check if JSZip is available
      if (typeof JSZip === "undefined") {
        // Download individually
        items.forEach((item, index) => {
          setTimeout(() => {
            downloadCanvas(
              item.canvas,
              `${generatorName}_${index + 1}.${format}`,
              format,
              0.95
            );
          }, index * 200);
        });
        return;
      }

      // Create ZIP file
      const zip = new JSZip();

      for (let i = 0; i < items.length; i++) {
        const canvas = items[i].canvas;
        const data = canvas.toDataURL(
          `image/${format}`,
          format === "jpeg" ? 0.95 : undefined
        );
        const base64 = data.split(",")[1];
        zip.file(`${generatorName}_${i + 1}.${format}`, base64, {
          base64: true,
        });
      }

      const blob = await zip.generateAsync({ type: "blob" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `${generatorName}_batch_${Date.now()}.zip`;
      link.click();
      URL.revokeObjectURL(url);
    },
    [items, generatorName]
  );

  const downloadSingle = useCallback(
    (item: BatchItem, format: "png" | "jpeg" = "png") => {
      downloadCanvas(
        item.canvas,
        `${generatorName}_${item.id}.${format}`,
        format,
        0.95
      );
    },
    [generatorName]
  );

  return (
    <div className="space-y-6">
      {/* Controls */}
      <div className="flex items-center gap-4 flex-wrap">
        <div className="flex items-center gap-2">
          <label className="text-sm text-zinc-400">Batch Size:</label>
          <select
            value={batchSize}
            onChange={(e) => setBatchSize(Number(e.target.value))}
            disabled={isGenerating}
            className="px-3 py-2 bg-zinc-800 border border-zinc-700 rounded-lg text-zinc-100"
          >
            {[5, 10, 20, 50, 100].map((n) => (
              <option key={n} value={n}>
                {n} images
              </option>
            ))}
          </select>
        </div>

        <Button
          onClick={generateBatch}
          disabled={isGenerating}
          isLoading={isGenerating}
        >
          {isGenerating
            ? `Generating... ${Math.round(progress)}%`
            : "Generate Batch"}
        </Button>

        {items.length > 0 && !isGenerating && (
          <>
            <Button variant="secondary" onClick={() => downloadAll("png")}>
              Download All (PNG)
            </Button>
            <Button variant="secondary" onClick={() => downloadAll("jpeg")}>
              Download All (JPEG)
            </Button>
          </>
        )}
      </div>

      {/* Progress Bar */}
      {isGenerating && (
        <div className="relative h-2 bg-zinc-800 rounded-full overflow-hidden">
          <div
            className="absolute left-0 top-0 bottom-0 bg-gradient-to-r from-violet-600 to-indigo-600 transition-all duration-300"
            style={{ width: `${progress}%` }}
          />
        </div>
      )}

      {/* Preview Grid */}
      {items.length > 0 && (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
          {items.map((item, index) => (
            <div
              key={item.id}
              className="group relative aspect-video bg-zinc-900 rounded-xl overflow-hidden border border-zinc-800 hover:border-zinc-700 transition-all"
            >
              <img
                src={item.previewUrl}
                alt={`Generated ${index + 1}`}
                className="w-full h-full object-cover"
              />

              {/* Hover overlay */}
              <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                <button
                  onClick={() => downloadSingle(item, "png")}
                  className="p-2 bg-white/20 rounded-lg hover:bg-white/30 transition-colors"
                  title="Download PNG"
                >
                  <svg
                    className="w-4 h-4 text-white"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"
                    />
                  </svg>
                </button>
              </div>

              {/* Index badge */}
              <div className="absolute bottom-2 left-2 px-2 py-1 bg-black/60 rounded text-xs text-zinc-300">
                #{index + 1}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
