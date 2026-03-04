export const KURZGESAGT = {
  colors: {
    bgDark: "#0a0e27",
    bgDeep: "#0d1233",
    orange: "#f5a623",
    teal: "#2dd4bf",
    yellow: "#fbbf24",
    white: "#f0f0f0",
    textPrimary: "#ffffff",
    textSecondary: "#b0b8d1",
    accent: "#ff6b6b",
    magenta: "#e030a0",
    purple: "#8b5cf6",
    blue: "#3b82f6",
    green: "#22c55e",
    vignette: "rgba(0, 0, 0, 0.6)",
  },
  fonts: {
    heading: "Arial, Helvetica, sans-serif",
    body: "Arial, Helvetica, sans-serif",
  },
  timing: {
    fps: 30,
    titleDurationFrames: 120,
    outroDurationFrames: 90,
    scenePaddingFrames: 15,
    fadeFrames: 15,
  },
  dimensions: {
    width: 1920,
    height: 1080,
  },
} as const;

// Palettes par scène - chaque scène a sa propre ambiance
export const SCENE_PALETTES = [
  { bg1: "#0a0e27", bg2: "#1a1050", accent: "#2dd4bf", accent2: "#f5a623", glow: "#2dd4bf" },
  { bg1: "#0d0520", bg2: "#2a0a3a", accent: "#e030a0", accent2: "#fbbf24", glow: "#e030a0" },
  { bg1: "#001025", bg2: "#002a4a", accent: "#3b82f6", accent2: "#2dd4bf", glow: "#3b82f6" },
  { bg1: "#0a1a10", bg2: "#0a3a1a", accent: "#22c55e", accent2: "#f5a623", glow: "#22c55e" },
  { bg1: "#1a0a10", bg2: "#3a0a2a", accent: "#ff6b6b", accent2: "#fbbf24", glow: "#ff6b6b" },
  { bg1: "#0a0a2a", bg2: "#1a0a4a", accent: "#8b5cf6", accent2: "#2dd4bf", glow: "#8b5cf6" },
  { bg1: "#0d1233", bg2: "#0a2a3a", accent: "#f5a623", accent2: "#e030a0", glow: "#f5a623" },
  { bg1: "#0a0520", bg2: "#200a3a", accent: "#fbbf24", accent2: "#3b82f6", glow: "#fbbf24" },
];
