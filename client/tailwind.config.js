/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        aura: {
          canvas: '#f8fbff',
          surface: '#ffffff',
          subtle: '#f1f6fd',
          border: '#dce7f5',
          ink: '#0f172a',
          muted: '#475569',
          cyan: '#06b6d4',
          mint: '#10b981',
          violet: '#7c3aed',
          coral: '#f43f5e',
          amber: '#f59e0b',
        },
        saans: {
          dark: '#080c0e',
          surface: '#11181c',
          card: '#162024',
          border: '#223238',
          grey: '#64748b',
          teal: '#0d9488',
          tealLight: '#14b8a6',
          green: '#10b981',
          greenLight: '#34d399',
          alertRed: '#ef4444',
          alertAmber: '#f59e0b',
        }
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'system-ui', '-apple-system', 'sans-serif'],
        display: ['Outfit', '"Plus Jakarta Sans"', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'monospace'],
      },
      animation: {
        'pulse-subtle': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'float': 'float 6s ease-in-out infinite',
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-6px)' },
        }
      }
    },
  },
  plugins: [],
};
