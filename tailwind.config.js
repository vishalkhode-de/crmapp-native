/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./App.{js,jsx,ts,tsx}", "./src/**/*.{js,jsx,ts,tsx}"],
  presets: [require("nativewind/preset")],
  theme: {
    extend: {
      colors: {
        onyx: '#121212',
        'onyx-2': '#1a1a1a',
        'onyx-3': '#222222',
        charcoal: '#1e1e1e',
        graphite: '#2a2a2a',
        ash: '#3a3a3a',
        lime: '#ccff00',
        'lime-dim': '#a8d400',
        cyan: '#00e5ff',
        'cyan-dim': '#00b8cc',
        crimson: '#ff4d4d',
        'crimson-dim': '#cc3d3d',
        amber: '#ffb020',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        display: ['Sora', 'Inter', 'system-ui', 'sans-serif'],
      }
    },
  },
  plugins: [],
}
