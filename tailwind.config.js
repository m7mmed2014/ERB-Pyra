/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './pages/**/*.{js,jsx,ts,tsx}',
    './components/**/*.{js,jsx,ts,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        dark: {
          bg: '#f8fafc',
          surface: '#f1f5f9',
          card: 'rgba(255, 255, 255, 0.85)',
          border: 'rgba(226, 232, 240, 0.8)',
        },
        ai: {
          neonBlue: '#ea580c',   // Orange-600 — primary brand
          neonPurple: '#f97316', // Orange-500 — secondary accent
          glow: 'rgba(234, 88, 12, 0.35)'
        }
      },
      backgroundImage: {
        'gradient-radial': 'radial-gradient(var(--tw-gradient-stops))',
        'ai-gradient': 'linear-gradient(135deg, #ea580c, #f97316, #ffb703)',
      },
      keyframes: {
        shimmer: {
          '0%': { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        },
        'shimmer-fast': {
          '0%': { transform: 'translateX(-100%)' },
          '100%': { transform: 'translateX(100%)' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-6px)' },
        },
        'pulse-glow': {
          '0%, 100%': { opacity: '0.3', filter: 'blur(10px)', transform: 'scale(1)' },
          '50%': { opacity: '0.6', filter: 'blur(20px)', transform: 'scale(1.05)' },
        },
        'pulse-border': {
          '0%, 100%': { borderColor: 'rgba(234, 88, 12, 0.2)' },
          '50%': { borderColor: 'rgba(234, 88, 12, 0.5)' },
        },
        'slide-in': {
          '0%': { opacity: '0', transform: 'translateY(10px)' },
          '100%': { opacity: '1', transform: 'translateY(0px)' },
        },
      },
      animation: {
        shimmer: 'shimmer 2s linear infinite',
        'shimmer-fast': 'shimmer-fast 1.5s infinite',
        float: 'float 3s ease-in-out infinite',
        'pulse-glow': 'pulse-glow 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'pulse-border': 'pulse-border 2s ease-in-out infinite',
        'slide-in': 'slide-in 0.4s ease-out forwards',
      },
      boxShadow: {
        'neon': '0 0 0 2px rgba(234, 88, 12, 0.2), 0 4px 20px rgba(234, 88, 12, 0.08)',
        'neon-hover': '0 0 0 2px rgba(234, 88, 12, 0.3), 0 8px 30px rgba(234, 88, 12, 0.12)',
        'card': '0 1px 3px rgba(0,0,0,0.04), 0 4px 16px rgba(0,0,0,0.04)',
        'card-hover': '0 4px 24px rgba(0,0,0,0.08), 0 1px 4px rgba(0,0,0,0.04)',
      }
    },
  },
  plugins: [],
}
