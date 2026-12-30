import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        background: "hsl(var(--background))",
        surface: "hsl(var(--surface))",
        "surface-elevated": "hsl(var(--surface-elevated))",
        nav: "hsl(var(--nav))",
        foreground: "hsl(var(--foreground))",
        "muted-foreground": "hsl(var(--muted-foreground))",
        border: "hsl(var(--border))",
        accent: {
          DEFAULT: "hsl(var(--accent))",
          foreground: "hsl(var(--accent-foreground))",
        },
        warm: "hsl(var(--warm))",
        scrim: {
          DEFAULT: "hsl(var(--scrim))",
          foreground: "hsl(var(--scrim-foreground))",
        },
        "nav-glass": {
          DEFAULT: "hsl(var(--nav-glass))",
          border: "hsl(var(--nav-glass-border))",
        },
      },
      fontFamily: {
        sans: ["var(--font-sans)", "ui-sans-serif", "system-ui", "sans-serif"],
        serif: ["var(--font-serif)", "ui-serif", "Georgia", "serif"],
        mono: ["var(--font-mono)", "ui-monospace", "SFMono-Regular", "monospace"],
      },
      maxWidth: {
        editorial: "clamp(72rem, 84vw, 84rem)",
        prose: "62ch",
      },
      borderRadius: {
        ui: "0.375rem",
      },
    },
  },
  plugins: [],
};

export default config;
