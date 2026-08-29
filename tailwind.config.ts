import type { Config } from "tailwindcss";

// Design tokens for AI Media Studio.
// Canvas: near-black charcoal so generated media (the actual product) is
// what pops on the page, not chrome. Two accents map 1:1 to the two job
// types so color carries real information (amber = image, cyan = video)
// rather than acting as pure decoration.
const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        canvas: "#0D0C10",
        surface: "#17151B",
        surfaceRaised: "#201D26",
        border: "#2C2833",
        ink: "#F2F0EA",
        inkMuted: "#948FA0",
        signal: "#FF8A3D", // image accent
        phosphor: "#4DFFDF", // video accent
        danger: "#FF5C5C",
      },
      fontFamily: {
        display: ["'Space Grotesk'", "sans-serif"],
        body: ["'Inter'", "sans-serif"],
        mono: ["'JetBrains Mono'", "monospace"],
      },
      keyframes: {
        scan: {
          "0%": { transform: "translateX(-100%)" },
          "100%": { transform: "translateX(100%)" },
        },
      },
      animation: {
        scan: "scan 1.8s ease-in-out infinite",
      },
    },
  },
  plugins: [],
};

export default config;
