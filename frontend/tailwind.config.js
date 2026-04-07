/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        unillanos: {
          rojo:       '#C8102E',
          rojoOscuro: '#9B0E24',
          rojoClaro:  '#E8354F',
          gris:       '#333333',
          grisClaro:  '#F5F5F5',
          grisMedio:  '#E0E0E0',
          negro:      '#1A1A1A',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
