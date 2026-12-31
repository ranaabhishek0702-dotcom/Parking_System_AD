/** @type {import('tailwindcss').Config} */
export default {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        canvas: '#F5F4EF',
        surface: { DEFAULT: '#FFFFFF', muted: '#FBFAF6', sunken: '#F1EFE7' },
        hair: '#E3DFD3',
        ink: { DEFAULT: '#16211B', soft: '#38463D', muted: '#6B7268', faint: '#8A8F86' },
        brand: { DEFAULT: '#1E4D39', hover: '#163A2B', soft: '#EAF0EA', line: '#C9D6CC' },
        accent: { DEFAULT: '#E8A33B', ink: '#8A5A12', soft: '#FBF1DF' },
        positive: { DEFAULT: '#1E4D39', soft: '#EAF0EA' },
        caution: { DEFAULT: '#B4791F', soft: '#FBF1DF' },
        critical: { DEFAULT: '#A6402D', soft: '#F8EAE6' },
        // Legacy names kept so existing markup keeps working, repointed to the new palette.
        background: '#F5F4EF',
        card: '#FFFFFF',
        border: '#E3DFD3',
        primary: { DEFAULT: '#1E4D39', hover: '#163A2B' },
        slate: {
          50: '#16211B', 100: '#16211B', 200: '#243029', 300: '#38463D', 400: '#6B7268',
          500: '#6B7268', 600: '#8A8F86', 700: '#C9C4B4', 800: '#E3DFD3', 900: '#FFFFFF', 950: '#FBFAF6',
        },
        gray: {
          50: '#16211B', 100: '#16211B', 200: '#243029', 300: '#38463D', 400: '#6B7268',
          500: '#6B7268', 600: '#8A8F86', 700: '#C9C4B4', 800: '#E3DFD3', 900: '#FFFFFF', 950: '#FBFAF6',
        },
        blue: { 200: '#1E4D39', 300: '#2E6B4F', 400: '#1E4D39', 500: '#1E4D39', 600: '#1E4D39', 700: '#163A2B', 900: '#EAF0EA', 950: '#EAF0EA' },
        indigo: { 200: '#1E4D39', 400: '#1E4D39', 500: '#1E4D39', 600: '#163A2B', 950: '#EAF0EA' },
        emerald: { 50: '#1E4D39', 200: '#1E4D39', 300: '#2E6B4F', 400: '#1E4D39', 500: '#2E6B4F', 600: '#1E4D39', 700: '#1E4D39', 800: '#163A2B', 900: '#EAF0EA', 950: '#EAF0EA' },
        amber: { 50: '#8A5A12', 200: '#8A5A12', 300: '#8A5A12', 400: '#B4791F', 500: '#E8A33B', 600: '#C98526', 700: '#8A5A12', 900: '#FBF1DF', 950: '#FBF1DF' },
        rose: { 50: '#A6402D', 200: '#A6402D', 300: '#8E3A28', 400: '#A6402D', 500: '#B4442F', 600: '#8E3A28', 900: '#F8EAE6', 950: '#F8EAE6' },
        red: { 50: '#A6402D', 200: '#A6402D', 300: '#8E3A28', 400: '#A6402D', 500: '#B4442F', 600: '#8E3A28', 900: '#F8EAE6', 950: '#F8EAE6' },
        purple: { 200: '#3B4A41', 300: '#5A665C', 400: '#4A5A50', 500: '#3B4A41', 600: '#2C3A32', 900: '#F1EFE7', 950: '#F1EFE7' },
        violet: { 200: '#3B4A41', 400: '#4A5A50', 500: '#3B4A41', 950: '#F1EFE7' },
        cyan: { 200: '#1E4D39', 300: '#2E6B4F', 400: '#2E6B4F', 500: '#1E4D39', 950: '#EAF0EA' },
        sky: { 200: '#1E4D39', 400: '#2E6B4F', 500: '#1E4D39', 950: '#EAF0EA' },
        teal: { 200: '#1E4D39', 400: '#2E6B4F', 500: '#1E4D39', 950: '#EAF0EA' },
      },
      borderRadius: { xl: '10px', '2xl': '12px', '3xl': '14px' },
      boxShadow: {
        none: 'none',
        card: '0 1px 2px rgba(22, 33, 27, 0.04)',
        'glow-blue': 'none', 'glow-saffron': 'none', 'glow-emerald': 'none', 'glow-card': 'none',
      },
      fontFamily: {
        sans: ['Inter', 'ui-sans-serif', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'Helvetica', 'Arial', 'sans-serif'],
        mono: ['ui-monospace', 'SFMono-Regular', 'Menlo', 'Consolas', 'monospace'],
      },
    },
  },
  plugins: [],
};
