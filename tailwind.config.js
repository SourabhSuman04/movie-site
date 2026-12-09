/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/**/*.{html,ts}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'system-ui', '-apple-system', 'sans-serif'],
        display: ['"Outfit"', '"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
      },
      colors: {
        cinema: {
          void: '#07080d',
          elevated: '#0e1018',
          surface: '#151824',
          card: '#121520',
          accent: '#e50914',
          accentHover: '#f6121d',
          gold: '#f5c518',
          cyan: '#22d3ee',
        },
      },
      boxShadow: {
        'cinema-card': '0 14px 36px -12px rgba(0, 0, 0, 0.85)',
        'cinema-glow': '0 0 30px rgba(229, 9, 20, 0.35)',
        'cinema-glass': '0 8px 32px rgba(0, 0, 0, 0.55)',
      },
      keyframes: {
        fadeUp: {
          '0%': { opacity: '0', transform: 'translateY(16px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        shimmer: {
          '0%': { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        },
      },
      animation: {
        'fade-up': 'fadeUp 0.55s cubic-bezier(0.22, 1, 0.36, 1) both',
        'fade-in': 'fadeIn 0.4s ease-out both',
        'shimmer': 'shimmer 1.8s linear infinite',
      },
    },
  },
  plugins: [],
};
