/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./client/index.html",
    "./client/src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: { 500: '#0ea5e9', 600: '#0284c7' },
        surface: { dark: '#0f0f23', medium: '#1a1a2e', light: '#252542' },
      },
      fontFamily: {
        display: ['Orbitron', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
