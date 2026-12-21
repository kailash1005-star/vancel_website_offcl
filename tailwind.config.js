/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  // Kokonut UI ships dark: styles. <html> carries class="dark", so key dark mode to an
  // opt-in attribute instead; nothing sets it, so those components stay light.
  darkMode: ['selector', '[data-kokonut-theme="dark"]'],
  theme: {
    extend: {
      colors: {
        obsidian: '#06070A',
        elevated: '#0C0E14',
        surface: '#12151E',
        alabaster: '#F4F5F7',
        ink: '#090B10',
        cobalt: {
          DEFAULT: '#2563EB',
          light: '#3B82F6',
          soft: '#60A5FA',
        },
        emerald: {
          verified: '#10B981',
        },
      },
      fontFamily: {
        display: ['"Space Grotesk"', '"Archivo"', 'system-ui', 'sans-serif'],
        serif: ['"Instrument Serif"', 'Georgia', 'serif'],
        sans: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
      },
      maxWidth: {
        site: '1360px',
      },
      transitionTimingFunction: {
        expo: 'cubic-bezier(0.16, 1, 0.3, 1)',
      },
    },
  },
  plugins: [],
};

