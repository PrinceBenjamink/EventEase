/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          dark: '#2C3531',       // Charcoal Slate Green
          teal: '#116466',       // Deep Brand Teal
          tealDark: '#0b4748',   // Deeper Teal for hover/active
          tealLight: '#187e81',  // Lighter Teal
          sand: '#D9B08C',       // Warm Sand / Accent
          sandLight: '#f6ecdf',  // Soft sand surface
          peach: '#FFCB9A',      // Warm Peach
          peachLight: '#fff2e5', // Soft peach highlight
          mint: '#D1E8E2',       // Soft Mint Surface
          mintLight: '#eef8f5',  // Very pale mint for card backgrounds
          mintSoft: '#e1f1ec',   // Soft mint border/pill
        },
        slate: {
          850: '#172033',
        }
      },
      fontFamily: {
        sans: ['Plus Jakarta Sans', 'Inter', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        'subtle': '0 1px 2px 0 rgba(0, 0, 0, 0.04), 0 1px 3px 0 rgba(0, 0, 0, 0.06)',
        'card': '0 4px 6px -1px rgba(17, 100, 102, 0.05), 0 2px 4px -2px rgba(17, 100, 102, 0.05)',
        'elevated': '0 10px 25px -3px rgba(44, 53, 49, 0.08), 0 4px 6px -4px rgba(44, 53, 49, 0.04)',
      }
    },
  },
  plugins: [],
}
