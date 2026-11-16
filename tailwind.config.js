/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      keyframes: {
        'fade-in': {
          from: { opacity: '0' },
          to: { opacity: '1' },
        },
        'slide-up': {
          from: { opacity: '0', transform: 'translateY(16px)' },
          to: { opacity: '1', transform: 'translateY(0)' },
        },
      },
      animation: {
        'fade-in': 'fade-in 0.2s ease-out',
        'slide-up': 'slide-up 0.25s ease-out',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        display: ['Fraunces', 'Georgia', 'serif'],
      },
      colors: {
        field: {
          50: '#f3f8ef',
          100: '#e3f0d9',
          200: '#c6e1b5',
          300: '#9fcb85',
          400: '#74b058',
          500: '#4f9239',
          600: '#3c7a2d',
          700: '#306025',
          800: '#284c20',
          900: '#223f1d',
        },
        harvest: {
          50: '#fdf8ec',
          100: '#f9edcc',
          200: '#f3d895',
          300: '#eabd58',
          400: '#e0a334',
          500: '#c98420',
          600: '#a9631a',
          700: '#8a4a19',
          800: '#723c1b',
          900: '#5f321a',
        },
      },
    },
  },
  plugins: [],
};
