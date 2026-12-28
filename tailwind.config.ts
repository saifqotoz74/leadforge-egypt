import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./src/**/*.{ts,tsx}'],
  future: {
    respectDefaultRingColorOpacity: true,
  },
  theme: {
    colors: {
      transparent: 'transparent',
      current: 'currentColor',
      canvas: 'var(--bg-canvas)',
      page: 'var(--bg-page)',
      surface: 'var(--bg-surface)',
      subtle: 'var(--bg-subtle)',
      glass: {
        DEFAULT: 'var(--glass-bg)',
        surface: 'var(--glass-surface)',
      },
      inverse: 'var(--bg-inverse)',
      overlay: 'var(--bg-overlay)',
      brand: {
        DEFAULT: 'var(--brand)',
        hover: 'var(--brand-hover)',
        pressed: 'var(--brand-pressed)',
        accent: 'var(--brand-accent)',
        deep: 'var(--brand-deep)',
        soft: 'var(--bg-brand-soft)',
        'soft-strong': 'var(--bg-brand-soft-strong)',
      },
      hot: {
        DEFAULT: 'var(--accent-hot)',
        soft: 'var(--accent-hot-soft)',
        border: 'var(--accent-hot-border)',
        fg: 'var(--accent-hot-fg)',
      },
      fg: {
        primary: 'var(--text-primary)',
        secondary: 'var(--text-secondary)',
        muted: 'var(--text-muted)',
        brand: 'var(--text-brand)',
        'on-brand': 'var(--text-on-brand)',
        inverse: 'var(--text-inverse)',
      },
      line: {
        DEFAULT: 'var(--border-default)',
        strong: 'var(--border-strong)',
        brand: 'var(--border-brand)',
      },
      warning: {
        bg: 'var(--warning-bg)',
        border: 'var(--warning-border)',
        text: 'var(--warning-text)',
        icon: 'var(--warning-icon)',
      },
      danger: {
        bg: 'var(--danger-bg)',
        border: 'var(--danger-border)',
        text: 'var(--danger-text)',
        icon: 'var(--danger-icon)',
        fill: 'var(--danger-fill)',
        'fill-hover': 'var(--danger-fill-hover)',
      },
      info: {
        bg: 'var(--info-bg)',
        border: 'var(--info-border)',
        text: 'var(--info-text)',
        icon: 'var(--info-icon)',
      },
      tier: {
        'cold-bg': 'var(--tier-cold-bg)',
        'cold-fg': 'var(--tier-cold-fg)',
        'warm-bg': 'var(--tier-warm-bg)',
        'warm-fg': 'var(--tier-warm-fg)',
        'hot-bg': 'var(--tier-hot-bg)',
        'hot-fg': 'var(--tier-hot-fg)',
        'premium-bg': 'var(--tier-premium-bg)',
        'premium-fg': 'var(--tier-premium-fg)',
      },
    },
    borderRadius: {
      none: '0px',
      full: '9999px',
      sm: '0.125rem',  // 2px
      md: '0.25rem',   // 4px — sharp architectural controls
      lg: '0.375rem',  // 6px — crisp cards
      xl: '0.5rem',    // 8px — major bento frames
      '2xl': '0.5rem', // 8px — capped for mature precision
    },
    boxShadow: {
      none: 'none',
      xs: 'var(--shadow-xs)',
      sm: 'var(--shadow-sm)',
      md: 'var(--shadow-md)',
      lg: 'var(--shadow-lg)',
      focus: 'var(--ring-focus)',
    },
    extend: {
      borderColor: {
        DEFAULT: 'var(--border-default)',
      },
      divideColor: {
        DEFAULT: 'var(--border-default)',
      },
      ringColor: {
        DEFAULT: 'var(--focus-ring)',
      },
      fontFamily: {
        sans: ['var(--font-sans)', 'Alexandria', 'system-ui', 'sans-serif'],
        mono: ['var(--font-mono)', 'IBM Plex Mono', 'monospace'],
      },
      fontSize: {
        display: ['clamp(2.25rem, 1.5rem + 2.8vw, 4rem)', { lineHeight: '1.15', fontWeight: '700' }],
        h1: ['clamp(1.75rem, 1.35rem + 1.4vw, 2.25rem)', { lineHeight: '1.25', fontWeight: '700' }],
        h2: ['1.5rem', { lineHeight: '1.35', fontWeight: '600' }],
        h3: ['1.25rem', { lineHeight: '1.4', fontWeight: '600' }],
        h4: ['1.125rem', { lineHeight: '1.45', fontWeight: '600' }],
        'body-lg': ['1.125rem', { lineHeight: '1.75' }],
        body: ['var(--text-body-size)', { lineHeight: '1.7' }],
        'body-sm': ['0.875rem', { lineHeight: '1.65' }],
        label: ['0.875rem', { lineHeight: '1.4', fontWeight: '500' }],
        caption: ['0.75rem', { lineHeight: '1.5' }],
      },
      height: {
        control: 'var(--control-h)',
        row: 'var(--row-h)',
        nav: 'var(--nav-item-h)',
      },
      padding: {
        card: 'var(--card-pad)',
      },
      transitionDuration: {
        fast: '120ms',
        DEFAULT: '200ms',
        slow: '320ms',
      },
      transitionTimingFunction: {
        DEFAULT: 'cubic-bezier(0.2, 0, 0, 1)',
        out: 'cubic-bezier(0.16, 1, 0.3, 1)',
      },
      zIndex: {
        sticky: '10',
        dropdown: '20',
        drawer: '30',
        dialog: '40',
        toast: '50',
        tooltip: '60',
      },
      maxWidth: {
        public: '75rem',
        app: '80rem',
        reading: '45rem',
        auth: '27.5rem',
        onboarding: '35rem',
        form: '30rem',
        dialogSm: '27.5rem',
        dialogMd: '35rem',
        dialogLg: '45rem',
        drawer: '30rem',
        toast: '26.25rem',
        popover: '20rem',
        filter: '20rem',
        search: '17.5rem',
      },
      minWidth: {
        search: '17.5rem',
      },
      width: {
        column: '18.75rem',
        drawer: '30rem',
        sidebar: '16rem',
      },
    },
  },
  plugins: [],
};

export default config;
