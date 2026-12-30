/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        cg: {
          carbon: '#0F0F10',
          superficie: '#161618',
          'superficie-2': '#1E1E21',
          hueso: '#EFE8D8',
          'hueso-logo': '#F1E7D6',
          rojo: '#9E2B25',
          'rojo-vivo': '#B91C1C',
          acero: '#8A8F98',
          linea: 'rgba(239,232,216,0.12)',
          tinta: '#211C19',
        },
      },
      fontFamily: {
        display: ['"Barlow Condensed"', 'sans-serif'],
        sans: ['Inter', 'sans-serif'],
        mono: ['"IBM Plex Mono"', 'monospace'],
      },
    },
  },
  plugins: [],
}
