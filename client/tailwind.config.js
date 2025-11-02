/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: '#1a73e8',
          hover: '#1765cc',
          light: '#e8f0fe',
        },
        border: '#dadce0',
        background: '#ffffff',
        'google-blue': '#1a73e8',
        'google-red': '#d50000',
        'google-yellow': '#f9ab00',
        'google-green': '#0f9d58',
      },
      fontFamily: {
        sans: ['Roboto', 'Arial', 'sans-serif'],
      },
      boxShadow: {
        'google': '0 1px 3px 0 rgba(60,64,67,0.3), 0 4px 8px 3px rgba(60,64,67,0.15)',
        'google-sm': '0 1px 2px 0 rgba(60,64,67,0.3), 0 1px 3px 1px rgba(60,64,67,0.15)',
      },
    },
  },
  plugins: [],
}
