/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        /* ── Dark act (Hero / Contact / Footer / modals) ──
           "Warm Obsidian" surfaces: they ground the bookend sections and the
           full-screen case-study dialog. */
        'bg-primary': '#0d0d0c',
        'bg-surface': '#141412',
        'bg-surface-alt': '#1c1b18',

        /* ── Light act (Projects / Skills / Experience) ──
           Warm-white editorial canvas that fills the middle of the page. */
        'canvas-white': '#f8f8f6',
        'canvas-alt': '#f2f0e8',
        ink: '#111110',
        'ink-heading': '#0a0a0a',
        'ink-body': '#525049',
        'border-warm': '#e3e1d8',
        'border-warm-soft': '#dedcd2',

        /* ── Shared accent + dark text tokens ── */
        'accent-primary': '#E8613A',
        'accent-soft': 'rgba(232, 97, 58, 0.12)',
        border: 'rgba(255, 255, 255, 0.08)',
        'text-heading': '#f4f0e8',
        'text-body': 'rgba(244, 240, 232, 0.7)',
      },
      keyframes: {
        shine: {
          '0%': { backgroundPosition: '200% 0' },
          '100%': { backgroundPosition: '-200% 0' },
        },
      },
      animation: {
        shine: 'shine 4s linear infinite',
      },
      fontFamily: {
        sans: ['Onest', 'system-ui', '-apple-system', 'sans-serif'],
        display: ['Syne', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
