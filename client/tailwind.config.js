/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        vettora: {
          navy: 'var(--vettora-navy)',
          violet: 'var(--vettora-violet)',
          'violet-hover': 'var(--vettora-violet-hover)',
          lavender: 'var(--vettora-lavender)',
          white: 'var(--vettora-white)',
          surface: 'var(--vettora-surface)',
          slate: 'var(--vettora-slate)',
          border: 'var(--vettora-border)',
          success: 'var(--vettora-success)',
          warning: 'var(--vettora-warning)',
          error: 'var(--vettora-error)',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
        display: ['Manrope', 'Inter', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        card: '0 1px 2px 0 rgba(16, 24, 39, 0.04)',
        'card-hover': '0 4px 12px -2px rgba(16, 24, 39, 0.06), 0 1px 3px 0 rgba(16, 24, 39, 0.04)',
        modal: '0 20px 45px -12px rgba(16, 24, 39, 0.16)',
      },
      borderRadius: {
        xl: '0.875rem',
      },
    },
  },
  plugins: [],
};
