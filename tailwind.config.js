/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ocean: {
          50: "#eef9ff",
          100: "#d9f1ff",
          300: "#7cc8eb",
          500: "#1e88b8",
          700: "#155d7e",
          900: "#0b2438"
        },
        sunset: "#ff9a5c",
        pearl: "#f8fbff"
      },
      fontFamily: {
        sans: [
          "Inter",
          "ui-sans-serif",
          "system-ui",
          "-apple-system",
          "BlinkMacSystemFont",
          "Segoe UI",
          "sans-serif"
        ]
      },
      boxShadow: {
        glow: "0 18px 80px rgba(31, 136, 184, 0.22)"
      }
    }
  },
  plugins: []
};
