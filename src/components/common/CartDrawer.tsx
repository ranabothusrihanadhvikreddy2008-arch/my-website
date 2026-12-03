import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  X,
  ShoppingBag,
  Plus,
  Minus,
  Trash2,
  MessageCircle,
  ShieldCheck,
  CheckCircle2,
  ArrowRight
} from 'lucide-react';
import { useGold } from '../../context/GoldContext';
import { useAuth } from '../../context/AuthContext';
import { GoldButton } from './GoldButton';

export const CartDrawer: React.FC = () => {
  const {
    cart,
    products,
    isCartOpen,
    setIsCartOpen,
    updateCartQuantity,
    removeFromCart,
    clearCart,
    calculateProductPrice,
    addEnquiry
  } = useGold();
  const { user } = useAuth();

  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [showroom, setShowroom] = useState<
    'Hyderabad Flagship (Pot Market)' | 'Bengaluru Flagship (Commercial St)'
  >('Hyderabad Flagship (Pot Market)');
  const [orderSubmitted, setOrderSubmitted] = useState(false);

  useEffect(() => {
    if (user && isCartOpen) {
      setCustomerName((prev) => prev || user.name);
      setCustomerPhone((prev) => prev || user.phone);
      setCustomerEmail((prev) => prev || user.email);
    }
  }, [user, isCartOpen]);

  useEffect(() => {
    if (!isCartOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsCartOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isCartOpen, setIsCartOpen]);

  const detailedItems = useMemo(() => {
    return cart
      .map((item) => {
        const product = products.find((p) => p.id === item.productId);
        if (!product) return null;
        const pricing = calculateProductPrice(product);
        return {
          ...item,
          product,
          pricing,
          lineTotal: pricing.total * item.quantity
        };
      })
      .filter((entry): entry is NonNullable<typeof entry> => entry !== null);
  }, [cart, products, calculateProductPrice]);

  const totals = useMemo(() => {
    return detailedItems.reduce(
      (acc, item) => ({
        subtotal: acc.subtotal + item.pricing.subtotal * item.quantity,
        gst: acc.gst + item.pricing.gst * item.quantity,
        grandTotal: acc.grandTotal + item.lineTotal
      }),
      { subtotal: 0, gst: 0, grandTotal: 0 }
    );
  }, [detailedItems]);

  if (!isCartOpen) return null;

  const whatsappSummary = encodeURIComponent(
    `Namaste Sri Ganesh Jewellery! I would like to reserve/order the following items from my Jewellery Cart:\n${detailedItems
      .map(
        (item, idx) =>
          `${idx + 1}. ${item.product.name} (${item.product.purity}, ${item.product.grossWeight}g) x${item.quantity} — ₹${item.lineTotal.toLocaleString('en-IN')}`
      )
      .join('\n')}\n\nEstimated Grand Total (incl. 3% GST): ₹${totals.grandTotal.toLocaleString('en-IN')}`
  );

  const handleCheckoutSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (detailedItems.length === 0) return;

    const itemSummary = detailedItems
      .map((item) => `${item.product.name} (${item.product.purity}) x${item.quantity}`)
      .join(', ');

    addEnquiry({
      customerName: customerName.trim(),
      phone: customerPhone.trim(),
      email: customerEmail.trim() || user?.email,
      productName:
        detailedItems.length === 1
          ? detailedItems[0].product.name
          : `Cart Order (${detailedItems.length} items)`,
      showroomLocation: showroom,
      occasion: 'Jewellery Cart Reservation / Order',
      notes: `Cart Items: ${itemSummary}. Estimated Total (incl. GST): ₹${totals.grandTotal.toLocaleString('en-IN')}.`,
      type: 'SHOWROOM_VIEWING'
    });

    clearCart();
    setOrderSubmitted(true);
    setTimeout(() => {
      setOrderSubmitted(false);
      setIsCartOpen(false);
    }, 2200);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/75 backdrop-blur-xs animate-in fade-in duration-200"
      role="dialog"
      aria-modal="true"
      aria-labelledby="cart-drawer-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) setIsCartOpen(false);
      }}
    >
      <div className="w-full max-w-md bg-[#120E0B] border-l border-[#5E4A28] h-full flex flex-col shadow-2xl">
        {/* Drawer Header */}
        <div className="p-5 border-b border-[#2D2419] flex items-center justify-between bg-[#16120E]">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xs bg-[#241B11] border border-[#6E5325] flex items-center justify-center text-[#E5B544]">
              <ShoppingBag className="w-4 h-4" />
            </div>
            <div>
              <h2 id="cart-drawer-title" className="font-serif text-lg font-bold text-[#FBF7F0]">
                Jewellery Bag
              </h2>
              <p className="text-[11px] text-[#9E9080]">
                {detailedItems.reduce((s, i) => s + i.quantity, 0)} item(s) • Priced at live bullion rate
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setIsCartOpen(false)}
            aria-label="Close cart"
            className="p-1.5 text-[#A89D8F] hover:text-[#FBF7F0] rounded-xs hover:bg-[#241C14] transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Drawer Body */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {orderSubmitted ? (
            <div className="py-16 text-center space-y-3">
              <CheckCircle2 className="w-12 h-12 text-emerald-400 mx-auto" />
              <h3 className="font-serif text-xl font-bold text-[#FBF7F0]">
                Reservation Confirmed!
              </h3>
              <p className="text-xs text-[#A89D8F] max-w-xs mx-auto leading-relaxed">
                Our Senior Karigar concierge will contact you shortly with hallmark HUID verification and showroom pickup details.
              </p>
            </div>
          ) : detailedItems.length === 0 ? (
            <div className="py-16 text-center space-y-4">
              <div className="w-14 h-14 mx-auto rounded-full bg-[#1C1610] border border-[#3A2E1F] flex items-center justify-center text-[#8A6D3B]">
                <ShoppingBag className="w-6 h-6" />
              </div>
              <div className="space-y-1">
                <h3 className="font-serif text-lg font-semibold text-[#FBF7F0]">
                  Your Jewellery Bag is Empty
                </h3>
                <p className="text-xs text-[#8A7E70] max-w-xs mx-auto">
                  Explore BIS 916 hallmarked necklaces, antique kadas, and 24K bullion coins to add them to your cart.
                </p>
              </div>
              <Link to="/catalog" onClick={() => setIsCartOpen(false)} className="inline-block">
                <GoldButton variant="primary" size="sm" icon={<ArrowRight className="w-3.5 h-3.5" />}>
                  Browse Collections
                </GoldButton>
              </Link>
            </div>
          ) : (
            <>
              <div className="space-y-3">
                {detailedItems.map(({ product, quantity, pricing, lineTotal }) => (
                  <div
                    key={product.id}
                    className="bg-[#18130E] border border-[#302619] rounded-xs p-3 flex gap-3"
                  >
                    <Link
                      to={`/product/${product.id}`}
                      onClick={() => setIsCartOpen(false)}
                      className="w-20 h-20 rounded-xs overflow-hidden bg-[#100D0A] border border-[#3A2E1F] shrink-0"
                    >
                      <img
                        src={product.images[0]}
                        alt={product.name}
                        className="w-full h-full object-cover"
                      />
                    </Link>

                    <div className="flex-1 min-w-0 flex flex-col justify-between">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <Link
                            to={`/product/${product.id}`}
                            onClick={() => setIsCartOpen(false)}
                            className="text-sm font-serif font-semibold text-[#FBF7F0] hover:text-[#E5B544] transition-colors line-clamp-1"
                          >
                            {product.name}
                          </Link>
                          <p className="text-[11px] text-[#9E9080]">
                            {product.purity} {product.hallmark} • {product.netGoldWeight}g net
                          </p>
                        </div>

                        <button
                          type="button"
                          onClick={() => removeFromCart(product.id)}
                          aria-label={`Remove ${product.name}`}
                          className="text-[#8A7E70] hover:text-rose-400 p-1 transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <div className="flex items-center justify-between gap-2 pt-2">
                        <div className="inline-flex items-center border border-[#3A2E1F] rounded-xs bg-[#120F0C]">
                          <button
                            type="button"
                            onClick={() => updateCartQuantity(product.id, quantity - 1)}
                            aria-label={`Decrease quantity of ${product.name}`}
                            className="p-1.5 text-[#A89D8F] hover:text-[#FBF7F0] cursor-pointer"
                          >
                            <Minus className="w-3 h-3" />
                          </button>
                          <span className="px-2.5 text-xs font-mono font-bold text-[#FBF7F0] tabular-nums">
                            {quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => updateCartQuantity(product.id, quantity + 1)}
                            aria-label={`Increase quantity of ${product.name}`}
                            className="p-1.5 text-[#A89D8F] hover:text-[#FBF7F0] cursor-pointer"
                          >
                            <Plus className="w-3 h-3" />
                          </button>
                        </div>

                        <div className="text-right">
                          <span className="text-xs font-bold text-[#E5B544] font-mono tabular-nums block">
                            ₹{lineTotal.toLocaleString('en-IN')}
                          </span>
                          {quantity > 1 && (
                            <span className="text-[10px] text-[#8A7E70] font-mono tabular-nums">
                              ₹{pricing.total.toLocaleString('en-IN')} each
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Price Totals */}
              <div className="bg-[#16120E] border border-[#3A2E1F] rounded-xs p-4 space-y-2 text-xs">
                <div className="flex justify-between text-[#A89D8F]">
                  <span>Gold & Making Subtotal:</span>
                  <span className="font-mono text-[#FBF7F0] tabular-nums">
                    ₹{totals.subtotal.toLocaleString('en-IN')}
                  </span>
                </div>
                <div className="flex justify-between text-[#A89D8F]">
                  <span>Govt. Bullion GST (3%):</span>
                  <span className="font-mono text-[#FBF7F0] tabular-nums">
                    ₹{totals.gst.toLocaleString('en-IN')}
                  </span>
                </div>
                <div className="pt-2 border-t border-[#2B2317] flex justify-between items-center text-sm font-bold">
                  <span className="text-[#E5B544]">Estimated Cart Total:</span>
                  <span className="text-lg font-serif text-[#E5B544] tabular-nums">
                    ₹{totals.grandTotal.toLocaleString('en-IN')}
                  </span>
                </div>
                <div className="flex items-center gap-1.5 text-[10px] text-emerald-400 pt-1">
                  <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
                  <span>BIS 916 HUID Laser Hallmarked • Live Rate Protected</span>
                </div>
              </div>

              {/* Order Reservation Form */}
              <form onSubmit={handleCheckoutSubmit} className="bg-[#16120E] border border-[#352B1E] rounded-xs p-4 space-y-3">
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#D4AF37] block">
                  Reserve Cart Items / Request Invoice
                </span>
                <input
                  type="text"
                  required
                  placeholder="Full Name *"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  className="w-full bg-[#100D0A] border border-[#3A2E1F] rounded-xs px-3 py-2 text-xs text-[#FBF7F0] focus:outline-none focus:border-[#E5B544]"
                />
                <input
                  type="tel"
                  required
                  placeholder="Mobile Number *"
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  className="w-full bg-[#100D0A] border border-[#3A2E1F] rounded-xs px-3 py-2 text-xs text-[#FBF7F0] focus:outline-none focus:border-[#E5B544]"
                />
                <input
                  type="email"
                  placeholder="Email (for itemized quote)"
                  value={customerEmail}
                  onChange={(e) => setCustomerEmail(e.target.value)}
                  className="w-full bg-[#100D0A] border border-[#3A2E1F] rounded-xs px-3 py-2 text-xs text-[#FBF7F0] focus:outline-none focus:border-[#E5B544]"
                />
                <select
                  value={showroom}
                  onChange={(e) =>
                    setShowroom(
                      e.target.value as
                        | 'Hyderabad Flagship (Pot Market)'
                        | 'Bengaluru Flagship (Commercial St)'
                    )
                  }
                  className="w-full bg-[#100D0A] border border-[#3A2E1F] rounded-xs px-3 py-2 text-xs text-[#FBF7F0] focus:outline-none focus:border-[#E5B544]"
                >
                  <option value="Hyderabad Flagship (Pot Market)">Hyderabad Flagship (Pot Market)</option>
                  <option value="Bengaluru Flagship (Commercial St)">Bengaluru Flagship (Commercial St)</option>
                </select>

                <GoldButton type="submit" variant="primary" size="md" className="w-full">
                  Confirm Cart Reservation
                </GoldButton>
              </form>
            </>
          )}
        </div>

        {/* Footer Actions */}
        {detailedItems.length > 0 && !orderSubmitted && (
          <div className="p-4 border-t border-[#2D2419] bg-[#16120E] flex items-center gap-2">
            <a
              href={`https://wa.me/919542979999?text=${whatsappSummary}`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex-1 inline-flex items-center justify-center gap-1.5 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold py-2.5 px-3 rounded-xs uppercase tracking-wider transition-colors"
            >
              <MessageCircle className="w-3.5 h-3.5 fill-current" />
              <span>Order via WhatsApp</span>
            </a>

            <button
              type="button"
              onClick={clearCart}
              className="px-3 py-2.5 text-xs font-semibold text-[#A89D8F] hover:text-rose-300 bg-[#1C1611] border border-[#3A2E1F] rounded-xs transition-colors cursor-pointer"
            >
              Clear
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
