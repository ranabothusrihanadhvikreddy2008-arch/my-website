import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Box,
  RotateCw,
  ZoomIn,
  ZoomOut,
  RotateCcw,
  Maximize2,
  X,
  ShoppingBag,
  Sparkles,
  ShieldCheck,
  ArrowRight
} from 'lucide-react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { useGold } from '../../context/GoldContext';
import { GoldButton } from './GoldButton';

export interface Jewellery3DItem {
  id: string;
  productId: string;
  title: string;
  category: string;
  purity: '22K' | '24K';
  netGoldWeight: number;
  makingChargePercent: number;
  description: string;
  image3d: string;
  dimensions: string;
}

export const JEWELLERY_3D_ITEMS: Jewellery3DItem[] = [
  {
    id: '3d-choker',
    productId: 'prod-1',
    title: '3D Temple Lakshmi Choker',
    category: 'Royal Chokers',
    purity: '22K',
    netGoldWeight: 46.2,
    makingChargePercent: 12,
    description:
      'Interactive 3D render showcasing sculpted Goddess Lakshmi nakshi relief, kemp ruby clusters, and pearl drops.',
    image3d: '/images/3d/3d_temple_choker.jpg',
    dimensions: '18.5 cm Collar • 3D Depth Assayed'
  },
  {
    id: '3d-kadas',
    productId: 'prod-2',
    title: '3D Regal Mayur Bridal Kadas',
    category: 'Bridal Kadas',
    purity: '22K',
    netGoldWeight: 62.0,
    makingChargePercent: 14,
    description:
      'Isometric 3D view of twin peacock-clasp antique kadas crafted in solid BIS 916 hallmarked gold.',
    image3d: '/images/3d/3d_royal_kadas.jpg',
    dimensions: '2.4 / 2.6 Gauge • Solid Cast'
  },
  {
    id: '3d-ring',
    productId: 'prod-8',
    title: '3D Royal Polki & Emerald Ring',
    category: 'Solitaire & Polki Rings',
    purity: '22K',
    netGoldWeight: 14.5,
    makingChargePercent: 15,
    description:
      'Macro 3D studio render highlighting uncut polki diamond table facets and emerald kundan bezel.',
    image3d: '/images/3d/3d_polki_ring.jpg',
    dimensions: 'Adjustable Band • Polki Set'
  },
  {
    id: '3d-jhumkas',
    productId: 'prod-5',
    title: '3D Chandbali Temple Jhumkas',
    category: 'Earrings & Jhumkas',
    purity: '22K',
    netGoldWeight: 28.0,
    makingChargePercent: 13,
    description:
      '3D dimensional preview of filigree crescent chandbali domes finished with freshwater pearl clusters.',
    image3d: '/images/3d/3d_gold_jhumkas.jpg',
    dimensions: '5.2 cm Drop • Screw Post'
  }
];

interface Interactive3DStageProps {
  item: Jewellery3DItem;
  tall?: boolean;
  onFullscreen?: () => void;
}

const Interactive3DStage: React.FC<Interactive3DStageProps> = ({
  item,
  tall = false,
  onFullscreen
}) => {
  const prefersReducedMotion = useReducedMotion();
  const [autoOrbit, setAutoOrbit] = useState(true);
  const [zoom, setZoom] = useState(1);
  const [rotation, setRotation] = useState({ x: 4, y: -6 });
  const [isDragging, setIsDragging] = useState(false);

  useEffect(() => {
    if (!autoOrbit || isDragging || prefersReducedMotion) return;
    let frame = 0;
    const interval = setInterval(() => {
      frame += 0.06;
      setRotation({
        x: Math.sin(frame * 0.8) * 9,
        y: Math.cos(frame * 0.6) * 16
      });
    }, 30);
    return () => clearInterval(interval);
  }, [autoOrbit, isDragging, prefersReducedMotion]);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (prefersReducedMotion) return;
    if (autoOrbit && !isDragging) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    setRotation({
      x: Math.max(-22, Math.min(22, -ny * 36)),
      y: Math.max(-28, Math.min(28, nx * 48))
    });
  };

  const resetView = () => {
    setZoom(1);
    setRotation({ x: 4, y: -6 });
  };

  return (
    <div className="space-y-3">
      <div
        onPointerDown={() => {
          setIsDragging(true);
          setAutoOrbit(false);
        }}
        onPointerUp={() => setIsDragging(false)}
        onPointerLeave={() => setIsDragging(false)}
        onPointerMove={handlePointerMove}
        style={{ perspective: 1200 }}
        className={`relative w-full ${
          tall ? 'h-[380px] sm:h-[440px]' : 'h-[310px] sm:h-[360px]'
        } rounded-sm bg-gradient-to-b from-[#FAF6EE] via-[#F5EFE6] to-[#E5D8C3] border-2 border-[#B89F72] overflow-hidden select-none cursor-grab active:cursor-grabbing flex items-center justify-center shadow-inner`}
      >
        {/* Top-left 3D badge & angle readout */}
        <div className="absolute top-3 left-3 z-20 flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 bg-[#FAF6EE]/95 border border-[#8A6D3B] px-2.5 py-1 rounded-xs text-[10px] font-bold uppercase tracking-wider text-black shadow-sm">
            <Box className="w-3.5 h-3.5" />
            <span>3D Interactive Studio</span>
          </span>
          <span className="bg-[#EFE6D5]/95 border border-[#B89F72] px-2 py-1 rounded-xs text-[10px] font-mono text-black">
            Pitch {rotation.x.toFixed(0)}° • Yaw {rotation.y.toFixed(0)}° • {Math.round(zoom * 100)}%
          </span>
        </div>

        {/* Fullscreen button */}
        {onFullscreen && (
          <button
            type="button"
            onClick={onFullscreen}
            title="Inspect 3D Image Fullscreen"
            className="absolute top-3 right-3 z-20 p-2 bg-[#FAF6EE]/95 hover:bg-[#E5B544] border border-[#8A6D3B] rounded-xs text-black transition-colors cursor-pointer shadow-sm"
          >
            <Maximize2 className="w-4 h-4" />
          </button>
        )}

        {/* 3D Orbit Pedestal Ring */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute bottom-7 w-64 h-12 rounded-full border border-[#B89F72]/70 bg-[#D4AF37]/15 blur-[1px]"
        />

        {/* 3D Transformed Image */}
        <AnimatePresence mode="wait">
          <motion.div
            key={item.id}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{
              opacity: 1,
              scale: zoom,
              rotateX: rotation.x,
              rotateY: rotation.y
            }}
            exit={{ opacity: 0, scale: 0.92 }}
            transition={{ type: 'spring', stiffness: 150, damping: 20 }}
            style={{ transformStyle: 'preserve-3d' }}
            className="relative z-10 w-[84%] h-[82%] flex items-center justify-center"
          >
            <img
              src={item.image3d}
              alt={item.title}
              draggable={false}
              className="w-full h-full object-contain rounded-xs drop-shadow-[0_24px_30px_rgba(90,64,28,0.28)]"
            />
          </motion.div>
        </AnimatePresence>

        {/* Bottom hint */}
        <div className="absolute bottom-2.5 left-3 right-3 z-20 flex items-center justify-between text-[10px] font-semibold text-black pointer-events-none">
          <span className="bg-[#FAF6EE]/90 border border-[#D2C3AB] px-2 py-0.5 rounded-xs">
            Drag or move cursor to tilt 3D angle
          </span>
          <span className="bg-[#FAF6EE]/90 border border-[#D2C3AB] px-2 py-0.5 rounded-xs font-mono">
            {item.dimensions}
          </span>
        </div>
      </div>

      {/* 3D Controls Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2 bg-[#FAF6EE] border border-[#D2C3AB] p-2.5 rounded-xs">
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setAutoOrbit((v) => !v)}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold uppercase tracking-wider rounded-xs border transition-colors cursor-pointer ${
              autoOrbit
                ? 'bg-[#E5B544] border-[#8A6D3B] text-black'
                : 'bg-[#EFE6D5] border-[#D2C3AB] text-black hover:bg-[#E5D8C3]'
            }`}
          >
            <RotateCw className={`w-3.5 h-3.5 ${autoOrbit ? 'animate-spin' : ''}`} />
            <span>{autoOrbit ? 'Auto 3D Spin: ON' : 'Auto 3D Spin: OFF'}</span>
          </button>

          <button
            type="button"
            onClick={resetView}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold bg-[#EFE6D5] hover:bg-[#E5D8C3] border border-[#D2C3AB] rounded-xs text-black cursor-pointer"
            title="Reset 3D Angle & Zoom"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset</span>
          </button>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setZoom((z) => Math.max(0.85, +(z - 0.15).toFixed(2)))}
            aria-label="Zoom out 3D image"
            className="p-1.5 bg-[#EFE6D5] hover:bg-[#E5D8C3] border border-[#D2C3AB] rounded-xs text-black cursor-pointer"
          >
            <ZoomOut className="w-3.5 h-3.5" />
          </button>
          <span className="text-xs font-mono font-bold px-1.5 text-black">
            {Math.round(zoom * 100)}%
          </span>
          <button
            type="button"
            onClick={() => setZoom((z) => Math.min(1.6, +(z + 0.15).toFixed(2)))}
            aria-label="Zoom in 3D image"
            className="p-1.5 bg-[#EFE6D5] hover:bg-[#E5D8C3] border border-[#D2C3AB] rounded-xs text-black cursor-pointer"
          >
            <ZoomIn className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
};

export const Jewellery3DGallery: React.FC = () => {
  const { products, goldRates, addToCart } = useGold();
  const [selectedId, setSelectedId] = useState<string>(JEWELLERY_3D_ITEMS[0].id);
  const [isFullscreenOpen, setIsFullscreenOpen] = useState(false);

  const selected =
    JEWELLERY_3D_ITEMS.find((item) => item.id === selectedId) || JEWELLERY_3D_ITEMS[0];

  const matchedProduct =
    products.find((p) => p.id === selected.productId) || products[0];

  const ratePerGram =
    selected.purity === '24K' ? goldRates.gold24k : goldRates.gold22k;
  const goldValue = Math.round(selected.netGoldWeight * ratePerGram);
  const making = Math.round(goldValue * (selected.makingChargePercent / 100));
  const estimatedTotal = Math.round((goldValue + making) * 1.03);

  useEffect(() => {
    if (!isFullscreenOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsFullscreenOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isFullscreenOpen]);

  return (
    <section
      id="3d-jewellery-gallery"
      className="py-16 bg-[#EFE6D5] border-y border-[#DDD0BC] scroll-mt-24"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 bg-[#FAF6EE] border border-[#B89F72] px-3 py-1 rounded-full mb-2.5">
              <Box className="w-3.5 h-3.5" />
              <span className="text-[10px] font-bold uppercase tracking-[0.2em]">
                3D JEWELLERY STUDIO
              </span>
            </div>
            <h2 className="text-3xl sm:text-4xl font-serif font-bold text-black">
              Interactive 3D Masterpiece Gallery
            </h2>
            <p className="text-xs sm:text-sm text-black mt-1.5 max-w-2xl leading-relaxed">
              Inspect 3D studio renders of our flagship 22K temple jewellery. Tilt, zoom, spin in 3D perspective, and add directly to your Jewellery Cart.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setIsFullscreenOpen(true)}
            className="self-start md:self-auto inline-flex items-center gap-2 bg-[#E5B544] hover:bg-[#F3C658] text-black border border-[#8A6D3B] px-4 py-2 rounded-xs text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer shadow-sm"
          >
            <Maximize2 className="w-3.5 h-3.5" />
            <span>Open 3D Lightbox View</span>
          </button>
        </div>

        {/* Main 3D Stage + Thumbnails & Details */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left: Interactive 3D Stage (7 cols) */}
          <div className="lg:col-span-7">
            <Interactive3DStage
              item={selected}
              onFullscreen={() => setIsFullscreenOpen(true)}
            />
          </div>

          {/* Right: 3D Piece Selector Cards & Live Pricing (5 cols) */}
          <div className="lg:col-span-5 space-y-5">
            <div className="bg-[#FAF6EE] border border-[#B89F72] rounded-sm p-5 space-y-4 shadow-md">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold uppercase tracking-widest flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>{selected.category}</span>
                </span>
                <span className="text-[10px] font-bold uppercase bg-[#E3EDE0] border border-emerald-700 px-2 py-0.5 rounded-xs flex items-center gap-1">
                  <ShieldCheck className="w-3 h-3" />
                  {selected.purity} BIS 916
                </span>
              </div>

              <div>
                <h3 className="font-serif text-2xl font-bold text-black">
                  {selected.title}
                </h3>
                <p className="text-xs text-black mt-1.5 leading-relaxed">
                  {selected.description}
                </p>
              </div>

              <div className="grid grid-cols-3 gap-2 text-xs bg-[#EFE6D5] border border-[#D2C3AB] p-3 rounded-xs">
                <div>
                  <span className="text-[10px] uppercase block">Net Gold</span>
                  <strong>{selected.netGoldWeight}g</strong>
                </div>
                <div>
                  <span className="text-[10px] uppercase block">Making VA</span>
                  <strong>{selected.makingChargePercent}%</strong>
                </div>
                <div>
                  <span className="text-[10px] uppercase block">Live Estimate</span>
                  <strong className="font-serif">
                    ₹{estimatedTotal.toLocaleString('en-IN')}
                  </strong>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
                <GoldButton
                  type="button"
                  variant="primary"
                  size="md"
                  onClick={() => matchedProduct && addToCart(matchedProduct)}
                  icon={<ShoppingBag className="w-4 h-4" />}
                >
                  Add to Cart
                </GoldButton>

                <Link to={`/product/${matchedProduct?.id || selected.productId}`} className="w-full">
                  <GoldButton
                    type="button"
                    variant="outline"
                    size="md"
                    className="w-full"
                    icon={<ArrowRight className="w-4 h-4" />}
                  >
                    Full Breakdown
                  </GoldButton>
                </Link>
              </div>
            </div>

            {/* 4-Card 3D Render Switcher */}
            <div className="space-y-2">
              <span className="text-[11px] font-bold uppercase tracking-wider text-black block">
                Select 3D Render ({JEWELLERY_3D_ITEMS.length} Available)
              </span>
              <div className="grid grid-cols-2 gap-3">
                {JEWELLERY_3D_ITEMS.map((item) => {
                  const active = item.id === selected.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setSelectedId(item.id)}
                      className={`text-left p-2.5 rounded-xs border-2 transition-all cursor-pointer flex items-center gap-3 ${
                        active
                          ? 'bg-[#E5D8C3] border-[#8A6D3B] shadow-md'
                          : 'bg-[#FAF6EE] border-[#D2C3AB] hover:border-[#B89F72]'
                      }`}
                    >
                      <img
                        src={item.image3d}
                        alt={item.title}
                        className="w-12 h-12 rounded-xs object-cover border border-[#B89F72] shrink-0"
                      />
                      <div className="min-w-0">
                        <span className="text-[10px] font-bold uppercase tracking-wider block">
                          3D View
                        </span>
                        <span className="text-xs font-serif font-bold text-black line-clamp-1">
                          {item.title.replace('3D ', '')}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Fullscreen 3D Lightbox Modal */}
      {isFullscreenOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-in fade-in duration-200"
          role="dialog"
          aria-modal="true"
          aria-labelledby="modal-3d-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) setIsFullscreenOpen(false);
          }}
        >
          <div className="relative w-full max-w-3xl bg-[#FAF6EE] border-2 border-[#8A6D3B] rounded-sm p-5 sm:p-7 shadow-2xl space-y-5 max-h-[92vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-[#DDD0BC]">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-[0.2em] block">
                  3D JEWELLERY INSPECTOR
                </span>
                <h3 id="modal-3d-title" className="font-serif text-xl font-bold text-black">
                  {selected.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setIsFullscreenOpen(false)}
                aria-label="Close 3D inspector"
                className="p-1.5 text-black hover:bg-[#E5D8C3] rounded-xs cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <Interactive3DStage item={selected} tall />

            <div className="grid grid-cols-4 gap-2">
              {JEWELLERY_3D_ITEMS.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setSelectedId(item.id)}
                  className={`p-2 rounded-xs border text-left transition-colors cursor-pointer ${
                    item.id === selected.id
                      ? 'bg-[#E5D8C3] border-[#8A6D3B] font-bold'
                      : 'bg-[#EFE6D5] border-[#D2C3AB]'
                  }`}
                >
                  <img
                    src={item.image3d}
                    alt={item.title}
                    className="w-full h-14 object-cover rounded-xs mb-1.5"
                  />
                  <span className="text-[11px] line-clamp-1 text-black">
                    {item.title.replace('3D ', '')}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
