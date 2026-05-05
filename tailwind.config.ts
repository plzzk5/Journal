import type { Config } from "tailwindcss";

export default {
  content: ["./app/**/*.{js,ts,jsx,tsx,mdx}", "./components/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        paper: {
          0: "#faf6ef",
          1: "#f3ece0",
          2: "#e8dfd0",
        },
        ink: {
          DEFAULT: "#2c2824",
          muted: "#5c554c",
          faint: "#8a8278",
        },
        accent: "#c49a6c",
        line: "rgba(44, 40, 36, 0.1)",
      },
      fontFamily: {
        sans: [
          "ui-sans-serif",
          "system-ui",
          '"PingFang SC"',
          '"Hiragino Sans GB"',
          '"Microsoft YaHei"',
          '"Noto Sans SC"',
          "sans-serif",
        ],
        serif: ['ui-serif', '"Songti SC"', "SimSun", '"STSong"', "Georgia", "serif"],
      },
      borderRadius: {
        card: "1rem",
      },
      boxShadow: {
        paper: "0 4px 20px rgba(44, 40, 36, 0.07)",
      },
      minHeight: {
        dvh: "100dvh",
      },
    },
  },
  plugins: [],
} satisfies Config;
