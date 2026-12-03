/**
 * Design Tokens for SRI GANESH JEWELLERY (Warm Beige & Black Theme)
 */

export const tokens = {
  colors: {
    bg: {
      primary: '#F5EFE6',       // Classic warm beige canvas
      surface: '#EFE6D5',       // Warm parchment surface
      card: '#FAF6EE',          // Soft cream-beige card surface
      cardHover: '#E5D8C3',     // Elevated beige hover state
      banner: '#EFE6D5',        // Swarna Sanchay container background
      input: '#FAF6EE',         // Form inputs and search fields
    },
    border: {
      subtle: '#DDD0BC',        // Subtle section and divider borders
      hairline: '#D2C3AB',      // Card and container hairline borders
      gold: '#B89F72',          // Active / highlighted border
      goldBright: '#8A6D3B',    // Primary accent border
      goldHover: '#6E5325',     // Hover state accent border
    },
    gold: {
      primary: '#D4AF37',
      bright: '#E5B544',
      light: '#F3C658',
      dark: '#8C6C2B',
      muted: '#A08040',
      gradient: 'linear-gradient(135deg, #F5E6C8 0%, #E5C88D 50%, #D4AF37 100%)',
      gradientDark: 'linear-gradient(180deg, #FAF6EE 0%, #EFE6D5 100%)',
    },
    text: {
      primary: '#000000',
      secondary: '#000000',
      muted: '#000000',
      gold: '#000000',
      dark: '#000000',
    },
    accent: {
      greenGain: '#000000',
      greenGainBg: '#E6EFE4',
      redLoss: '#000000',
      badgeRed: '#F4E2E2',
      badgeAmber: '#EFE4CE',
      badgeTeal: '#E6EFE4',
      badgeOrange: '#EFE4CE',
      badgeGold: '#EFE4CE',
    }
  },
  typography: {
    fontSerif: '"Cinzel", "Playfair Display", "Cormorant Garamond", Georgia, serif',
    fontSans: '"Plus Jakarta Sans", "Inter", -apple-system, BlinkMacSystemFont, sans-serif',
    letterSpacing: {
      tighter: '-0.02em',
      normal: '0em',
      wide: '0.05em',
      wider: '0.1em',
      widest: '0.18em',
    }
  },
  radii: {
    none: '0px',
    xs: '2px',
    sm: '4px',
    md: '6px',
    lg: '8px',
    xl: '12px',
    full: '9999px',
  },
  shadows: {
    card: '0 4px 16px -2px rgba(60, 44, 22, 0.12)',
    cardHover: '0 8px 24px -4px rgba(60, 44, 22, 0.18)',
    goldGlow: '0 0 18px rgba(138, 109, 59, 0.25)',
    buttonHover: '0 0 12px rgba(138, 109, 59, 0.25)',
  }
} as const;
