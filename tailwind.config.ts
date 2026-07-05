import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        ink: {
          950: "#0a0b0d",
          900: "#0f1013",
          800: "#16181d",
          700: "#1f2128",
          600: "#2a2d36",
          border: "#262932",
        },
        paper: {
          DEFAULT: "#f2f1ed",
          dim: "#8b8d96",
        },
        gavel: {
          DEFAULT: "#e8a33d",
          dim: "#8a5f22",
          bright: "#ffc060",
        },
        sold: "#3fb68b",
        live: "#e05252",
      },
      fontFamily: {
        display: ["var(--font-display)", "sans-serif"],
        body: ["var(--font-body)", "sans-serif"],
        mono: ["var(--font-mono)", "monospace"],
      },
      borderRadius: {
        xl: "1rem",
        "2xl": "1.25rem",
      },
      keyframes: {
        ticker: {
          "0%": { transform: "translateX(0%)" },
          "100%": { transform: "translateX(-50%)" },
        },
        pulseRing: {
          "0%": { boxShadow: "0 0 0 0 rgba(232,163,61,0.45)" },
          "100%": { boxShadow: "0 0 0 8px rgba(232,163,61,0)" },
        },
      },
      animation: {
        ticker: "ticker 32s linear infinite",
        pulseRing: "pulseRing 1.6s ease-out infinite",
      },
    },
  },
  plugins: [],
};

export default config;
