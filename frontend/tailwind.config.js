/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
        display: ['"Fraunces"', 'Georgia', 'serif'],
      },
      colors: {
        cream: {
          50: '#FFFDF8',
          100: '#FFF7E8',
          200: '#FEEBC8',
        },
        teal: {
          600: '#0F766E',
          700: '#0D5E58',
          800: '#0A4743',
          900: '#073532',
        },
        coral: {
          400: '#FB7A5A',
          500: '#EF5B3A',
          600: '#D94323',
        },
        amberwarm: {
          500: '#D97706',
          600: '#B45309',
        },
      },
      boxShadow: {
        soft: '0 8px 30px -12px rgba(7, 53, 50, 0.14)',
        card: '0 2px 12px -4px rgba(7, 53, 50, 0.08)',
      },
    },
  },
  plugins: [],
};
