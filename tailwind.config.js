/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Inter"', "system-ui", "-apple-system", "BlinkMacSystemFont", '"Segoe UI"', "sans-serif"],
        mono: ['"JetBrains Mono"', '"Fira Code"', "ui-monospace", "SFMono-Regular", "monospace"]
      },
      colors: {
        navy: {
          950: "#090F1D",
          900: "#0F172A",
          800: "#1E293B",
          700: "#334155",
          600: "#475569"
        },
        brand: {
          DEFAULT: "#2563EB",
          hover: "#1D4ED8"
        },
        surface: {
          bg: "#F8FAFC",
          card: "#FFFFFF"
        }
      },
      boxShadow: {
        card: "0 1px 2px rgba(15, 23, 42, 0.05), 0 1px 3px rgba(15, 23, 42, 0.04)",
        elevated: "0 12px 28px -6px rgba(15, 23, 42, 0.14)"
      },
      keyframes: {
        fadeIn: {
          "0%": { opacity: "0", transform: "translateY(4px)" },
          "100%": { opacity: "1", transform: "translateY(0)" }
        }
      },
      animation: {
        "fade-in": "fadeIn 0.18s ease-out"
      }
    }
  },
  plugins: []
};
