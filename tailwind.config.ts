import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        forge: "#0A0A0A",
        iron: "#161513",
        iron2: "#201E1B",
        bone: "#EFE8D8",
        ash: "#A39E92",
        ashdark: "#5E5A52",
        red: "#D80E18",
        redsoft: "#FF5A4E",
        green: "#0B5D3B",
        greensoft: "#4FBF8A",
        maroon: "#8A1A2E",
        ember: "#FFB224",
      },
      fontFamily: {
        display: ["var(--font-anton)", "Impact", "sans-serif"],
        sans: ["var(--font-instrument)", "system-ui", "sans-serif"],
        mono: ["ui-monospace", "SFMono-Regular", "Menlo", "Consolas", "monospace"],
      },
      letterSpacing: { tightest: "-0.02em" },
    },
  },
  plugins: [],
};
export default config;
