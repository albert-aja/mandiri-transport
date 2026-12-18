/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          navy: '#0B1320',
          slate: '#131F33',
          border: '#23354E',
          accent: '#38BDF8',
          emerald: '#10B981',
          amber: '#F59E0B',
        }
      }
    },
  },
  plugins: [],
}

