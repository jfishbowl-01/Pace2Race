import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./hooks/**/*.{js,ts,jsx,tsx}",
    "./lib/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        "bg-primary": "#0a0a0f",
        "bg-surface": "#0f172a",
        "bg-elevated": "#1e293b",
        border: "#1e293b",
        "text-primary": "#f1f5f9",
        "text-secondary": "#94a3b8",
        "text-muted": "#64748b",
        blue: "#60a5fa",
        green: "#4ade80",
        orange: "#f97316",
        red: "#f43f5e",
        purple: "#a78bfa",
        gold: "#fbbf24",
        slate: "#334155",
      },
    },
  },
  plugins: [],
};

export default config;
