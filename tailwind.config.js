/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        gold: {
          50: '#FBF8EF',
          100: '#F5EED6',
          200: '#EBDCAE',
          300: '#DFC681',
          400: '#D4AF37', // Brand Primary
          500: '#E5B544', // Brand Bright Button
          600: '#B88B24',
          700: '#8E6719',
          800: '#644712',
          900: '#3D2A0B',
          950: '#261805',
        },
        obsidian: {
          950: '#F5EFE6', // Main Beige Canvas
          900: '#FAF6EE', // Surface
          850: '#EFE6D5', // Card Surface
          800: '#E5D8C3', // Hover Surface
          750: '#DDD0BC', // Borders
          700: '#D2C3AB', // Distinct Borders
        }
      },
      fontFamily: {
        serif: ['Cinzel', 'Playfair Display', 'Cormorant Garamond', 'Georgia', 'serif'],
        sans: ['Plus Jakarta Sans', 'Inter', 'sans-serif'],
      },
      letterSpacing: {
        royal: '0.18em',
        eyebrow: '0.22em',
      },
      boxShadow: {
        'gold-glow': '0 0 20px rgba(138, 109, 59, 0.2)',
        'gold-glow-lg': '0 0 30px rgba(138, 109, 59, 0.3)',
        'luxury-card': '0 10px 28px -10px rgba(60, 44, 22, 0.14), 0 0 1px 1px rgba(138, 109, 59, 0.2)',
      },
      backgroundImage: {
        'gold-metallic': 'linear-gradient(135deg, #F5E6C8 0%, #E5C88D 50%, #D4AF37 100%)',
        'gold-sheen': 'linear-gradient(90deg, #E5D8C3 0%, #FAF6EE 50%, #E5D8C3 100%)',
        'card-gradient': 'linear-gradient(180deg, rgba(250, 246, 238, 0.98) 0%, rgba(239, 230, 213, 0.98) 100%)',
      }
    },
  },
  plugins: [],
}
