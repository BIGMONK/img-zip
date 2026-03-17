import type { Config } from 'tailwindcss'
import animate from 'tailwindcss-animate'

export default {
  content: ['./index.html', './src/**/*.{vue,ts,tsx}'],
  theme: {
    extend: {
      colors: {
        background: 'hsl(var(--background))',
        foreground: 'hsl(var(--foreground))',
        card: 'hsl(var(--card))',
        'card-foreground': 'hsl(var(--card-foreground))',
        line: 'hsl(var(--line))',
        primary: {
          DEFAULT: '#6D5EF7',
          soft: '#3B82F6',
          glow: '#22D3EE',
        },
        success: '#22C55E',
        warning: '#F59E0B',
        danger: '#EF4444',
      },
      boxShadow: {
        glass: '0 20px 60px rgba(15, 23, 42, 0.35)',
        neon: '0 0 0 1px rgba(148, 163, 184, 0.18), 0 20px 80px rgba(59, 130, 246, 0.25)',
      },
      backgroundImage: {
        aurora:
          'radial-gradient(circle at top left, rgba(109,94,247,0.35), transparent 36%), radial-gradient(circle at top right, rgba(34,211,238,0.28), transparent 30%), linear-gradient(135deg, rgba(11,16,32,0.98), rgba(19,26,46,0.92))',
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-8px)' },
        },
        pulseGlow: {
          '0%, 100%': { boxShadow: '0 0 0 0 rgba(59, 130, 246, 0.2)' },
          '50%': { boxShadow: '0 0 0 10px rgba(59, 130, 246, 0)' },
        },
      },
      animation: {
        float: 'float 6s ease-in-out infinite',
        'pulse-glow': 'pulseGlow 2.8s ease-in-out infinite',
      },
      fontFamily: {
        sans: ['PingFang SC', 'Inter', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [animate],
} satisfies Config
