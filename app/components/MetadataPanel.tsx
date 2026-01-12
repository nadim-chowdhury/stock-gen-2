"use client";

import { useState } from "react";
import { StockMetadata, copyKeywordsToClipboard } from "../lib/metadata";

interface MetadataPanelProps {
  metadata: StockMetadata | null;
}

export function MetadataPanel({ metadata }: MetadataPanelProps) {
  const [copied, setCopied] = useState<string | null>(null);

  if (!metadata) return null;

  const handleCopy = async (text: string, field: string) => {
    await navigator.clipboard.writeText(text);
    setCopied(field);
    setTimeout(() => setCopied(null), 2000);
  };

  const handleCopyKeywords = async () => {
    await copyKeywordsToClipboard(metadata.keywords);
    setCopied("keywords");
    setTimeout(() => setCopied(null), 2000);
  };

  return (
    <div className="space-y-4 p-4 bg-zinc-900/50 rounded-xl border border-zinc-800">
      <h3 className="text-sm font-semibold text-zinc-300 flex items-center gap-2">
        <svg
          className="w-4 h-4"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z"
          />
        </svg>
        Stock Metadata
      </h3>

      {/* Title */}
      <div className="space-y-1">
        <div className="flex items-center justify-between">
          <span className="text-xs text-zinc-500 uppercase tracking-wider">
            Title
          </span>
          <button
            onClick={() => handleCopy(metadata.title, "title")}
            className="text-xs text-violet-400 hover:text-violet-300"
          >
            {copied === "title" ? "✓ Copied" : "Copy"}
          </button>
        </div>
        <p className="text-sm text-zinc-300">{metadata.title}</p>
      </div>

      {/* Description */}
      <div className="space-y-1">
        <div className="flex items-center justify-between">
          <span className="text-xs text-zinc-500 uppercase tracking-wider">
            Description
          </span>
          <button
            onClick={() => handleCopy(metadata.description, "description")}
            className="text-xs text-violet-400 hover:text-violet-300"
          >
            {copied === "description" ? "✓ Copied" : "Copy"}
          </button>
        </div>
        <p className="text-sm text-zinc-400 leading-relaxed">
          {metadata.description}
        </p>
      </div>

      {/* Keywords */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <span className="text-xs text-zinc-500 uppercase tracking-wider">
            Keywords ({metadata.keywords.length})
          </span>
          <button
            onClick={handleCopyKeywords}
            className="text-xs text-violet-400 hover:text-violet-300"
          >
            {copied === "keywords" ? "✓ Copied" : "Copy All"}
          </button>
        </div>
        <div className="flex flex-wrap gap-1.5 max-h-32 overflow-y-auto">
          {metadata.keywords.slice(0, 30).map((keyword, i) => (
            <span
              key={i}
              className="px-2 py-1 bg-zinc-800 text-zinc-400 text-xs rounded-md hover:bg-zinc-700 hover:text-zinc-300 cursor-pointer transition-colors"
              onClick={() => handleCopy(keyword, `kw-${i}`)}
            >
              {keyword}
            </span>
          ))}
          {metadata.keywords.length > 30 && (
            <span className="px-2 py-1 text-zinc-500 text-xs">
              +{metadata.keywords.length - 30} more
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
