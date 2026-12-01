/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        navy: {
          DEFAULT: '#0F2342',
          50: '#EEF2F8',
          100: '#D9E2EF',
          200: '#B3C5DB',
          300: '#8AA7C6',
          400: '#6A9BC3',
          500: '#3B6EA8',
          600: '#2C5686',
          700: '#23456C',
          800: '#1A3453',
          900: '#0F2342',
          950: '#081425',
        },
        accent: {
          DEFAULT: '#3B6EA8',
          light: '#6A9BC3',
          soft: '#EEF3F9',
        },
        surface: '#F4F6FB',
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        soft: '0 10px 30px -12px rgba(15, 35, 66, 0.18)',
        card: '0 4px 18px -8px rgba(15, 35, 66, 0.16)',
        lift: '0 22px 45px -20px rgba(15, 35, 66, 0.35)',
      },
      borderRadius: {
        xl2: '1.25rem',
      },
      keyframes: {
        shimmer: {
          '0%': { backgroundPosition: '-400px 0' },
          '100%': { backgroundPosition: '400px 0' },
        },
      },
      animation: {
        shimmer: 'shimmer 1.4s linear infinite',
      },
    },
  },
  plugins: [],
};
