/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      colors: {
        background: '#070b14',
        card: '#111827',
        border: '#1f2937',
        primary: {
          DEFAULT: '#ff7a1a',
          hover: '#ff8c33',
        },
        sidebar: '#111827',
        secondary: '#1f2937',
        'secondary-hover': '#2a3547',
        foreground: '#ffffff',
        secondaryText: '#9ca3af',
        muted: '#6b7280',
        'body-text': '#cbd5e1',
        destructive: '#ef4444',
      },
      borderRadius: {
        lg: '12px',
        DEFAULT: '8px',
      },
      boxShadow: {
        soft: '0 4px 24px -4px rgba(0,0,0,0.4), 0 2px 8px -2px rgba(0,0,0,0.3)',
      },
      fontSize: {
        'page-title': ['40px', '1.1'],
        'hero-title': ['64px', '1.0'],
      }
    },
  },
  plugins: [],
}
