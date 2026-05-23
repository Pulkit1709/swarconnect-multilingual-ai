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
        brand: {
          dark: '#020617', // Slate 950
          darker: '#090d1f', // Dark deep night
          card: 'rgba(15, 23, 42, 0.45)', // Glass slate 900
          accent: '#00F2FE', // Electric Cyan
          secondary: '#FF6B6B', // Neon Coral
          coral: '#FF6B6B',
          cyan: '#00F2FE',
          glow: 'rgba(0, 242, 254, 0.15)',
        }
      },
      fontFamily: {
        sans: ['Outfit', 'Inter', 'system-ui', 'sans-serif'],
      },
      animation: {
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'glow-pulse': 'glowPulse 2s infinite ease-in-out',
        'wave-bars': 'waveBounce 1.2s ease-in-out infinite',
      },
      keyframes: {
        glowPulse: {
          '0%, 100%': { boxShadow: '0 0 15px rgba(0, 242, 254, 0.3), 0 0 30px rgba(0, 242, 254, 0.1)' },
          '50%': { boxShadow: '0 0 30px rgba(0, 242, 254, 0.6), 0 0 50px rgba(0, 242, 254, 0.3)' },
        },
        waveBounce: {
          '0%, 100%': { transform: 'scaleY(0.3)' },
          '50%': { transform: 'scaleY(1)' },
        }
      },
      backdropBlur: {
        xs: '2px',
      }
    },
  },
  plugins: [],
}
