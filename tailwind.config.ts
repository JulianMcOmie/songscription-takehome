import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ["ui-sans-serif", "system-ui", "-apple-system", "Segoe UI", "Roboto", "Helvetica Neue", "Arial", "sans-serif"],
      },
      colors: {
        brand: {
          green: "var(--app-anything-green)",
          blue: "var(--app-anything-blue)",
          purple: "var(--app-anything-purple)",
        },
      },
      backgroundImage: {
        brand: "var(--app-anything-gradient)",
      },
    },
  },
  plugins: [],
};

export default config;
