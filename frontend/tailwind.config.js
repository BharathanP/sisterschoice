/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        cream: {
          50: '#FDFBF7',
          100: '#FAF6EE',
          200: '#F4ECE0',
          300: '#EAE0D0',
          400: '#D6C5AD',
        },
        millet: {
          50: '#F3F6F1',
          100: '#E4ECE0',
          200: '#C8D9C0',
          500: '#5B7B4A',
          600: '#4A673B',
          700: '#3A522E',
          800: '#2C3E23',
        },
        brown: {
          50: '#FAF5F0',
          100: '#F2E8DC',
          200: '#E2CDBC',
          500: '#8B5E3C',
          600: '#754E31',
          700: '#5E3E26',
          800: '#472F1C',
        },
        turmeric: {
          50: '#FEF9EC',
          100: '#FDF1CE',
          200: '#FAE19B',
          500: '#E0A526',
          600: '#C58C18',
          700: '#9E6F10',
        },
      },
      fontFamily: {
        serif: ['"Playfair Display"', 'Georgia', 'serif'],
        sans: ['"Poppins"', 'system-ui', 'sans-serif'],
        tamil: ['"Noto Sans Tamil"', '"Mukta Malar"', 'sans-serif'],
      },
      boxShadow: {
        'soft': '0 4px 20px -2px rgba(139, 94, 60, 0.08)',
        'soft-lg': '0 10px 30px -5px rgba(139, 94, 60, 0.12)',
        'soft-xl': '0 20px 40px -10px rgba(91, 123, 74, 0.15)',
      },
      borderRadius: {
        '2xl': '1rem',
        '3xl': '1.5rem',
      }
    },
  },
  plugins: [],
}
