/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: "#FF6B6B",
        secondary: "#4ECDC4",
        accent: "#FFD93D",
        kidsPurple: "#6C5CE7",
        kidsGreen: "#00B894",
        background: "#F7F9FC",
      },
      fontFamily: {
        poppins: ["Poppins", "sans-serif"],
        nunito: ["Nunito", "sans-serif"],
        comic: ["Comic Neue", "cursive"],
      },
    },
  },
  plugins: [],
}
