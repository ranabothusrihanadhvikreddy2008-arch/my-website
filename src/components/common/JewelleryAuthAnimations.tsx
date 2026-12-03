import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ShieldCheck, Sparkles, Crown } from 'lucide-react';

interface ShowcasePiece {
  id: string;
  title: string;
  subtitle: string;
  purity: string;
  weight: string;
  kind: 'choker' | 'bangles' | 'diamondCrown';
}

const SHOWCASE_PIECES: ShowcasePiece[] = [
  {
    id: 'choker',
    title: 'Kemp Temple Lakshmi Choker',
    subtitle: 'Hand-embossed Nakshi gold & South Sea pearl drops',
    purity: '22K • BIS 916',
    weight: '48.5g Heritage Craft',
    kind: 'choker'
  },
  {
    id: 'bangles',
    title: 'Imperial Mayur Bridal Kadas',
    subtitle: 'Twin filigree peacock bangles in solid hallmarked gold',
    purity: '22K • HUID Certified',
    weight: '62.0g Royal Pair',
    kind: 'bangles'
  },
  {
    id: 'crown',
    title: 'Padmavati Polki & Diamond Suite',
    subtitle: 'Uncut Polki facets crowned with radiant gold aura',
    purity: '24K / 22K Atelier',
    weight: 'Custom Bridal Bespoke',
    kind: 'diamondCrown'
  }
];

const LARGE_ORBS = [
  { top: '-12%', left: '-8%', size: 440, duration: 36, direction: 1 },
  { bottom: '-14%', right: '-10%', size: 480, duration: 42, direction: -1 }
];

const RISING_SPARKLES = Array.from({ length: 18 }, (_, i) => ({
  id: i,
  left: `${5 + ((i * 5.3) % 90)}%`,
  size: 10 + (i % 4) * 5,
  duration: 5 + (i % 5) * 1.4,
  delay: (i % 6) * 0.65
}));

const HeroJewelleryArtwork: React.FC<{ kind: ShowcasePiece['kind'] }> = ({ kind }) => {
  const prefersReducedMotion = useReducedMotion();

  if (kind === 'choker') {
    return (
      <svg width="240" height="220" viewBox="0 0 240 220" fill="none" aria-hidden="true">
        <defs>
          <linearGradient id="goldChokerGrad" x1="20" y1="20" x2="220" y2="200" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#F5D37C" />
            <stop offset="50%" stopColor="#D4AF37" />
            <stop offset="100%" stopColor="#8A6D3B" />
          </linearGradient>
        </defs>
        {/* Outer collar chain */}
        <path
          d="M36 42 C52 142, 188 142, 204 42"
          stroke="url(#goldChokerGrad)"
          strokeWidth="12"
          strokeLinecap="round"
          fill="none"
        />
        <path
          d="M48 44 C62 128, 178 128, 192 44"
          stroke="#8A6D3B"
          strokeWidth="2.5"
          strokeDasharray="5 5"
          fill="none"
        />
        {/* Studded Kemp Ruby Medallions along collar */}
        {[0.18, 0.32, 0.5, 0.68, 0.82].map((t, idx) => {
          const x = 36 + t * 168;
          const y = 42 + Math.sin(t * Math.PI) * 82;
          return (
            <g key={idx}>
              <circle cx={x} cy={y} r={idx === 2 ? 18 : 11} fill="#F5E6C8" stroke="#8A6D3B" strokeWidth="2.5" />
              <circle cx={x} cy={y} r={idx === 2 ? 10 : 5.5} fill="#B91C1C" stroke="#8A6D3B" strokeWidth="1.5" />
            </g>
          );
        })}
        {/* Swinging center pendant & pearl drops */}
        <motion.g
          animate={prefersReducedMotion ? undefined : { rotate: [-4, 4, -4] }}
          transition={{ duration: 3.4, repeat: Infinity, ease: 'easeInOut' }}
          style={{ originX: '120px', originY: '124px' }}
        >
          <path d="M120 142 L134 166 L120 186 L106 166 Z" fill="url(#goldChokerGrad)" stroke="#8A6D3B" strokeWidth="2.5" />
          <circle cx="120" cy="164" r="6" fill="#B91C1C" stroke="#8A6D3B" strokeWidth="1.2" />
          <circle cx="120" cy="196" r="6.5" fill="#FAF6EE" stroke="#8A6D3B" strokeWidth="1.8" />
          <circle cx="96" cy="176" r="5" fill="#FAF6EE" stroke="#8A6D3B" strokeWidth="1.6" />
          <circle cx="144" cy="176" r="5" fill="#FAF6EE" stroke="#8A6D3B" strokeWidth="1.6" />
        </motion.g>
      </svg>
    );
  }

  if (kind === 'bangles') {
    return (
      <svg width="240" height="220" viewBox="0 0 240 220" fill="none" aria-hidden="true">
        <defs>
          <linearGradient id="goldBangleGrad" x1="20" y1="20" x2="220" y2="200" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#F5D37C" />
            <stop offset="50%" stopColor="#D4AF37" />
            <stop offset="100%" stopColor="#8A6D3B" />
          </linearGradient>
        </defs>
        {/* Left Bangle rotating gently */}
        <motion.g
          animate={prefersReducedMotion ? undefined : { rotate: [0, 360] }}
          transition={{ duration: 28, repeat: Infinity, ease: 'linear' }}
          style={{ originX: '96px', originY: '108px' }}
        >
          <circle cx="96" cy="108" r="58" stroke="url(#goldBangleGrad)" strokeWidth="14" fill="rgba(212,175,55,0.14)" />
          <circle cx="96" cy="108" r="46" stroke="#8A6D3B" strokeWidth="2" strokeDasharray="4 6" />
          {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => {
            const rad = (deg * Math.PI) / 180;
            return (
              <circle
                key={deg}
                cx={96 + Math.cos(rad) * 58}
                cy={108 + Math.sin(rad) * 58}
                r="4.5"
                fill="#FAF6EE"
                stroke="#8A6D3B"
                strokeWidth="1.5"
              />
            );
          })}
        </motion.g>
        {/* Right Interlocking Bangle */}
        <motion.g
          animate={prefersReducedMotion ? undefined : { rotate: [360, 0] }}
          transition={{ duration: 32, repeat: Infinity, ease: 'linear' }}
          style={{ originX: '148px', originY: '116px' }}
        >
          <circle cx="148" cy="116" r="54" stroke="url(#goldBangleGrad)" strokeWidth="13" fill="rgba(229,181,68,0.12)" />
          <circle cx="148" cy="116" r="43" stroke="#8A6D3B" strokeWidth="1.8" strokeDasharray="3 5" />
          {[0, 60, 120, 180, 240, 300].map((deg) => {
            const rad = (deg * Math.PI) / 180;
            return (
              <circle
                key={deg}
                cx={148 + Math.cos(rad) * 54}
                cy={116 + Math.sin(rad) * 54}
                r="4.5"
                fill="#B91C1C"
                stroke="#8A6D3B"
                strokeWidth="1.4"
              />
            );
          })}
        </motion.g>
      </svg>
    );
  }

  return (
    <svg width="240" height="220" viewBox="0 0 240 220" fill="none" aria-hidden="true">
      <defs>
        <linearGradient id="diamondGrad" x1="30" y1="20" x2="210" y2="200" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FAF6EE" />
          <stop offset="50%" stopColor="#F5D37C" />
          <stop offset="100%" stopColor="#D4AF37" />
        </linearGradient>
      </defs>
      {/* Pulsing Aura Rays */}
      <motion.g
        animate={prefersReducedMotion ? undefined : { scale: [0.94, 1.07, 0.94], opacity: [0.55, 0.95, 0.55] }}
        transition={{ duration: 3.2, repeat: Infinity, ease: 'easeInOut' }}
        style={{ originX: '120px', originY: '82px' }}
      >
        {[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map((deg) => {
          const rad = (deg * Math.PI) / 180;
          return (
            <line
              key={deg}
              x1={120 + Math.cos(rad) * 44}
              y1={82 + Math.sin(rad) * 44}
              x2={120 + Math.cos(rad) * 68}
              y2={82 + Math.sin(rad) * 68}
              stroke="#B89F72"
              strokeWidth="2"
              strokeLinecap="round"
            />
          );
        })}
      </motion.g>
      {/* Grand Polki Diamond */}
      <polygon
        points="82,48 158,48 186,82 120,148 54,82"
        fill="url(#diamondGrad)"
        stroke="#8A6D3B"
        strokeWidth="3.2"
      />
      <line x1="54" y1="82" x2="186" y2="82" stroke="#8A6D3B" strokeWidth="2" />
      <polyline points="82,48 98,82 120,148 142,82 158,48" stroke="#8A6D3B" strokeWidth="1.8" fill="none" />
      {/* Ring Shank */}
      <ellipse cx="120" cy="168" rx="48" ry="26" stroke="#D4AF37" strokeWidth="10" fill="none" />
      <ellipse cx="120" cy="168" rx="48" ry="26" stroke="#8A6D3B" strokeWidth="2" fill="none" />
    </svg>
  );
};

/** Full-screen grand animated jewellery backdrop with giant spinning temple mandalas & rising sparkles. */
export const JewelleryAuthBackdrop: React.FC = () => {
  const prefersReducedMotion = useReducedMotion();

  return (
    <div className="pointer-events-none fixed inset-0 overflow-hidden z-0" aria-hidden="true">
      {/* Warm luxury beige-gold ambient halos */}
      <motion.div
        animate={prefersReducedMotion ? undefined : { scale: [1, 1.15, 1], opacity: [0.35, 0.65, 0.35] }}
        transition={{ duration: 7, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute -top-32 -left-24 w-[480px] h-[480px] rounded-full bg-[#E5B544]/25 blur-3xl"
      />
      <motion.div
        animate={prefersReducedMotion ? undefined : { scale: [1.1, 0.95, 1.1], opacity: [0.3, 0.6, 0.3] }}
        transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute -bottom-32 -right-24 w-[520px] h-[520px] rounded-full bg-[#D4AF37]/25 blur-3xl"
      />

      {/* Giant Rotating Filigree Mandalas */}
      {LARGE_ORBS.map((orb, idx) => (
        <motion.svg
          key={idx}
          width={orb.size}
          height={orb.size}
          viewBox="0 0 200 200"
          fill="none"
          style={{
            position: 'absolute',
            top: orb.top,
            bottom: orb.bottom,
            left: orb.left,
            right: orb.right
          }}
          animate={prefersReducedMotion ? undefined : { rotate: 360 * orb.direction }}
          transition={{ duration: orb.duration, repeat: Infinity, ease: 'linear' }}
          className="opacity-35"
        >
          <circle cx="100" cy="100" r="94" stroke="#B89F72" strokeWidth="1.2" strokeDasharray="6 6" />
          <circle cx="100" cy="100" r="76" stroke="#D4AF37" strokeWidth="1.4" />
          <circle cx="100" cy="100" r="56" stroke="#8A6D3B" strokeWidth="1" strokeDasharray="3 5" />
          {Array.from({ length: 12 }, (_, k) => {
            const rad = ((k * 30) * Math.PI) / 180;
            return (
              <g key={k}>
                <line
                  x1={100 + Math.cos(rad) * 56}
                  y1={100 + Math.sin(rad) * 56}
                  x2={100 + Math.cos(rad) * 94}
                  y2={100 + Math.sin(rad) * 94}
                  stroke="#B89F72"
                  strokeWidth="0.9"
                />
                <circle
                  cx={100 + Math.cos(rad) * 76}
                  cy={100 + Math.sin(rad) * 76}
                  r="3.2"
                  fill="#E5B544"
                  stroke="#8A6D3B"
                  strokeWidth="0.8"
                />
              </g>
            );
          })}
        </motion.svg>
      ))}

      {/* Cascading Rising Gold & Diamond Sparkles */}
      {RISING_SPARKLES.map((sp) => (
        <motion.div
          key={sp.id}
          style={{ position: 'absolute', left: sp.left, bottom: '-24px' }}
          animate={
            prefersReducedMotion
              ? { opacity: 0.35, y: -200 }
              : {
                  y: [0, -900],
                  opacity: [0, 0.85, 0.85, 0],
                  rotate: [0, 180, 360],
                  scale: [0.7, 1.15, 0.8]
                }
          }
          transition={{
            duration: sp.duration,
            delay: sp.delay,
            repeat: Infinity,
            ease: 'linear'
          }}
        >
          <svg width={sp.size} height={sp.size} viewBox="0 0 24 24" fill="none">
            <path
              d="M12 1L14.6 9.4L23 12L14.6 14.6L12 23L9.4 14.6L1 12L9.4 9.4L12 1Z"
              fill="#E5B544"
              stroke="#8A6D3B"
              strokeWidth="0.9"
            />
          </svg>
        </motion.div>
      ))}
    </div>
  );
};

/** Large, center-stage animated jewellery showcase stage shown alongside Login & Register. */
export const JewelleryShowcaseStage: React.FC<{ portalLabel?: string }> = ({
  portalLabel = 'ROYAL HERITAGE SANCTUM • ESTD. 1978'
}) => {
  const [activeIndex, setActiveIndex] = useState(0);
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    const timer = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % SHOWCASE_PIECES.length);
    }, 3800);
    return () => clearInterval(timer);
  }, []);

  const current = SHOWCASE_PIECES[activeIndex];

  return (
    <motion.div
      initial={{ opacity: 0, x: -24 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.55, ease: 'easeOut' }}
      className="relative bg-gradient-to-br from-[#FAF6EE] via-[#EFE6D5] to-[#E5D8C3] border-2 border-[#B89F72] rounded-sm p-6 sm:p-8 shadow-2xl overflow-hidden flex flex-col justify-between space-y-6"
    >
      <JewelleryCardShimmer />

      {/* Top Royal Eyebrow */}
      <div className="flex items-center justify-between gap-2">
        <div className="inline-flex items-center gap-2 bg-[#E5D8C3] border border-[#8A6D3B] px-3 py-1 rounded-full">
          <Crown className="w-3.5 h-3.5" />
          <span className="text-[10px] font-bold uppercase tracking-[0.2em]">
            {portalLabel}
          </span>
        </div>
        <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider bg-[#E3EDE0] border border-emerald-700 px-2.5 py-1 rounded-xs">
          <ShieldCheck className="w-3.5 h-3.5" />
          BIS 916 HUID
        </span>
      </div>

      {/* Big Animated Stage */}
      <div className="relative py-4 flex flex-col items-center justify-center min-h-[280px]">
        {/* Concentric Rotating Halo Rings Behind Showcase Piece */}
        <motion.div
          animate={prefersReducedMotion ? undefined : { rotate: 360 }}
          transition={{ duration: 24, repeat: Infinity, ease: 'linear' }}
          className="absolute w-64 h-64 rounded-full border-2 border-dashed border-[#B89F72]/60"
        />
        <motion.div
          animate={prefersReducedMotion ? undefined : { rotate: -360 }}
          transition={{ duration: 18, repeat: Infinity, ease: 'linear' }}
          className="absolute w-48 h-48 rounded-full border border-[#D4AF37]/80"
        />

        {/* Pulsing Golden Glow */}
        <motion.div
          animate={prefersReducedMotion ? undefined : { scale: [0.92, 1.08, 0.92], opacity: [0.4, 0.75, 0.4] }}
          transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute w-44 h-44 rounded-full bg-[#E5B544]/25 blur-xl"
        />

        {/* Cycling Animated Jewellery Masterwork */}
        <AnimatePresence mode="wait">
          <motion.div
            key={current.id}
            initial={{ opacity: 0, scale: 0.78, y: 20, rotate: -6 }}
            animate={{ opacity: 1, scale: 1, y: 0, rotate: 0 }}
            exit={{ opacity: 0, scale: 0.82, y: -20, rotate: 6 }}
            transition={{ duration: 0.55, ease: 'easeOut' }}
            className="relative z-10 flex flex-col items-center"
          >
            <motion.div
              animate={prefersReducedMotion ? undefined : { y: [-7, 7, -7] }}
              transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
              className="drop-shadow-[0_14px_24px_rgba(138,109,59,0.28)]"
            >
              <HeroJewelleryArtwork kind={current.kind} />
            </motion.div>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Active Piece Details + Selector Pills */}
      <div className="space-y-4">
        <AnimatePresence mode="wait">
          <motion.div
            key={current.id}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.3 }}
            className="bg-[#FAF6EE] border border-[#D2C3AB] rounded-xs p-4 space-y-1.5"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-[10px] font-bold uppercase tracking-widest flex items-center gap-1">
                <Sparkles className="w-3 h-3" />
                {current.purity}
              </span>
              <span className="text-[10px] font-mono font-bold bg-[#EFE6D5] border border-[#B89F72] px-2 py-0.5 rounded-xs">
                {current.weight}
              </span>
            </div>
            <h2 className="font-serif text-xl font-bold text-black">
              {current.title}
            </h2>
            <p className="text-xs text-black leading-relaxed">
              {current.subtitle}
            </p>
          </motion.div>
        </AnimatePresence>

        {/* Interactive Piece Switcher Dots */}
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            {SHOWCASE_PIECES.map((piece, idx) => (
              <button
                key={piece.id}
                type="button"
                onClick={() => setActiveIndex(idx)}
                aria-label={`Showcase ${piece.title}`}
                className={`h-2 rounded-full transition-all cursor-pointer ${
                  idx === activeIndex
                    ? 'w-8 bg-[#8A6D3B]'
                    : 'w-2.5 bg-[#D2C3AB] hover:bg-[#B89F72]'
                }`}
              />
            ))}
          </div>
          <span className="text-[11px] font-semibold text-black">
            Hyderabad &amp; Bengaluru Flagships
          </span>
        </div>
      </div>
    </motion.div>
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
        transition={{ duration: 16, repeat: Infinity, ease: 'linear' }}
        aria-hidden="true"
      >
        <circle cx="32" cy="32" r="29" stroke="#8A6D3B" strokeWidth="1.4" strokeDasharray="4 4" />
        {[0, 90, 180, 270].map((deg) => {
          const rad = (deg * Math.PI) / 180;
          return (
            <circle
              key={deg}
              cx={32 + Math.cos(rad) * 29}
              cy={32 + Math.sin(rad) * 29}
              r="2.4"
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
      className="pointer-events-none absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-transparent via-[#D4AF37] to-transparent"
      animate={{ x: ['-100%', '100%'] }}
      transition={{ duration: 2.8, repeat: Infinity, repeatDelay: 1.0, ease: 'easeInOut' }}
    />
  );
};
