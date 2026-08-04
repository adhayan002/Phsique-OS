/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/**/*.{js,jsx,ts,tsx}",
    "./public/index.html"
  ],
  theme: {
    extend: {
      colors: {
        primary: "hsl(210, 50%, 55%)",
        secondary: "hsl(340, 45%, 55%)",
        accent: "hsl(45, 80%, 55%)",
        background: "hsl(220, 10%, 7%)",
        foreground: "hsl(210, 15%, 95%)",
      },
      fontFamily: {
        sans: ["Inter", "system-ui", "sans-serif"]
      }
    }
  },
  plugins: []
};
