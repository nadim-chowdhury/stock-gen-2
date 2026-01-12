/**
 * Metadata Generator for Stock Platforms
 * Generates keywords, titles, and descriptions for Shutterstock/Adobe Stock
 */

export interface StockMetadata {
  title: string;
  description: string;
  keywords: string[];
  category: string;
}

// Common keyword sets for different types
const ABSTRACT_KEYWORDS = [
  "abstract",
  "background",
  "modern",
  "design",
  "digital",
  "art",
  "creative",
  "graphic",
  "pattern",
  "texture",
  "wallpaper",
  "backdrop",
  "illustration",
  "contemporary",
  "artistic",
  "visual",
  "decorative",
  "aesthetic",
];

const TEXTURE_KEYWORDS = [
  "texture",
  "surface",
  "material",
  "background",
  "pattern",
  "seamless",
  "natural",
  "organic",
  "detailed",
  "close-up",
  "macro",
  "high-resolution",
];

const GEOMETRIC_KEYWORDS = [
  "geometric",
  "pattern",
  "shapes",
  "symmetry",
  "mathematical",
  "grid",
  "tile",
  "mosaic",
  "tessellation",
  "polygon",
  "triangle",
  "hexagon",
  "repeating",
  "seamless",
  "abstract",
  "modern",
  "minimalist",
];

const NATURE_KEYWORDS = [
  "nature",
  "natural",
  "organic",
  "environment",
  "atmosphere",
  "sky",
  "clouds",
  "water",
  "light",
  "energy",
  "cosmic",
  "ethereal",
  "dreamy",
];

const TECH_KEYWORDS = [
  "technology",
  "digital",
  "tech",
  "futuristic",
  "cyber",
  "network",
  "data",
  "connection",
  "circuit",
  "electronic",
  "computer",
  "innovation",
  "modern",
  "hi-tech",
  "science",
  "artificial intelligence",
  "AI",
];

const LUXURY_KEYWORDS = [
  "luxury",
  "premium",
  "elegant",
  "gold",
  "metallic",
  "glamour",
  "rich",
  "exclusive",
  "sophisticated",
  "opulent",
  "high-end",
  "expensive",
  "shiny",
  "reflective",
  "glossy",
  "chrome",
  "precious",
];

const ILLUSTRATION_KEYWORDS = [
  "illustration",
  "artwork",
  "artistic",
  "hand-drawn",
  "painted",
  "creative",
  "decorative",
  "design",
  "visual art",
  "graphic art",
  "botanical",
  "floral",
  "nature art",
  "landscape",
  "watercolor",
  "ink",
];

const VECTOR_KEYWORDS = [
  "vector",
  "graphic",
  "icon",
  "symbol",
  "line art",
  "minimalist",
  "clean",
  "simple",
  "flat design",
  "scalable",
  "geometric",
  "outline",
  "badge",
  "logo",
  "infographic",
  "ui design",
];

const BACKGROUND_KEYWORDS = [
  "background",
  "backdrop",
  "wallpaper",
  "desktop",
  "website background",
  "presentation",
  "banner",
  "cover",
  "gradient",
  "soft",
  "blur",
  "texture",
  "overlay",
  "minimal",
  "clean",
];

const COLOR_KEYWORDS: Record<string, string[]> = {
  luxury: [
    "gold",
    "golden",
    "champagne",
    "rose gold",
    "silver",
    "platinum",
    "bronze",
  ],
  minimal: [
    "white",
    "gray",
    "neutral",
    "monochrome",
    "black and white",
    "clean",
  ],
  nature: ["green", "blue", "earth tones", "natural colors", "organic"],
  tech: ["neon", "blue", "purple", "cyan", "electric", "glowing", "dark"],
  pastel: ["pastel", "soft", "muted", "pale", "light", "gentle"],
  bold: ["vibrant", "colorful", "bright", "saturated", "vivid", "intense"],
  earth: ["brown", "terracotta", "beige", "warm", "earthy", "natural"],
  dark: ["dark", "black", "deep", "moody", "dramatic", "night"],
  abstract: ["colorful", "multicolor", "rainbow", "chromatic", "varied"],
  warm: ["warm", "orange", "red", "sunset", "cozy", "inviting"],
  cool: ["cool", "blue", "teal", "calm", "refreshing", "serene"],
  neutral: ["neutral", "gray", "beige", "muted", "subtle", "understated"],
  light: ["light", "white", "bright", "airy", "clean", "fresh"],
  forest: ["green", "forest", "nature", "leafy", "botanical", "organic"],
  ocean: ["ocean", "sea", "blue", "aquatic", "water", "marine"],
  sunset: ["sunset", "sunrise", "golden hour", "warm", "orange", "pink"],
};

const STYLE_KEYWORDS = [
  "professional",
  "commercial",
  "stock photo",
  "royalty-free",
  "copyright-free",
  "high quality",
  "4K",
  "ultra HD",
  "high definition",
  "crisp",
  "sharp",
];

// Generator type specific data
const GENERATOR_DATA: Record<
  string,
  {
    baseKeywords: string[];
    titlePrefixes: string[];
    descriptionTemplates: string[];
  }
> = {
  abstract: {
    baseKeywords: ABSTRACT_KEYWORDS,
    titlePrefixes: [
      "Abstract Digital Art",
      "Modern Abstract",
      "Contemporary Design",
      "Artistic Background",
      "Creative Digital",
      "Fluid Art",
    ],
    descriptionTemplates: [
      "Beautiful abstract digital artwork featuring flowing shapes and vibrant colors.",
      "Modern abstract background with organic forms and smooth gradients.",
      "Contemporary digital art with dynamic movement and rich color palette.",
      "Artistic abstract design perfect for creative projects and presentations.",
    ],
  },
  textures: {
    baseKeywords: TEXTURE_KEYWORDS,
    titlePrefixes: [
      "Natural Texture",
      "Surface Pattern",
      "Material Background",
      "Detailed Texture",
      "Organic Pattern",
      "High-Resolution Surface",
    ],
    descriptionTemplates: [
      "High-resolution texture background with detailed surface pattern.",
      "Natural material texture perfect for design overlays and backgrounds.",
      "Seamless texture pattern ideal for web design and print projects.",
      "Detailed surface texture with rich color variations and depth.",
    ],
  },
  geometric: {
    baseKeywords: GEOMETRIC_KEYWORDS,
    titlePrefixes: [
      "Geometric Pattern",
      "Modern Geometry",
      "Abstract Shapes",
      "Symmetrical Design",
      "Mathematical Art",
      "Tessellation Pattern",
    ],
    descriptionTemplates: [
      "Modern geometric pattern with clean lines and perfect symmetry.",
      "Abstract geometric background featuring repeating shapes and patterns.",
      "Minimalist geometric design with elegant mathematical precision.",
      "Contemporary geometric art with bold shapes and striking composition.",
    ],
  },
  nature: {
    baseKeywords: NATURE_KEYWORDS,
    titlePrefixes: [
      "Natural Phenomenon",
      "Atmospheric Effect",
      "Cosmic Scene",
      "Ethereal Light",
      "Nature Abstract",
      "Sky Formation",
    ],
    descriptionTemplates: [
      "Beautiful natural atmospheric effect with stunning light and color.",
      "Ethereal cosmic scene capturing the beauty of natural phenomena.",
      "Dreamy nature-inspired background with soft organic forms.",
      "Stunning natural light effect creating a magical atmosphere.",
    ],
  },
  tech: {
    baseKeywords: TECH_KEYWORDS,
    titlePrefixes: [
      "Digital Technology",
      "Futuristic Background",
      "Cyber Network",
      "Tech Abstract",
      "Digital Innovation",
      "Electronic Circuit",
    ],
    descriptionTemplates: [
      "Futuristic technology background with digital network elements.",
      "Modern tech-inspired design with circuit patterns and data visualization.",
      "Cyberpunk aesthetic background perfect for technology presentations.",
      "High-tech digital artwork featuring network connections and digital elements.",
    ],
  },
  luxury: {
    baseKeywords: LUXURY_KEYWORDS,
    titlePrefixes: [
      "Luxury Background",
      "Premium Metallic",
      "Elegant Gold",
      "Sophisticated Design",
      "Opulent Texture",
      "Glamorous Abstract",
    ],
    descriptionTemplates: [
      "Luxurious metallic background with elegant shine and premium feel.",
      "Sophisticated gold-toned design perfect for high-end branding.",
      "Opulent abstract background with rich textures and glamorous appeal.",
      "Premium luxury design featuring metallic effects and elegant composition.",
    ],
  },
  illustrations: {
    baseKeywords: ILLUSTRATION_KEYWORDS,
    titlePrefixes: [
      "Artistic Illustration",
      "Hand-Drawn Art",
      "Botanical Artwork",
      "Nature Illustration",
      "Watercolor Design",
      "Painted Scene",
    ],
    descriptionTemplates: [
      "Beautiful hand-crafted illustration with artistic brushwork and natural appeal.",
      "Elegant botanical artwork featuring organic shapes and soft colors.",
      "Artistic illustration perfect for editorial, packaging, and decor projects.",
      "Nature-inspired artwork with painterly textures and sophisticated composition.",
    ],
  },
  vectors: {
    baseKeywords: VECTOR_KEYWORDS,
    titlePrefixes: [
      "Vector Graphics Set",
      "Clean Icon Design",
      "Minimalist Line Art",
      "Graphic Elements",
      "Modern Vector Pattern",
      "UI Design Elements",
    ],
    descriptionTemplates: [
      "Clean vector graphics with minimalist design and crisp lines.",
      "Modern icon set perfect for UI design, apps, and websites.",
      "Scalable vector artwork ideal for branding and marketing materials.",
      "Professional graphic elements with clean geometry and versatile use.",
    ],
  },
  backgrounds: {
    baseKeywords: BACKGROUND_KEYWORDS,
    titlePrefixes: [
      "Soft Background",
      "Gradient Backdrop",
      "Textured Background",
      "Atmospheric Backdrop",
      "Versatile Background",
      "Professional Backdrop",
    ],
    descriptionTemplates: [
      "Versatile background perfect for websites, presentations, and marketing.",
      "Soft gradient backdrop with subtle texture and professional appeal.",
      "High-quality background suitable for any design project or layout.",
      "Elegant backdrop with balanced composition and universal application.",
    ],
  },
};

/**
 * Generate stock platform metadata for an image
 */
export function generateMetadata(
  generatorType: string,
  paletteCategory: string,
  specificStyle?: string
): StockMetadata {
  const data = GENERATOR_DATA[generatorType] || GENERATOR_DATA.abstract;

  // Build keyword list
  const keywords = new Set<string>();

  // Add base keywords
  data.baseKeywords.forEach((k) => keywords.add(k));

  // Add color-related keywords
  const colorKeys = COLOR_KEYWORDS[paletteCategory] || COLOR_KEYWORDS.abstract;
  colorKeys.forEach((k) => keywords.add(k));

  // Add style keywords
  STYLE_KEYWORDS.slice(0, 5).forEach((k) => keywords.add(k));

  // Add specific style if provided
  if (specificStyle) {
    specificStyle
      .toLowerCase()
      .split(/\s+/)
      .forEach((word) => {
        if (word.length > 3) keywords.add(word);
      });
  }

  // Generate title
  const titlePrefix =
    data.titlePrefixes[Math.floor(Math.random() * data.titlePrefixes.length)];
  const colorTone = colorKeys[Math.floor(Math.random() * colorKeys.length)];
  const title = `${titlePrefix} - ${
    colorTone.charAt(0).toUpperCase() + colorTone.slice(1)
  } Tones`;

  // Generate description
  const baseDescription =
    data.descriptionTemplates[
      Math.floor(Math.random() * data.descriptionTemplates.length)
    ];
  const description = `${baseDescription} Perfect for websites, presentations, social media, and print designs. High-resolution 4K image.`;

  return {
    title,
    description,
    keywords: Array.from(keywords).slice(0, 50), // Stock platforms often limit keywords
    category: generatorType,
  };
}

/**
 * Generate filename for export
 */
export function generateFilename(
  generatorType: string,
  seed: number,
  format: "png" | "jpeg" = "png"
): string {
  const timestamp = Date.now();
  const seedStr = seed.toString(16).slice(0, 8);
  return `${generatorType}_${seedStr}_${timestamp}.${format}`;
}

/**
 * Copy keywords to clipboard
 */
export async function copyKeywordsToClipboard(
  keywords: string[]
): Promise<void> {
  const text = keywords.join(", ");
  await navigator.clipboard.writeText(text);
}

/**
 * Download metadata as JSON
 */
export function downloadMetadata(
  metadata: StockMetadata,
  filename: string
): void {
  const json = JSON.stringify(metadata, null, 2);
  const blob = new Blob([json], { type: "application/json" });
  const url = URL.createObjectURL(blob);

  const link = document.createElement("a");
  link.href = url;
  link.download = filename.replace(/\.(png|jpeg|jpg)$/, ".json");
  link.click();

  URL.revokeObjectURL(url);
}
