/** @type {import('tailwindcss').Config} */

export default {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        'board-bg': '#0f0f1a',
        'card-bg': '#1a1a2e',
        'card-hover': '#252545',
        'neon-purple': '#9d4edd',
        'neon-cyan': '#00f5d4',
        'neon-pink': '#ff006e',
        'status-green': '#00e676',
        'status-orange': '#ff9100',
        'status-red': '#ff5252',
        'status-blue': '#448aff',
        'text-primary': '#f0f0f5',
        'text-secondary': '#a0a0b8',
        'text-muted': '#6b6b8a',
        'border-color': '#2d2d4a',
      },
      fontFamily: {
        display: ['Orbitron', 'sans-serif'],
        body: ['"Noto Sans SC"', 'sans-serif'],
      },
      boxShadow: {
        'glow-purple': '0 0 20px rgba(157, 78, 221, 0.4)',
        'glow-cyan': '0 0 20px rgba(0, 245, 212, 0.4)',
        'glow-green': '0 0 15px rgba(0, 230, 118, 0.3)',
        'glow-orange': '0 0 15px rgba(255, 145, 0, 0.3)',
        'glow-red': '0 0 15px rgba(255, 82, 82, 0.3)',
        'card': '0 4px 20px rgba(0, 0, 0, 0.3)',
      },
      animation: {
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'glow': 'glow 2s ease-in-out infinite alternate',
        'float': 'float 3s ease-in-out infinite',
        'slide-up': 'slideUp 0.5s ease-out forwards',
      },
      keyframes: {
        glow: {
          '0%': { boxShadow: '0 0 5px rgba(157, 78, 221, 0.5)' },
          '100%': { boxShadow: '0 0 20px rgba(157, 78, 221, 0.8), 0 0 30px rgba(0, 245, 212, 0.4)' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-5px)' },
        },
        slideUp: {
          '0%': { opacity: '0', transform: 'translateY(20px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
      },
    },
  },
  plugins: [],
};
