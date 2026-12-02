/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        hero: '#434b4d',
        surface: '#b4ede7',
        brand: {
          DEFAULT: '#14b5a5',
          mist: '#b4ede7',
          deep: '#1b7068',
          slate: '#8cb8bf',
        },
        ink: {
          DEFAULT: '#0f2322',
          soft: '#1b3533',
          charcoal: '#434b4d',
        },
      },
      fontFamily: {
        sans: ['Inter', 'Segoe UI', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['JetBrains Mono', 'Cascadia Code', 'ui-monospace', 'monospace'],
      },
      boxShadow: {
        soft: '0 24px 60px -30px rgba(15, 35, 34, 0.28)',
        card: '0 20px 50px -24px rgba(15, 35, 34, 0.25)',
      },
      maxWidth: {
        shell: '78rem',
      },
    },
  },
  plugins: [],
};
