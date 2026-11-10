/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: [
    "./index.html",
    "./src/**/*.{vue,js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Plus Jakarta Sans', 'Inter', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [
    // eslint-disable-next-line no-undef
    require('daisyui'),
  ],
  daisyui: {
    themes: [
      {
        light: {
          ...require("daisyui/src/theming/themes")["light"],
          primary: "#0d9488",
          "primary-content": "#ffffff",
          secondary: "#0284c7",
          "secondary-content": "#ffffff",
          accent: "#f59e0b",
          "accent-content": "#ffffff",
          neutral: "#1f2937",
          "neutral-content": "#ffffff",
          "base-100": "#ffffff",
          "base-200": "#f8fafc",
          "base-300": "#e2e8f0",
          "base-content": "#1e293b",
          "--rounded-box": "1rem",
          "--rounded-btn": "0.5rem",
          "--rounded-badge": "0.375rem",
        },
        dark: {
          ...require("daisyui/src/theming/themes")["dark"],
          primary: "#14b8a6",
          "primary-content": "#ffffff",
          secondary: "#38bdf8",
          "secondary-content": "#ffffff",
          accent: "#fbbf24",
          "accent-content": "#1e293b",
          neutral: "#1e293b",
          "neutral-content": "#ffffff",
          "base-100": "#0f172a",
          "base-200": "#020617",
          "base-300": "#1e293b",
          "base-content": "#f1f5f9",
          "--rounded-box": "1rem",
          "--rounded-btn": "0.5rem",
          "--rounded-badge": "0.375rem",
        },
      },
      "corporate",
      "night",
    ],
    darkTheme: "dark",
    base: true,
    styled: true,
    utils: true,
  },
}

