/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './src/**/*.{html,ts}',
  ],
  theme: {
    extend: {
      colors: {
        positive: {
          50: '#f0fdf4',
          500: '#22c55e',
          700: '#15803d',
        },
        negative: {
          50: '#fef2f2',
          500: '#ef4444',
          700: '#b91c1c',
        },
        neutral: {
          50: '#f8fafc',
          500: '#64748b',
          700: '#334155',
        },
        mixed: {
          50: '#fefce8',
          500: '#eab308',
          700: '#a16207',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        card: '0 1px 3px 0 rgb(0 0 0 / 0.1), 0 1px 2px -1px rgb(0 0 0 / 0.1)',
        'card-hover': '0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1)',
      },
    },
  },
  plugins: [],
  // Ensure Tailwind does not conflict with Angular Material
  corePlugins: {
    preflight: false,
  },
};
