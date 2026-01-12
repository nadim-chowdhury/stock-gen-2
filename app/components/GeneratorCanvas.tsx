"use client";

import { useRef, useEffect, useState, useCallback } from "react";
import { createPreview, downloadCanvas } from "../lib/engine";

interface GeneratorCanvasProps {
  generate: (canvas: HTMLCanvasElement) => void;
  onGenerate?: () => void;
  className?: string;
}

export function GeneratorCanvas({
  generate,
  onGenerate,
  className = "",
}: GeneratorCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fullCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  const handleGenerate = useCallback(async () => {
    setIsGenerating(true);

    // Use setTimeout to allow UI to update
    await new Promise((resolve) => setTimeout(resolve, 50));

    try {
      // Create 4K canvas
      const fullCanvas = document.createElement("canvas");
      fullCanvas.width = 3840;
      fullCanvas.height = 2160;
      fullCanvasRef.current = fullCanvas;

      // Generate the image
      generate(fullCanvas);

      // Create preview for display
      const preview = createPreview(fullCanvas, 960, 540);
      setPreviewUrl(preview.toDataURL("image/jpeg", 0.9));

      onGenerate?.();
    } catch (error) {
      console.error("Generation failed:", error);
    } finally {
      setIsGenerating(false);
    }
  }, [generate, onGenerate]);

  // Initial generation
  useEffect(() => {
    handleGenerate();
  }, []);

  const handleDownload = useCallback((format: "png" | "jpeg" = "png") => {
    if (fullCanvasRef.current) {
      const timestamp = Date.now();
      downloadCanvas(
        fullCanvasRef.current,
        `stock_image_${timestamp}.${format}`,
        format,
        0.95
      );
    }
  }, []);

  return (
    <div className={`relative ${className}`}>
      {/* Preview Display */}
      <div className="relative aspect-video w-full overflow-hidden rounded-2xl bg-zinc-900 border border-zinc-800">
        {previewUrl ? (
          <img
            src={previewUrl}
            alt="Generated preview"
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="text-zinc-500">
              Click Generate to create an image
            </div>
          </div>
        )}

        {/* Loading Overlay */}
        {isGenerating && (
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center">
            <div className="flex flex-col items-center gap-4">
              <div className="relative w-16 h-16">
                <div className="absolute inset-0 rounded-full border-4 border-violet-500/30" />
                <div className="absolute inset-0 rounded-full border-4 border-transparent border-t-violet-500 animate-spin" />
              </div>
              <span className="text-sm text-zinc-300">
                Generating 4K image...
              </span>
            </div>
          </div>
        )}

        {/* Resolution Badge */}
        <div className="absolute top-4 left-4 px-2 py-1 bg-black/60 backdrop-blur-sm rounded-lg text-xs text-zinc-300">
          3840 × 2160 (4K)
        </div>
      </div>

      {/* Controls */}
      <div className="flex items-center gap-3 mt-4">
        <button
          onClick={handleGenerate}
          disabled={isGenerating}
          className="flex-1 flex items-center justify-center gap-2 px-6 py-3 bg-gradient-to-r from-violet-600 to-indigo-600 text-white font-medium rounded-xl hover:from-violet-500 hover:to-indigo-500 transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-violet-500/25"
        >
          {isGenerating ? (
            <>
              <svg
                className="animate-spin h-5 w-5"
                fill="none"
                viewBox="0 0 24 24"
              >
                <circle
                  className="opacity-25"
                  cx="12"
                  cy="12"
                  r="10"
                  stroke="currentColor"
                  strokeWidth="4"
                />
                <path
                  className="opacity-75"
                  fill="currentColor"
                  d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
                />
              </svg>
              Generating...
            </>
          ) : (
            <>
              <svg
                className="w-5 h-5"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
                />
              </svg>
              Generate New
            </>
          )}
        </button>

        <button
          onClick={() => handleDownload("png")}
          disabled={!previewUrl || isGenerating}
          className="px-4 py-3 bg-zinc-800 text-zinc-100 font-medium rounded-xl border border-zinc-700 hover:bg-zinc-700 hover:border-zinc-600 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <svg
            className="w-5 h-5"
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

        <button
          onClick={() => handleDownload("jpeg")}
          disabled={!previewUrl || isGenerating}
          className="px-4 py-3 bg-zinc-800 text-zinc-100 font-medium rounded-xl border border-zinc-700 hover:bg-zinc-700 hover:border-zinc-600 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
          title="Download as JPEG"
        >
          JPG
        </button>
      </div>
    </div>
  );
}
