"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const generators = [
  { href: "/generators/abstract", label: "Abstract", icon: "🎨" },
  { href: "/generators/textures", label: "Textures", icon: "🪨" },
  { href: "/generators/geometric", label: "Geometric", icon: "⬡" },
  { href: "/generators/nature", label: "Nature", icon: "🌌" },
  { href: "/generators/tech", label: "Tech", icon: "💠" },
  { href: "/generators/luxury", label: "Luxury", icon: "✨" },
  { href: "/generators/illustrations", label: "Illustrations", icon: "🖼️" },
  { href: "/generators/vectors", label: "Vectors", icon: "📐" },
  { href: "/generators/backgrounds", label: "Backgrounds", icon: "🌈" },
  { href: "/generators/gradients", label: "Gradients", icon: "🎭" },
  { href: "/generators/patterns", label: "Patterns", icon: "🔷" },
  { href: "/generators/minimal", label: "Minimal", icon: "◻️" },
  { href: "/generators/surfaces", label: "Surfaces", icon: "🔩" },
];

export default function GeneratorsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();

  return (
    <div className="min-h-screen bg-zinc-950">
      {/* Header */}
      <header className="sticky top-0 z-50 backdrop-blur-xl bg-zinc-950/80 border-b border-zinc-800">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-6">
              <Link
                href="/"
                className="flex items-center gap-2 text-white font-bold text-lg"
              >
                <span className="text-2xl">◆</span>
                <span>StockGen</span>
              </Link>
            </div>
            <div className="flex items-center gap-3">
              <span className="hidden sm:inline text-xs text-zinc-500 px-3 py-1 bg-zinc-800/50 rounded-full">
                4K • 13 Categories • 145+ Styles
              </span>
            </div>
          </div>
        </div>
      </header>

      {/* Navigation */}
      <nav className="sticky top-[73px] z-40 bg-zinc-950/95 backdrop-blur-xl border-b border-zinc-800 overflow-x-auto">
        <div className="flex items-center gap-1 px-4 py-3 max-w-7xl mx-auto">
          {generators.map((gen) => {
            const isActive = pathname === gen.href;
            return (
              <Link
                key={gen.href}
                href={gen.href}
                className={`
                  flex-shrink-0 px-3 py-2 rounded-lg text-sm font-medium transition-all
                  ${
                    isActive
                      ? "bg-violet-600/20 text-violet-400"
                      : "text-zinc-400 hover:text-white hover:bg-zinc-800"
                  }
                `}
              >
                <span className="mr-1.5">{gen.icon}</span>
                {gen.label}
              </Link>
            );
          })}
        </div>
      </nav>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-6 py-8">{children}</main>

      {/* Footer */}
      <footer className="border-t border-zinc-800 mt-12">
        <div className="max-w-7xl mx-auto px-6 py-6">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 text-sm text-zinc-500">
            <div>© 2024 StockGen. Generate unlimited 4K stock images.</div>
            <div className="flex items-center gap-4">
              <span>Optimized for Shutterstock & Adobe Stock</span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
