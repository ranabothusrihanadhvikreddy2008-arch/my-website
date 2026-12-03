import React from 'react';
import { Link } from 'react-router-dom';
import { MessageCircle, ShieldCheck, ArrowRight, ShoppingBag, Check } from 'lucide-react';
import { Product } from '../../data/types';
import { useGold } from '../../context/GoldContext';

interface ProductCardProps {
  product: Product;
  variant?: 'catalog' | 'trending';
  onEnquireClick?: (product: Product) => void;
}

export const ProductCard: React.FC<ProductCardProps> = ({
  product,
  variant = 'catalog',
  onEnquireClick
}) => {
  const { calculateProductPrice, addToCart, cart } = useGold();
  const priceInfo = calculateProductPrice(product);
  const cartItem = cart.find((item) => item.productId === product.id);

  const badgeColorMap: Record<string, string> = {
    'BESTSELLER': 'bg-[#E3EDE0]  border-emerald-700/60',
    'BRIDAL HERITAGE': 'bg-[#EFE4CE]  border-amber-700/60',
    'MASTERPIECE': 'bg-[#F3DFDD]  border-rose-700/60',
    'TRENDING': 'bg-[#F3DFDD]  border-red-700/60',
    'CLASSIC': 'bg-[#EFE4CE]  border-amber-600/50',
    'NEW': 'bg-[#EFE4CE]  border-yellow-700/60',
    'AUSPICIOUS': 'bg-[#EFE4CE]  border-amber-700/60',
    'ROYAL HEIRLOOM': 'bg-[#EFE4CE]  border-purple-700/60',
    'AWARD WINNER': 'bg-[#EFE4CE]  border-yellow-600/60',
    'SACRED WEDDING': 'bg-[#EFE4CE]  border-amber-700/60',
    'BRIDAL SIGNATURE': 'bg-[#F3DFDD]  border-rose-700/60'
  };

  const badgeClass = product.badge
    ? badgeColorMap[product.badge] || 'bg-[#EFE6D5]  border-yellow-700/50'
    : '';

  const whatsappMessage = encodeURIComponent(
    `Namaste Sri Ganesh Jewellery! I am interested in inquiring about "${product.name}" (${product.purity} ${product.hallmark}, Approx. Wt: ${product.grossWeight}g). Please share price quote and customization details.`
  );

  return (
    <div className="group flex flex-col bg-[#EFE6D5] border border-[#D2C3AB] hover:border-[#B89F72]/80 rounded-sm overflow-hidden transition-all duration-300 hover:shadow-luxury-card hover:-translate-y-0.5">
      {/* Image Container with Badges */}
      <div className="relative aspect-square w-full bg-[#FAF6EE] overflow-hidden">
        <img
          src={product.images[0]}
          alt={product.name}
          loading="lazy"
          className={`w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500 ${
            product.inStock ? 'opacity-90 group-hover:opacity-100' : 'opacity-45 grayscale'
          }`}
        />

        {/* Top Badges */}
        <div className="absolute top-2.5 left-2.5 right-2.5 flex items-center justify-between pointer-events-none">
          {product.badge ? (
            <span
              className={`text-[10px] font-bold px-2 py-0.5 rounded-xs tracking-wider uppercase border ${badgeClass}`}
            >
              {product.badge}
            </span>
          ) : <span />}

          <span className="bg-[#E5D8C3]/90 backdrop-blur-sm border border-[#B89F72]  text-[10px] font-bold px-2 py-0.5 rounded-xs tracking-wider uppercase">
            {product.purity} {product.purity === '24K' ? '999' : '916'}
          </span>
        </div>

        {/* Bottom-Left Stock Badge */}
        <div className="absolute bottom-2.5 left-2.5 pointer-events-none">
          <span
            className={`inline-flex items-center gap-1.5 text-[10px] font-bold px-2 py-0.5 rounded-xs tracking-wider uppercase border backdrop-blur-sm ${
              product.inStock
                ? 'bg-[#E3EDE0]  border-emerald-700/70'
                : 'bg-[#F3DFDD]  border-rose-700/80'
            }`}
          >
            <span
              className={`w-1.5 h-1.5 rounded-full ${
                product.inStock ? 'bg-emerald-400' : 'bg-rose-400'
              }`}
            />
            {product.inStock ? 'In Stock' : 'Out of Stock'}
          </span>
        </div>
      </div>

      {/* Details Container */}
      <div className="p-3.5 sm:p-4 flex flex-col flex-1 justify-between gap-3">
        <div>
          {/* Gross Weight & Making charges Row */}
          <div className="flex items-center justify-between text-xs  mb-1.5 font-medium border-b border-[#D2C3AB] pb-1.5">
            <span>Gross Wt: <strong className="">{product.grossWeight}g</strong></span>
            <span>Making: <strong className="">{product.makingChargePercent}%</strong></span>
          </div>

          {/* Product Name */}
          <Link to={`/product/${product.id}`} className=" transition-colors">
            <h3 className="text-base sm:text-lg font-serif font-semibold  line-clamp-1 leading-snug">
              {product.name}
            </h3>
          </Link>

          {/* Description */}
          <p className="text-xs  line-clamp-2 mt-1 leading-relaxed">
            {product.description}
          </p>
        </div>

        {/* Pricing Box */}
        <div className="pt-2 border-t border-[#D2C3AB] flex items-end justify-between">
          <div>
            <span className="text-[10px] uppercase tracking-wider  block">
              Approx Today:
            </span>
            <span className="text-base sm:text-lg font-bold  tracking-tight">
              ₹{priceInfo.total.toLocaleString('en-IN')}*
            </span>
          </div>

          <div className="flex items-center gap-1 text-[11px]  bg-[#FAF6EE] px-2 py-1 rounded-xs border border-[#D2C3AB]">
            <ShieldCheck className="w-3.5 h-3.5 " />
            <span className="font-medium">{product.purity === '24K' ? 'Assay Certified' : 'BIS Hallmarked'}</span>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="space-y-2 mt-1 pt-1">
          <button
            type="button"
            disabled={!product.inStock}
            onClick={() => addToCart(product)}
            className={`w-full flex items-center justify-center gap-1.5 text-xs font-bold py-2 px-3 rounded-xs uppercase tracking-wider transition-colors ${
              product.inStock
                ? 'bg-[#E5B544] hover:bg-[#F3C658]  cursor-pointer'
                : 'bg-[#EFE6D5]  border border-[#D2C3AB] cursor-not-allowed'
            }`}
          >
            {!product.inStock ? (
              <span>Out of Stock</span>
            ) : cartItem ? (
              <>
                <Check className="w-3.5 h-3.5" />
                <span>Add Another ({cartItem.quantity} in Cart)</span>
              </>
            ) : (
              <>
                <ShoppingBag className="w-3.5 h-3.5" />
                <span>Add to Cart</span>
              </>
            )}
          </button>

          <div className="grid grid-cols-2 gap-2">
            <a
              href={`https://wa.me/919542979999?text=${whatsappMessage}`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-center gap-1.5 bg-[#EFE6D5] hover:bg-[#E5D8C3]  border border-[#B89F72] text-xs font-semibold py-2 px-2 rounded-xs uppercase tracking-wider transition-colors"
            >
              <MessageCircle className="w-3.5 h-3.5 fill-current" />
              <span>WhatsApp</span>
            </a>

            <Link
              to={`/product/${product.id}`}
              className="flex items-center justify-center gap-1.5 bg-[#FAF6EE] hover:bg-[#E5D8C3]   border border-[#D2C3AB] hover:border-[#B89F72] text-xs font-semibold py-2 px-2 rounded-xs uppercase tracking-wider transition-colors"
            >
              <span>Details</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};
