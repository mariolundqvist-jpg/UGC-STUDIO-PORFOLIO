import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        // Blue-led identity (no green/beige mains)
        navy: {
          950: '#071527',
          900: '#0A1B33',
          800: '#0F2748',
          700: '#16375F',
        },
        brand: {
          50: '#EEF4FF',
          100: '#DCE7FF',
          200: '#BCD2FF',
          300: '#8EB4FF',
          400: '#5B8CFF',
          500: '#3366FF',
          600: '#1D4ED8',
          700: '#1A3FA8',
          800: '#173586',
          900: '#142C6B',
        },
        sky: {
          accent: '#38BDF8',
        },
        surface: {
          DEFAULT: '#F5F8FC',
          deep: '#EDF2F9',
        },
        line: '#E2E9F2',
      },
      fontFamily: {
        sans: ['"Inter Variable"', 'Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        card: '0 1px 2px rgba(10,27,51,0.04), 0 8px 24px -12px rgba(10,27,51,0.12)',
        lift: '0 12px 40px -16px rgba(10,27,51,0.25)',
        glow: '0 0 0 4px rgba(51,102,255,0.12)',
      },
      borderRadius: {
        '2xl': '1rem',
        '3xl': '1.5rem',
      },
      keyframes: {
        'fade-up': {
          '0%': { opacity: '0', transform: 'translateY(10px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        shimmer: {
          '0%': { backgroundPosition: '-400px 0' },
          '100%': { backgroundPosition: '400px 0' },
        },
      },
      animation: {
        'fade-up': 'fade-up 0.4s ease-out both',
      },
    },
  },
  plugins: [],
};
export default config;
