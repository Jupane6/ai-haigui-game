/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        'bg-deep': '#050508',
        'bg-base': '#0a0a0f',
        'bg-card': 'rgba(255,255,255,0.04)',
        'accent-gold': '#c9a84c',
        'accent-teal': '#2dd4bf',
        'accent-red': '#f87171',
        'text-primary': '#f0ece4',
        'text-secondary': 'rgba(240,236,228,0.55)',
        'text-muted': 'rgba(240,236,228,0.30)',
      },
      fontFamily: {
        display: ['"Noto Serif SC"', 'serif'],
        body: ['"Noto Sans SC"', 'sans-serif'],
      },
      borderRadius: {
        sm: '4px',
        md: '8px',
        lg: '12px',
      },
    },
  },
  plugins: [],
}
