/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './app/**/*.{js,ts,jsx,tsx}',
    './pages/**/*.{js,ts,jsx,tsx}',
    './components/**/*.{js,ts,jsx,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        paper: '#F4F2ED',
        ink: '#1B1B24',
        brand: {
          DEFAULT: '#3A3B6B',
          dark: '#2C2D52',
          soft: '#A8AEDB',
        },
        priority: {
          high: '#C4574A',
          medium: '#C99A4A',
          low: '#7C87A6',
        },
      },
    },
  },
  plugins: [],
};