import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      animation: {
        "scan-line": "scan-line 3s ease-in-out infinite",
        "pulse-glow": "pulse-glow 2s ease-in-out infinite",
        "fade-in": "fade-in 0.8s ease-out forwards",
        "logo-reveal": "logo-reveal 2s ease-out forwards",
      },
      keyframes: {
        "scan-line": {
          "0%, 100%": { top: "0%" },
          "50%": { top: "100%" },
        },
        "pulse-glow": {
          "0%, 100%": { opacity: "0.4" },
          "50%": { opacity: "1" },
        },
        "fade-in": {
          from: { opacity: "0", transform: "translateY(10px)" },
          to: { opacity: "1", transform: "translateY(0)" },
        },
        "logo-reveal": {
          "0%": { opacity: "0", filter: "blur(20px) brightness(2)", transform: "scale(0.8)" },
          "40%": { opacity: "1", filter: "blur(0) brightness(1.5)", transform: "scale(1.05)" },
          "70%": { filter: "blur(0) brightness(1)", transform: "scale(1)" },
          "100%": { opacity: "1", filter: "drop-shadow(0 0 30px rgba(59, 130, 246, 0.5))" },
        },
      },
    },
  },
  plugins: [],
};

export default config;