import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';

interface FloatingPiece {
  id: string;
  top?: string;
  bottom?: string;
  left?: string;
  right?: string;
  size: number;
  duration: number;
  delay: number;
  rotateRange: [number, number];
  yRange: [number, number];
  kind: 'bangle' | 'ring' | 'necklace' | 'jhumka' | 'coin' | 'diamond';
}

const FLOATING_PIECES: FloatingPiece[] = [
  {
    id: 'bangle-top-left',
    top: '8%',
    left: '6%',
    size: 86,
    duration: 7.5,
    delay: 0,
    rotateRange: [-8, 8],
    yRange: [-10, 10],
    kind: 'bangle'
  },
  {
    id: 'necklace-top-right',
    top: '10%',
    right: '7%',
    size: 94,
    duration: 8.5,
    delay: 0.4,
    rotateRange: [-5, 6],
    yRange: [-12, 8],
    kind: 'necklace'
  },
  {
    id: 'ring-mid-left',
    top: '46%',
    left: '4%',
    size: 68,
    duration: 6.8,
    delay: 0.8,
    rotateRange: [-12, 10],
    yRange: [-8, 12],
    kind: 'ring'
  },
  {
    id: 'jhumka-mid-right',
    top: '48%',
    right: '5%',
    size: 74,
    duration: 7.2,
    delay: 0.2,
    rotateRange: [-7, 7],
    yRange: [-10, 10],
    kind: 'jhumka'
  },
  {
    id: 'coin-bottom-left',
    bottom: '9%',
    left: '9%',
    size: 64,
    duration: 8,
    delay: 0.6,
    rotateRange: [-10, 10],
    yRange: [-9, 9],
    kind: 'coin'
  },
  {
    id: 'diamond-bottom-right',
    bottom: '11%',
    right: '10%',
    size: 62,
    duration: 6.4,
    delay: 0.3,
    rotateRange: [-15, 15],
    yRange: [-11, 9],
    kind: 'diamond'
  }
];

const SPARKLE_POSITIONS = [
  { top: '18%', left: '24%', delay: 0, duration: 3.2 },
  { top: '26%', right: '22%', delay: 0.9, duration: 3.6 },
  { top: '68%', left: '20%', delay: 1.4, duration: 3.0 },
  { bottom: '22%', right: '24%', delay: 0.5, duration: 3.8 },
  { top: '38%', left: '16%', delay: 1.9, duration: 2.9 },
  { top: '34%', right: '16%', delay: 1.1, duration: 3.4 }
];

const JewelleryMotifSvg: React.FC<{ kind: FloatingPiece['kind']; size: number }> = ({ kind, size }) => {
  const stroke = '#9E7B35';
  const fillSoft = 'rgba(212, 175, 55, 0.16)';

  switch (kind) {
    case 'bangle':
      return (
        <svg width={size} height={size} viewBox="0 0 80 80" fill="none" aria-hidden="true">
          <circle cx="40" cy="40" r="28" stroke={stroke} strokeWidth="4.5" fill={fillSoft} />
          <circle cx="40" cy="40" r="21" stroke="#D4AF37" strokeWidth="1.5" strokeDasharray="3 4" />
          {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => {
            const rad = (deg * Math.PI) / 180;
            const x = 40 + Math.cos(rad) * 28;
            const y = 40 + Math.sin(rad) * 28;
            return <circle key={deg} cx={x} cy={y} r="2.2" fill="#D4AF37" stroke={stroke} strokeWidth="0.8" />;
          })}
        </svg>
      );

    case 'ring':
      return (
        <svg width={size} height={size} viewBox="0 0 80 80" fill="none" aria-hidden="true">
          <polygon points="40,10 52,22 40,32 28,22" fill="rgba(229,181,68,0.35)" stroke={stroke} strokeWidth="2" />
          <line x1="28" y1="22" x2="52" y2="22" stroke={stroke} strokeWidth="1.2" />
          <circle cx="40" cy="48" r="19" stroke={stroke} strokeWidth="4" fill={fillSoft} />
          <circle cx="40" cy="48" r="13.5" stroke="#D4AF37" strokeWidth="1" />
        </svg>
      );

    case 'necklace':
      return (
        <svg width={size} height={size} viewBox="0 0 80 80" fill="none" aria-hidden="true">
          <path d="M16 18 C22 52, 58 52, 64 18" stroke={stroke} strokeWidth="3.2" strokeLinecap="round" fill="none" />
          <path d="M22 21 C27 46, 53 46, 58 21" stroke="#D4AF37" strokeWidth="1.4" strokeDasharray="2 3" fill="none" />
          <circle cx="40" cy="52" r="7" fill={fillSoft} stroke={stroke} strokeWidth="2" />
          <circle cx="30" cy="47" r="3.2" fill="#D4AF37" stroke={stroke} strokeWidth="1" />
          <circle cx="50" cy="47" r="3.2" fill="#D4AF37" stroke={stroke} strokeWidth="1" />
          <path d="M40 59 L43 67 L40 71 L37 67 Z" fill="#E5B544" stroke={stroke} strokeWidth="1.2" />
        </svg>
      );

    case 'jhumka':
      return (
        <svg width={size} height={size} viewBox="0 0 80 80" fill="none" aria-hidden="true">
          <circle cx="40" cy="18" r="6" fill={fillSoft} stroke={stroke} strokeWidth="2" />
          <path d="M24 44 C24 28, 56 28, 56 44 Z" fill={fillSoft} stroke={stroke} strokeWidth="2.5" />
          <line x1="24" y1="44" x2="56" y2="44" stroke={stroke} strokeWidth="2" />
          {[28, 34, 40, 46, 52].map((x) => (
            <g key={x}>
              <line x1={x} y1="44" x2={x} y2="54" stroke={stroke} strokeWidth="1.3" />
              <circle cx={x} cy="56" r="2.2" fill="#E5B544" stroke={stroke} strokeWidth="0.9" />
            </g>
          ))}
        </svg>
      );

    case 'coin':
      return (
        <svg width={size} height={size} viewBox="0 0 80 80" fill="none" aria-hidden="true">
          <circle cx="40" cy="40" r="26" fill={fillSoft} stroke={stroke} strokeWidth="3" />
          <circle cx="40" cy="40" r="20" stroke="#D4AF37" strokeWidth="1.3" strokeDasharray="3 3" />
          <path d="M40 26 L44 36 L54 40 L44 44 L40 54 L36 44 L26 40 L36 36 Z" fill="rgba(229,181,68,0.4)" stroke={stroke} strokeWidth="1.4" />
        </svg>
      );

    case 'diamond':
      return (
        <svg width={size} height={size} viewBox="0 0 80 80" fill="none" aria-hidden="true">
          <polygon points="24,22 56,22 68,36 40,66 12,36" fill={fillSoft} stroke={stroke} strokeWidth="2.4" />
          <line x1="12" y1="36" x2="68" y2="36" stroke={stroke} strokeWidth="1.4" />
          <polyline points="24,22 32,36 40,66 48,36 56,22" stroke="#D4AF37" strokeWidth="1.3" fill="none" />
        </svg>
      );
  }
};

/** Ambient floating 22K gold & diamond jewellery motifs for auth & registration portals. */
export const JewelleryAuthBackdrop: React.FC = () => {
  const prefersReducedMotion = useReducedMotion();

  return (
    <div className="pointer-events-none fixed inset-0 overflow-hidden z-0" aria-hidden="true">
      {/* Subtle warm radial gold glows on the beige canvas */}
      <div className="absolute -top-24 -left-24 w-96 h-96 rounded-full bg-[#E5B544]/15 blur-3xl" />
      <div className="absolute -bottom-24 -right-24 w-96 h-96 rounded-full bg-[#D4AF37]/15 blur-3xl" />

      {/* Floating Jewellery Motifs */}
      {FLOATING_PIECES.map((piece) => (
        <motion.div
          key={piece.id}
          style={{
            position: 'absolute',
            top: piece.top,
            bottom: piece.bottom,
            left: piece.left,
            right: piece.right
          }}
          initial={{ opacity: 0.45, y: 0, rotate: 0 }}
          animate={
            prefersReducedMotion
              ? { opacity: 0.5 }
              : {
                  opacity: [0.45, 0.78, 0.45],
                  y: [piece.yRange[0], piece.yRange[1], piece.yRange[0]],
                  rotate: [piece.rotateRange[0], piece.rotateRange[1], piece.rotateRange[0]]
                }
          }
          transition={{
            duration: piece.duration,
            delay: piece.delay,
            repeat: Infinity,
            ease: 'easeInOut'
          }}
          className="hidden sm:block drop-shadow-[0_6px_14px_rgba(138,109,59,0.18)]"
        >
          <JewelleryMotifSvg kind={piece.kind} size={piece.size} />
        </motion.div>
      ))}

      {/* Twinkling Diamond Sparkles */}
      {SPARKLE_POSITIONS.map((sp, idx) => (
        <motion.div
          key={idx}
          style={{
            position: 'absolute',
            top: sp.top,
            bottom: sp.bottom,
            left: sp.left,
            right: sp.right
          }}
          animate={
            prefersReducedMotion
              ? { opacity: 0.45 }
              : {
                  opacity: [0.15, 0.85, 0.15],
                  scale: [0.75, 1.2, 0.75],
                  rotate: [0, 45, 0]
                }
          }
          transition={{
            duration: sp.duration,
            delay: sp.delay,
            repeat: Infinity,
            ease: 'easeInOut'
          }}
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
            <path
              d="M12 2L14.2 9.8L22 12L14.2 14.2L12 22L9.8 14.2L2 12L9.8 9.8L12 2Z"
              fill="#D4AF37"
              stroke="#8A6D3B"
              strokeWidth="1"
            />
          </svg>
        </motion.div>
      ))}
    </div>
  );
};

/** Rotating filigree halo around the portal crest icon. */
export const JewelleryCrestHalo: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const prefersReducedMotion = useReducedMotion();

  return (
    <div className="relative inline-flex items-center justify-center w-16 h-16 mb-1">
      <motion.svg
        width="64"
        height="64"
        viewBox="0 0 64 64"
        fill="none"
        className="absolute inset-0"
        animate={prefersReducedMotion ? undefined : { rotate: 360 }}
        transition={{ duration: 22, repeat: Infinity, ease: 'linear' }}
        aria-hidden="true"
      >
        <circle cx="32" cy="32" r="29" stroke="#B89F72" strokeWidth="1.2" strokeDasharray="4 4" />
        {[0, 90, 180, 270].map((deg) => {
          const rad = (deg * Math.PI) / 180;
          return (
            <circle
              key={deg}
              cx={32 + Math.cos(rad) * 29}
              cy={32 + Math.sin(rad) * 29}
              r="2.2"
              fill="#E5B544"
              stroke="#8A6D3B"
              strokeWidth="0.8"
            />
          );
        })}
      </motion.svg>
      <div className="relative z-10 inline-flex items-center justify-center w-12 h-12 rounded-full bg-[#E5D8C3] border border-[#8A6D3B] text-black shadow-gold-glow">
        {children}
      </div>
    </div>
  );
};

/** Top golden shimmer sweep bar inside auth/registration cards. */
export const JewelleryCardShimmer: React.FC = () => {
  const prefersReducedMotion = useReducedMotion();

  if (prefersReducedMotion) return null;

  return (
    <motion.div
      aria-hidden="true"
      className="pointer-events-none absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-transparent via-[#D4AF37] to-transparent"
      animate={{ x: ['-100%', '100%'] }}
      transition={{ duration: 3.4, repeat: Infinity, repeatDelay: 1.5, ease: 'easeInOut' }}
    />
  );
};
