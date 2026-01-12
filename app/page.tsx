import Link from "next/link";

const generators = [
  {
    href: "/generators/ultimate",
    title: "⚡ Ultimate Generator",
    icon: "🔮",
    gradient: "from-violet-600 via-fuchsia-600 to-pink-600",
    styles: 40,
    featured: true,
  },
  {
    href: "/generators/abstract",
    title: "Abstract Art",
    icon: "🎨",
    gradient: "from-violet-600 to-purple-600",
    styles: 8,
  },
  {
    href: "/generators/textures",
    title: "Textures",
    icon: "🪨",
    gradient: "from-amber-600 to-orange-600",
    styles: 10,
  },
  {
    href: "/generators/geometric",
    title: "Geometric",
    icon: "⬡",
    gradient: "from-cyan-600 to-blue-600",
    styles: 10,
  },
  {
    href: "/generators/nature",
    title: "Nature & Cosmic",
    icon: "🌌",
    gradient: "from-emerald-600 to-teal-600",
    styles: 10,
  },
  {
    href: "/generators/tech",
    title: "Technology",
    icon: "💠",
    gradient: "from-blue-600 to-indigo-600",
    styles: 10,
  },
  {
    href: "/generators/luxury",
    title: "Luxury",
    icon: "✨",
    gradient: "from-yellow-500 to-amber-600",
    styles: 10,
  },
  {
    href: "/generators/illustrations",
    title: "Illustrations",
    icon: "🖼️",
    gradient: "from-pink-500 to-rose-600",
    styles: 12,
  },
  {
    href: "/generators/vectors",
    title: "Vectors",
    icon: "📐",
    gradient: "from-slate-500 to-gray-600",
    styles: 12,
  },
  {
    href: "/generators/backgrounds",
    title: "Backgrounds",
    icon: "🌈",
    gradient: "from-fuchsia-500 to-pink-600",
    styles: 12,
  },
  {
    href: "/generators/gradients",
    title: "Gradients",
    icon: "🎭",
    gradient: "from-purple-500 to-violet-600",
    styles: 12,
  },
  {
    href: "/generators/patterns",
    title: "Patterns",
    icon: "🔷",
    gradient: "from-red-500 to-orange-600",
    styles: 15,
  },
  {
    href: "/generators/minimal",
    title: "Minimal",
    icon: "◻️",
    gradient: "from-zinc-400 to-zinc-600",
    styles: 12,
  },
  {
    href: "/generators/surfaces",
    title: "Surfaces",
    icon: "🔩",
    gradient: "from-stone-500 to-stone-700",
    styles: 12,
  },
];

const features = [
  { icon: "📐", title: "4K Resolution", description: "3840×2160 pixels" },
  { icon: "♾️", title: "Unlimited Unique", description: "Never repeats" },
  { icon: "📦", title: "Batch Generation", description: "Up to 100 images" },
  { icon: "🏷️", title: "Stock Metadata", description: "Auto keywords" },
  { icon: "🎨", title: "Organic Feel", description: "Not AI-looking" },
  { icon: "🚀", title: "145+ Styles", description: "13 categories" },
];

export default function Home() {
  const totalStyles = generators.reduce((sum, g) => sum + g.styles, 0);

  return (
    <div className="min-h-screen bg-zinc-950 noise-overlay">
      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute -top-1/2 -left-1/4 w-[800px] h-[800px] bg-violet-600/20 rounded-full blur-3xl" />
          <div className="absolute -bottom-1/2 -right-1/4 w-[800px] h-[800px] bg-indigo-600/20 rounded-full blur-3xl" />
        </div>

        <div className="relative max-w-7xl mx-auto px-6 py-20 lg:py-28">
          <div className="text-center space-y-6">
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-violet-500/10 border border-violet-500/20 rounded-full text-violet-400 text-sm font-medium">
              <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
              {totalStyles}+ Unique Styles • 13 Categories
            </div>

            <h1 className="text-5xl md:text-7xl font-bold tracking-tight">
              <span className="text-white">Generate</span>{" "}
              <span className="gradient-text">100K+</span>
              <br />
              <span className="text-white">Viral Stock Images</span>
            </h1>

            <p className="max-w-2xl mx-auto text-xl text-zinc-400">
              Unlimited 4K images that look{" "}
              <span className="text-white font-medium">hand-crafted</span>.
              Perfect for Shutterstock, Adobe Stock, iStock. Maximum downloads,
              maximum earnings.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
              <Link
                href="/generators/abstract"
                className="px-8 py-4 bg-gradient-to-r from-violet-600 to-indigo-600 text-white font-semibold rounded-xl hover:from-violet-500 hover:to-indigo-500 transition-all shadow-lg shadow-violet-500/25"
              >
                Start Generating →
              </Link>
              <Link
                href="/generators/patterns"
                className="px-8 py-4 bg-zinc-800/50 text-zinc-300 font-semibold rounded-xl border border-zinc-700 hover:bg-zinc-800 hover:text-white transition-all"
              >
                Try Patterns
              </Link>
            </div>

            <div className="flex items-center justify-center gap-8 pt-6 flex-wrap">
              <div className="text-center">
                <div className="text-3xl font-bold text-white">
                  {totalStyles}+
                </div>
                <div className="text-sm text-zinc-500">Styles</div>
              </div>
              <div className="w-px h-12 bg-zinc-800 hidden sm:block" />
              <div className="text-center">
                <div className="text-3xl font-bold text-white">13</div>
                <div className="text-sm text-zinc-500">Categories</div>
              </div>
              <div className="w-px h-12 bg-zinc-800 hidden sm:block" />
              <div className="text-center">
                <div className="text-3xl font-bold text-white">4K</div>
                <div className="text-sm text-zinc-500">Resolution</div>
              </div>
              <div className="w-px h-12 bg-zinc-800 hidden sm:block" />
              <div className="text-center">
                <div className="text-3xl font-bold text-white">∞</div>
                <div className="text-sm text-zinc-500">Unique</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Generators Grid */}
      <section id="generators" className="max-w-7xl mx-auto px-6 py-16">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
            13 Generator Categories
          </h2>
          <p className="text-zinc-400 text-lg">
            {totalStyles}+ unique styles. Every combination produces sellable,
            unique images.
          </p>
        </div>

        <div className="grid sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {generators.map((gen) => (
            <Link
              key={gen.href}
              href={gen.href}
              className={`group relative p-5 bg-zinc-900/50 rounded-xl border transition-all hover:-translate-y-1 overflow-hidden ${
                (gen as any).featured
                  ? "border-violet-500/50 ring-1 ring-violet-500/20"
                  : "border-zinc-800 hover:border-zinc-700"
              }`}
            >
              <div
                className={`absolute inset-0 bg-gradient-to-br ${gen.gradient} opacity-0 group-hover:opacity-10 transition-opacity`}
              />
              {(gen as any).featured && (
                <div className="absolute top-2 right-2 px-2 py-0.5 bg-gradient-to-r from-violet-600 to-fuchsia-600 text-white text-[10px] font-bold rounded-full">
                  210M+ UNIQUE
                </div>
              )}
              <div className="relative">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-3xl">{gen.icon}</span>
                  <span
                    className={`text-xs px-2 py-1 rounded ${
                      (gen as any).featured
                        ? "text-violet-400 bg-violet-500/20"
                        : "text-zinc-500 bg-zinc-800"
                    }`}
                  >
                    {gen.styles}{" "}
                    {(gen as any).featured ? "algorithms" : "styles"}
                  </span>
                </div>
                <h3
                  className={`text-lg font-semibold transition-colors ${
                    (gen as any).featured
                      ? "text-violet-400 group-hover:text-violet-300"
                      : "text-white group-hover:text-violet-400"
                  }`}
                >
                  {gen.title}
                </h3>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Features */}
      <section className="max-w-7xl mx-auto px-6 py-16 border-t border-zinc-800">
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((f) => (
            <div
              key={f.title}
              className="text-center p-6 bg-zinc-900/30 rounded-xl"
            >
              <div className="text-3xl mb-3">{f.icon}</div>
              <h3 className="text-lg font-semibold text-white">{f.title}</h3>
              <p className="text-zinc-400 text-sm">{f.description}</p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="max-w-7xl mx-auto px-6 py-16">
        <div className="relative p-10 bg-gradient-to-br from-violet-600/10 to-indigo-600/10 rounded-2xl border border-violet-500/20 text-center">
          <h2 className="text-3xl font-bold text-white mb-4">
            Start Your Stock Image Empire
          </h2>
          <p className="text-zinc-300 mb-6 max-w-xl mx-auto">
            No signup. Generate unlimited 4K images. Your passive income journey
            starts now.
          </p>
          <Link
            href="/generators/abstract"
            className="inline-flex px-8 py-4 bg-white text-zinc-900 font-semibold rounded-xl hover:bg-zinc-100 transition-all"
          >
            Open Generator →
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-zinc-800">
        <div className="max-w-7xl mx-auto px-6 py-8">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2 text-zinc-400">
              <span className="text-xl">◆</span>
              <span className="font-semibold">StockGen Pro</span>
              <span className="text-zinc-600">|</span>
              <span className="text-sm">
                {totalStyles}+ Styles • 13 Categories • 4K
              </span>
            </div>
            <div className="text-sm text-zinc-500">
              Optimized for Shutterstock, Adobe Stock, iStock
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
