import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ShieldCheck, Sparkles, Crown } from 'lucide-react';

interface ShowcasePiece {
  id: string;
  title: string;
  shortLabel: string;
  subtitle: string;
  purity: string;
  weight: string;
  image: string;
}

const SHOWCASE_PIECES: ShowcasePiece[] = [
  {
    id: 'choker',
    title: 'Kemp Temple Lakshmi Choker',
    shortLabel: 'Lakshmi Choker',
    subtitle: 'Hand-embossed Nakshi gold & Burmese Kemp ruby drops',
    purity: '22K • BIS 916',
    weight: '48.5g Heritage Craft',
    image: '/images/products/temple_lakshmi_choker.jpg'
  },
  {
    id: 'bangles',
    title: 'Imperial Mayur Bridal Kadas',
    shortLabel: 'Mayur Kadas',
    subtitle: 'Twin filigree peacock kadas cast in solid 22K gold',
    purity: '22K • HUID Certified',
    weight: '62.0g Royal Pair',
    image: '/images/products/regal_mayur_kada.jpg'
  },
  {
    id: 'polki',
    title: 'Padmavati Uncut Polki Choker',
    shortLabel: 'Polki Choker',
    subtitle: 'Uncut diamond polki with emerald & South Sea pearls',
    purity: '22K Polki Atelier',
    weight: '54.0g Bridal Suite',
    image: '/images/products/diamond_polki_choker.jpg'
  },
  {
    id: 'haar',
    title: 'Guttapusalu Heritage Long Haar',
    shortLabel: 'Guttapusalu Haar',
    subtitle: 'Cascading natural pearls & temple gold filigree clusters',
    purity: '22K • BIS 916',
    weight: '78.4g Masterpiece',
    image: '/images/products/guttapusalu_long_haar.jpg'
  },
  {
    id: 'jhumkas',
    title: 'Royal Polki Chandbali Jhumkas',
    shortLabel: 'Polki Jhumkas',
    subtitle: 'Heirloom bell-drop temple earrings with meenakari detailing',
    purity: '22K • BIS 916',
    weight: '32.0g Pair',
    image: '/images/products/royal_polki_jhumkas.jpg'
  }
];

const BOKEH_PARTICLES = Array.from({ length: 16 }, (_, i) => ({
  id: i,
  left: `${4 + ((i * 6.1) % 92)}%`,
  size: 6 + (i % 4) * 5,
  duration: 6 + (i % 5) * 1.6,
  delay: (i % 6) * 0.7
}));

/** Full-screen realistic ambient gold bokeh & subtle floating real jewellery frames on beige canvas. */
export const JewelleryAuthBackdrop: React.FC = () => {
  const prefersReducedMotion = useReducedMotion();

  return (
    <div className="pointer-events-none fixed inset-0 overflow-hidden z-0" aria-hidden="true">
      {/* Warm sunlight-on-beige ambient glows */}
      <motion.div
        animate={prefersReducedMotion ? undefined : { scale: [1, 1.18, 1], opacity: [0.35, 0.65, 0.35] }}
        transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute -top-28 -left-24 w-[520px] h-[520px] rounded-full bg-[#E5B544]/25 blur-3xl"
      />
      <motion.div
        animate={prefersReducedMotion ? undefined : { scale: [1.12, 0.94, 1.12], opacity: [0.3, 0.6, 0.3] }}
        transition={{ duration: 9.5, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute -bottom-28 -right-24 w-[540px] h-[540px] rounded-full bg-[#D4AF37]/25 blur-3xl"
      />

      {/* Soft-focus real jewellery floating medallions in corners */}
      <motion.div
        animate={prefersReducedMotion ? undefined : { y: [-12, 12, -12], rotate: [-2, 2, -2] }}
        transition={{ duration: 8.5, repeat: Infinity, ease: 'easeInOut' }}
        className="hidden xl:block absolute top-10 left-8 w-28 h-28 rounded-full overflow-hidden border-2 border-[#B89F72]/60 shadow-xl opacity-55"
      >
        <img src="/images/products/antique_elephant_bangles.jpg" alt="" className="w-full h-full object-cover" />
      </motion.div>

      <motion.div
        animate={prefersReducedMotion ? undefined : { y: [12, -12, 12], rotate: [2, -2, 2] }}
        transition={{ duration: 9, repeat: Infinity, ease: 'easeInOut' }}
        className="hidden xl:block absolute bottom-10 right-8 w-28 h-28 rounded-full overflow-hidden border-2 border-[#B89F72]/60 shadow-xl opacity-55"
      >
        <img src="/images/products/navratna_polki_ring.jpg" alt="" className="w-full h-full object-cover" />
      </motion.div>

      {/* Soft rising golden bokeh dust particles */}
      {BOKEH_PARTICLES.map((p) => (
        <motion.div
          key={p.id}
          style={{
            position: 'absolute',
            left: p.left,
            bottom: '-24px',
            width: p.size,
            height: p.size
          }}
          className="rounded-full bg-gradient-to-br from-[#FFF4D0] via-[#E5B544] to-[#B88B24] blur-[1px]"
          animate={
            prefersReducedMotion
              ? { opacity: 0.25, y: -150 }
              : {
                  y: [0, -950],
                  x: [0, p.id % 2 === 0 ? 18 : -18, 0],
                  opacity: [0, 0.55, 0.45, 0],
                  scale: [0.8, 1.25, 0.8]
                }
          }
          transition={{
            duration: p.duration,
            delay: p.delay,
            repeat: Infinity,
            ease: 'easeInOut'
          }}
        />
      ))}
    </div>
  );
};

/** Photorealistic animated jewellery showcase with Ken Burns motion, 3D tilt, and specular gold light sweep. */
export const JewelleryShowcaseStage: React.FC<{ portalLabel?: string }> = ({
  portalLabel = 'ROYAL HERITAGE SANCTUM • ESTD. 1978'
}) => {
  const [activeIndex, setActiveIndex] = useState(0);
  const [tilt, setTilt] = useState({ rotateX: 0, rotateY: 0 });
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    const timer = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % SHOWCASE_PIECES.length);
    }, 4500);
    return () => clearInterval(timer);
  }, []);

  const current = SHOWCASE_PIECES[activeIndex];

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (prefersReducedMotion) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({
      rotateX: -py * 8,
      rotateY: px * 8
    });
  };

  const handleMouseLeave = () => {
    setTilt({ rotateX: 0, rotateY: 0 });
  };

  return (
    <motion.div
      initial={{ opacity: 0, x: -24 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.55, ease: 'easeOut' }}
      className="relative bg-gradient-to-br from-[#FAF6EE] via-[#EFE6D5] to-[#E5D8C3] border-2 border-[#B89F72] rounded-sm p-5 sm:p-7 shadow-2xl overflow-hidden flex flex-col justify-between space-y-5"
    >
      <JewelleryCardShimmer />

      {/* Top Royal Eyebrow */}
      <div className="flex flex-wrap items-center justify-between gap-2">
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

      {/* Real Jewellery Photo Stage with 3D Tilt + Ken Burns Zoom + Specular Sheen */}
      <div
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        style={{ perspective: 1000 }}
        className="relative flex-1 min-h-[300px] sm:min-h-[330px]"
      >
        <motion.div
          animate={{ rotateX: tilt.rotateX, rotateY: tilt.rotateY }}
          transition={{ type: 'spring', stiffness: 180, damping: 18 }}
          className="relative w-full h-full min-h-[300px] sm:min-h-[330px] rounded-sm overflow-hidden border-2 border-[#8A6D3B] bg-[#EFE6D5] shadow-xl"
        >
          <AnimatePresence mode="wait">
            <motion.div
              key={current.id}
              initial={{ opacity: 0, scale: 1.08 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.98 }}
              transition={{ duration: 0.75, ease: 'easeOut' }}
              className="absolute inset-0"
            >
              {/* Ken Burns Slow Continuous Cinematic Zoom & Pan */}
              <motion.img
                src={current.image}
                alt={current.title}
                initial={{ scale: 1, x: 0, y: 0 }}
                animate={
                  prefersReducedMotion
                    ? { scale: 1 }
                    : {
                        scale: [1, 1.12, 1.06],
                        x: [0, -10, 6],
                        y: [0, -6, 4]
                      }
                }
                transition={{ duration: 7, repeat: Infinity, repeatType: 'reverse', ease: 'easeInOut' }}
                className="w-full h-full object-cover object-center"
              />
            </motion.div>
          </AnimatePresence>

          {/* Realistic Specular Light Sweep Gliding Across Real Gold Photo */}
          {!prefersReducedMotion && (
            <motion.div
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 -left-1/2 w-1/2 bg-gradient-to-r from-transparent via-white/35 to-transparent skew-x-[-22deg]"
              animate={{ left: ['-60%', '150%'] }}
              transition={{ duration: 2.8, repeat: Infinity, repeatDelay: 2.2, ease: 'easeInOut' }}
            />
          )}

          {/* Subtle Bottom Beige Scrim + Floating Live Badge */}
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#F5EFE6]/95 via-[#F5EFE6]/60 to-transparent" />

          <div className="absolute top-3 left-3 bg-[#FAF6EE]/95 backdrop-blur-sm border border-[#8A6D3B] px-2.5 py-1 rounded-xs text-[10px] font-bold uppercase tracking-wider flex items-center gap-1.5 shadow-sm">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
            <span>22K Real Craft Showcase</span>
          </div>

          {/* Caption Overlay on Beige Scrim */}
          <div className="absolute bottom-3 left-3 right-3">
            <AnimatePresence mode="wait">
              <motion.div
                key={current.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.35 }}
                className="bg-[#FAF6EE]/95 backdrop-blur-sm border border-[#B89F72] rounded-xs p-3 shadow-md"
              >
                <div className="flex items-center justify-between gap-2 mb-0.5">
                  <span className="text-[10px] font-bold uppercase tracking-widest flex items-center gap-1">
                    <Sparkles className="w-3 h-3" />
                    {current.purity}
                  </span>
                  <span className="text-[10px] font-mono font-bold bg-[#EFE6D5] border border-[#B89F72] px-2 py-0.5 rounded-xs">
                    {current.weight}
                  </span>
                </div>
                <h2 className="font-serif text-lg sm:text-xl font-bold text-black leading-snug">
                  {current.title}
                </h2>
                <p className="text-[11px] text-black mt-0.5">
                  {current.subtitle}
                </p>
              </motion.div>
            </AnimatePresence>
          </div>
        </motion.div>
      </div>

      {/* Real Thumbnail Strip to Switch Pieces */}
      <div className="space-y-2">
        <div className="grid grid-cols-5 gap-2">
          {SHOWCASE_PIECES.map((piece, idx) => {
            const active = idx === activeIndex;
            return (
              <button
                key={piece.id}
                type="button"
                onClick={() => setActiveIndex(idx)}
                title={piece.title}
                className={`group relative aspect-square rounded-xs overflow-hidden border-2 transition-all cursor-pointer ${
                  active
                    ? 'border-[#8A6D3B] scale-105 shadow-md'
                    : 'border-[#D2C3AB] opacity-75 hover:opacity-100'
                }`}
              >
                <img
                  src={piece.image}
                  alt={piece.shortLabel}
                  className="w-full h-full object-cover"
                />
              </button>
            );
          })}
        </div>
        <div className="flex items-center justify-between text-[11px] font-semibold text-black pt-0.5">
          <span>Click any piece to inspect</span>
          <span>Hyderabad &amp; Bengaluru Flagships</span>
        </div>
      </div>
    </motion.div>
  );
};

/** Subtle rotating hairline ring around the portal crest icon. */
export const JewelleryCrestHalo: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const prefersReducedMotion = useReducedMotion();

  return (
    <div className="relative inline-flex items-center justify-center w-16 h-16 mb-1">
      <motion.div
        animate={prefersReducedMotion ? undefined : { rotate: 360 }}
        transition={{ duration: 18, repeat: Infinity, ease: 'linear' }}
        className="absolute inset-0 rounded-full border border-dashed border-[#8A6D3B]"
        aria-hidden="true"
      />
      <div className="relative z-10 inline-flex items-center justify-center w-12 h-12 rounded-full bg-[#E5D8C3] border border-[#8A6D3B] text-black shadow-gold-glow overflow-hidden">
        {children}
      </div>
    </div>
  );
};

/** Top golden light shimmer sweep bar inside auth/registration cards. */
export const JewelleryCardShimmer: React.FC = () => {
  const prefersReducedMotion = useReducedMotion();

  if (prefersReducedMotion) return null;

  return (
    <motion.div
      aria-hidden="true"
      className="pointer-events-none absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-transparent via-[#D4AF37] to-transparent"
      animate={{ x: ['-100%', '100%'] }}
      transition={{ duration: 2.8, repeat: Infinity, repeatDelay: 1.2, ease: 'easeInOut' }}
    />
  );
};
