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
        paper: '#F6F7F2',
        ink: '#14171A',
        brand: {
          DEFAULT: '#5B5FEF',
          dark: '#4548C7',
        },
        highlight: '#D6FF3F',
        priority: {
          high: '#FF4D6D',
          medium: '#FFB020',
          low: '#2BC48A',
        },
      },
    },
  },
  plugins: [],
};