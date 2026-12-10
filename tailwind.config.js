/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: 'class',
  content: ['./index.html', './app.js'],
  theme: {
    extend: {
      fontFamily: {
        heading: ['Kanit', 'sans-serif'],
        sans: ['Sarabun', 'sans-serif']
      }
    }
  },
  plugins: []
};
