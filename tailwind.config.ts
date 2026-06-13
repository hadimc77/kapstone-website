import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./lib/**/*.{js,ts,jsx,tsx,mdx}"
  ],
  theme: {
    extend: {
      colors: {
        kapstone: {
          navy: "#081120",
          royal: "#2563EB",
          cyan: "#67E8F9",
          orange: "#FB923C",
          ink: "#DCEBFF"
        }
      },
      fontFamily: {
        sans: ["var(--font-sans)", "Inter", "system-ui", "sans-serif"],
        display: ["var(--font-display)", "Inter", "system-ui", "sans-serif"]
      },
      boxShadow: {
        glow: "0 0 40px rgba(103, 232, 249, 0.18)",
        royal: "0 24px 80px rgba(37, 99, 235, 0.3)"
      },
      backgroundImage: {
        "radial-cinema":
          "radial-gradient(circle at 20% 20%, rgba(37, 99, 235, 0.35), transparent 32%), radial-gradient(circle at 80% 0%, rgba(103, 232, 249, 0.22), transparent 26%), linear-gradient(135deg, #081120 0%, #0B1B35 54%, #07101F 100%)"
      }
    }
  },
  plugins: []
};

export default config;
