/** @type {import('tailwindcss').Config} */
export default {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        canvas: '#F5F4EF',
        surface: {
          DEFAULT: '#FFFFFF',
          card: '#FFFFFF',
          hover: '#F1EFE7',
          border: '#E3DFD3',
          muted: '#FBFAF6',
        },
        hair: '#E3DFD3',
        ink: { DEFAULT: '#16211B', soft: '#38463D', muted: '#6B7268', faint: '#8A8F86' },
        brand: {
          DEFAULT: '#1E4D39',
          hover: '#163A2B',
          soft: '#EAF0EA',
          line: '#C9D6CC',
          saffron: '#1E4D39',
          amber: '#B4791F',
          gold: '#8A5A12',
          teal: '#1E4D39',
        },
        accent: { DEFAULT: '#E8A33B', ink: '#8A5A12', soft: '#FBF1DF' },
        status: {
          available: '#1E4D39',
          reserved: '#B4791F',
          occupied: '#A6402D',
          ev: '#2E6B4F',
          disabled: '#6B7268',
        },
        background: '#F5F4EF',
        // Legacy names kept so existing markup keeps working, repointed to the new palette.
        slate: {
          50: '#16211B', 100: '#16211B', 200: '#243029', 300: '#38463D', 400: '#6B7268',
          500: '#8A8F86', 600: '#A3A79C', 700: '#C9C4B4', 800: '#E3DFD3', 900: '#FFFFFF', 950: '#FBFAF6',
        },
        gray: {
          50: '#16211B', 100: '#16211B', 200: '#243029', 300: '#38463D', 400: '#6B7268',
          500: '#8A8F86', 600: '#A3A79C', 700: '#C9C4B4', 800: '#E3DFD3', 900: '#FFFFFF', 950: '#FBFAF6',
        },
        blue: { 300: '#2E6B4F', 400: '#1E4D39', 500: '#1E4D39', 600: '#1E4D39', 700: '#163A2B' },
        emerald: { 300: '#2E6B4F', 400: '#1E4D39', 500: '#2E6B4F', 600: '#1E4D39' },
        amber: { 300: '#8A5A12', 400: '#B4791F', 500: '#E8A33B', 600: '#C98526' },
        rose: { 300: '#8E3A28', 400: '#A6402D', 500: '#B4442F', 600: '#8E3A28' },
        red: { 300: '#8E3A28', 400: '#A6402D', 500: '#B4442F', 600: '#8E3A28' },
        purple: { 300: '#5A665C', 400: '#4A5A50', 500: '#3B4A41', 600: '#2C3A32' },
        cyan: { 400: '#2E6B4F', 500: '#1E4D39' },
        teal: { 400: '#2E6B4F', 500: '#1E4D39' },
      },
      borderRadius: { xl: '10px', '2xl': '12px', '3xl': '14px' },
      fontFamily: {
        sans: ['var(--font-inter)', 'Inter', 'Noto Sans Devanagari', 'sans-serif'],
        hindi: ['var(--font-noto-devanagari)', 'Noto Sans Devanagari', 'sans-serif'],
      },
      boxShadow: {
        none: 'none',
        card: '0 1px 2px rgba(22, 33, 27, 0.04)',
        'glow-saffron': 'none', 'glow-emerald': 'none', 'glow-card': 'none',
      },
    },
  },
  plugins: [],
};
