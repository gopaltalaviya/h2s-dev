import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./app/**/*.{ts,tsx}', './components/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        // WCAG AA-compliant accents against white/dark surfaces.
        brand: {
          600: '#15803d', // green-700-ish, contrast >= 4.5 on white
          700: '#166534',
        },
      },
    },
  },
  plugins: [],
};

export default config;
