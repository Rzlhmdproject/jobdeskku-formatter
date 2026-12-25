import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ["var(--font-plus-jakarta)", "var(--font-inter)", "system-ui", "sans-serif"],
        inter: ["var(--font-inter)", "system-ui", "sans-serif"],
      },
      colors: {
        navy: {
          950: "#0B1020",
          900: "#0E152B",
          800: "#111936",
          700: "#172247",
        },
        electric: {
          DEFAULT: "#3B82F6",
          light: "#4F8CFF",
          glow: "rgba(59, 130, 246, 0.35)",
        },
      },
      borderRadius: {
        glass: "20px",
        card: "16px",
      },
      boxShadow: {
        glow: "0 0 24px -4px rgba(59, 130, 246, 0.45), 0 0 8px -2px rgba(79, 140, 255, 0.3)",
        "glow-sm": "0 0 14px -3px rgba(59, 130, 246, 0.35)",
        glass: "0 8px 32px rgba(2, 6, 23, 0.45), inset 0 1px 0 rgba(255, 255, 255, 0.08)",
      },
    },
  },
  plugins: [],
};

export default config;
