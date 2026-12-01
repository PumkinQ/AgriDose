import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./lib/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        // Agridose AI Brand Colors (SPEC.md)
        "soil-cream": "#F3EEDF",
        "forest-green": "#214D38",
        "sage-green": "#91AA82",
        "earth-gold": "#B58B58",
        "charcoal-green": "#303B34",
        // Material Color System (from reference HTML)
        "surface-container-high": "#dfebe1",
        "inverse-surface": "#28332c",
        "surface-dim": "#d1ddd3",
        "surface-container-lowest": "#ffffff",
        "on-secondary-fixed": "#0c2005",
        "inverse-on-surface": "#e8f4e9",
        "tertiary-fixed-dim": "#edbe87",
        "error": "#ba1a1a",
        "on-tertiary-fixed": "#2a1700",
        "primary-fixed-dim": "#a2d1b5",
        "surface-variant": "#d9e6db",
        "tertiary-fixed": "#ffddb8",
        "on-tertiary": "#ffffff",
        "surface-container-highest": "#d9e6db",
        "on-background": "#131e18",
        "inverse-primary": "#a2d1b5",
        "secondary-fixed": "#d0ebbf",
        "on-tertiary-fixed-variant": "#604014",
        "error-container": "#ffdad6",
        "primary": "#214D38",        // Forest Green as primary
        "on-secondary": "#ffffff",
        "background": "#F3EEDF",     // Soil Cream background
        "surface-container-low": "#F3EEDF",  // Soil Cream
        "on-primary-fixed-variant": "#234f3a",
        "outline-variant": "#c1c9c1",
        "on-primary-fixed": "#002113",
        "secondary-fixed-dim": "#b4cea4",
        "on-tertiary-container": "#d7aa74",
        "on-error": "#ffffff",
        "secondary": "#91AA82",      // Sage Green as secondary
        "on-secondary-container": "#546b48",
        "tertiary": "#B58B58",       // Earth Gold as tertiary
        "on-surface-variant": "#414943",
        "on-surface": "#303B34",     // Charcoal Green
        "on-primary-container": "#8ebda2",
        "primary-fixed": "#bdeed1",
        "tertiary-container": "#5e3e12",
        "surface-container": "#EAE5D3",  // Slightly darker Soil Cream
        "surface-tint": "#3b6750",
        "on-secondary-fixed-variant": "#374d2c",
        "on-primary": "#ffffff",
        "secondary-container": "#d0ebbf",
        "on-error-container": "#93000a",
        "surface": "#F3EEDF",        // Soil Cream as main surface
        "primary-container": "#214D38",  // Forest Green
        "outline": "#717973",
        "surface-bright": "#F3EEDF",
      },
      borderRadius: {
        DEFAULT: "0.25rem",
        lg: "0.5rem",
        xl: "0.75rem",
        "2xl": "1rem",
        "3xl": "1.5rem",
        full: "9999px",
      },
      spacing: {
        "gutter-compact": "1rem",
        "space-xs": "0.25rem",
        "space-xl": "2rem",
        "space-sm": "0.5rem",
        "margin-mobile": "1rem",
        "space-md": "1rem",
        "space-lg": "1.5rem",
        "margin": "2rem",
        "gutter": "1.5rem",
      },
      fontFamily: {
        display: ["var(--font-display)", "sans-serif"],
        serif: ["var(--font-serif)", "Georgia", "serif"],
        sans: ["var(--font-sans)", "sans-serif"],
        mono: ["var(--font-mono)", "monospace"],
      },
      fontSize: {
        "title-md": ["16px", { lineHeight: "24px", fontWeight: "600" }],
        "headline-lg-mobile": ["24px", { lineHeight: "32px", letterSpacing: "-0.01em", fontWeight: "600" }],
        "headline-sm": ["20px", { lineHeight: "28px", fontWeight: "600" }],
        "display-xl-mobile": ["30px", { lineHeight: "38px", letterSpacing: "-0.02em", fontWeight: "700" }],
        "body-lg": ["16px", { lineHeight: "26px", fontWeight: "400" }],
        "headline-md": ["24px", { lineHeight: "32px", letterSpacing: "-0.01em", fontWeight: "600" }],
        "body-md": ["14px", { lineHeight: "22px", fontWeight: "400" }],
        "headline-lg": ["32px", { lineHeight: "40px", letterSpacing: "-0.015em", fontWeight: "700" }],
        "metric-numeral": ["28px", { lineHeight: "32px", letterSpacing: "-0.02em", fontWeight: "700" }],
        "label-sm": ["11px", { lineHeight: "14px", letterSpacing: "0.05em", fontWeight: "600" }],
        "label-md": ["12px", { lineHeight: "16px", letterSpacing: "0.04em", fontWeight: "600" }],
        "body-sm": ["12px", { lineHeight: "18px", fontWeight: "400" }],
        "display-xl": ["40px", { lineHeight: "48px", letterSpacing: "-0.02em", fontWeight: "700" }],
        "title-sm": ["14px", { lineHeight: "20px", fontWeight: "600" }],
      },
    },
  },
  plugins: [],
};

export default config;
