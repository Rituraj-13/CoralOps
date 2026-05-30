import type { Config } from 'tailwindcss'

const config: Config = {
  darkMode: 'class',
  content: [
    './index.html',
    './src/**/*.{ts,tsx,js,jsx}',
  ],
  theme: {
    extend: {
      colors: {
        // ── Page structure ──────────────────────────────────────────────────
        background:  '#191919',   
        surface:     '#212121',   
        surface2:    '#2A2A2A',   
        border:      '#3A3A3A',   
        'border-focus': '#666666', 

        // ── Verdict colors (Muted for premium aesthetic) ─────────────────────
        safe:            '#73A981',   
        'safe-muted':    '#1A3021',   
        warn:            '#C69B60',   
        'warn-muted':    '#3B2B16',   
        partial:         '#6085C6',   
        'partial-muted': '#16233B',   
        block:           '#C66060',   
        'block-muted':   '#3B1616',   

        // ── Source brand colors (Kept relatively intact but slightly muted) ───
        'ld-purple':     '#5A6EDC',   
        'gh-white':      '#D4D4D4',   
        'pd-green':      '#2E9E4B',   
        'sentry-purple': '#9E86D2',   

        // ── Text ────────────────────────────────────────────────────────────
        text:            '#F0F0F0',   
        'text-muted':    '#9E9E9E',   
        'text-dim':      '#666666',   

        // ── Accent (Replaces bright indigo with a premium soft white/slate) ──
        indigo:          '#E5E5E5',
        'indigo-hover':  '#FFFFFF',
      },
      fontFamily: {
        sans:  ['"PT Sans"', 'sans-serif'],
        mono:  ['JetBrains Mono', 'Menlo', 'Monaco', 'monospace'],
      },
      borderRadius: {
        xl:    '0.75rem',
        '2xl': '1rem',
      },
      animation: {
        'ring-fill': 'ringFill 800ms ease-out forwards',
        'pulse-slow': 'pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'spin-slow': 'spin 2s linear infinite',
        'fade-in': 'fadeIn 300ms ease-out',
        'slide-up': 'slideUp 300ms ease-out',
      },
      keyframes: {
        ringFill: {
          '0%':   { strokeDashoffset: '283' },
          '100%': { strokeDashoffset: 'var(--ring-offset)' },
        },
        fadeIn: {
          '0%':   { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%':   { opacity: '0', transform: 'translateY(8px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
      },
    },
  },
  plugins: [],
}

export default config
