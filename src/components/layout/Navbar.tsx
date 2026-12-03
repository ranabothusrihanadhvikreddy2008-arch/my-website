import React, { useState, useRef, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  Menu,
  X,
  Calendar,
  MessageCircle,
  MapPin,
  ShieldCheck,
  Search,
  User as UserIcon,
  Crown,
  Lock,
  LogOut,
  ChevronDown,
  Sparkles,
  Layers,
  ArrowRight,
  ShoppingBag
} from 'lucide-react';
import { useGold } from '../../context/GoldContext';
import { useAuth } from '../../context/AuthContext';
import { BookViewingModal } from '../common/BookViewingModal';

export const Navbar: React.FC = () => {
  const { goldRates, cartCount, setIsCartOpen } = useGold();
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isViewingModalOpen, setIsViewingModalOpen] = useState(false);
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Close dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setUserDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const navLinks = [
    { name: 'Showroom Home', path: '/home' },
    { name: 'Masterpiece Collections', path: '/catalog' },
    { name: '3D Images', path: '/home#3d-jewellery-gallery' },
    { name: 'Swarna Sanchay', path: '/schemes' },
    { name: 'Custom Design Studio', path: '/custom-bridal' },
    { name: 'Bridal Guild', path: '/catalog?category=bridal' },
    { name: 'Showrooms', path: '/showrooms' }
  ];

  const marqueeItems = [
    'Antique Bangles & Kadas',
    'Temple Lakshmi Chokers',
    'Chains & Mangalsutra',
    'Kasu & Mango Malas',
    'Earrings & Jhumkas',
    'Royal Bridal Vaddanam',
    'HUID Laser Hallmarked 916',
    '100% Karatmeter Certified Bullion'
  ];

  const handleLogout = () => {
    const isUserAdmin = user?.role === 'admin';
    logout();
    setUserDropdownOpen(false);
    navigate(isUserAdmin ? '/admin/logout' : '/portal/logout');
  };

  return (
    <>
      <header className="sticky top-0 z-40 bg-[#F5EFE6]/95 backdrop-blur-md border-b border-[#D2C3AB]">
        {/* Top Utility Ticker Bar (Screen 1 Source of Truth) */}
        <div className="bg-[#FAF6EE] border-b border-[#DDD0BC] text-[11px]  py-1.5 px-4 sm:px-6">
          <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping" />
              <span className="font-medium ">
                Live Bullion:{' '}
                <strong className="">
                  22K (916) ₹{goldRates.gold22k.toLocaleString('en-IN')}/g
                </strong>{' '}
                | <strong className="">24K ₹{goldRates.gold24k.toLocaleString('en-IN')}/g</strong>
              </span>
            </div>

            <div className="hidden md:flex items-center gap-2  tracking-widest uppercase text-[10px] font-semibold">
              <span>✦ ESTD. 1978</span>
              <span>•</span>
              <span>HYDERABAD & BENGALURU SANCTUM ✦</span>
            </div>

            <div className="flex items-center gap-3 sm:gap-4">
              <a
                href="https://wa.me/919542979999"
                target="_blank"
                rel="noopener noreferrer"
                className="hidden sm:inline-flex items-center gap-1   transition-colors"
              >
                <MessageCircle className="w-3 h-3 fill-current" />
                <span>Direct Karigar WhatsApp</span>
              </a>

              <Link
                to="/showrooms"
                className="inline-flex items-center gap-1  transition-colors"
              >
                <MapPin className="w-3 h-3 " />
                <span className="hidden xs:inline">Store Sanctums</span>
              </Link>

              <span className="inline-flex items-center gap-1 bg-[#E5D8C3]  px-1.5 py-0.5 rounded-xs border border-[#B89F72] text-[10px] font-bold">
                <ShieldCheck className="w-3 h-3 " />
                <span>BIS 916</span>
              </span>
            </div>
          </div>
        </div>

        {/* Main Navbar */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3.5 flex items-center justify-between gap-4">
          {/* Brand Logo & Royal Crest */}
          <Link to="/home" className="flex items-center gap-3 group">
            <div className="relative w-11 h-11 sm:w-12 sm:h-12 rounded-full bg-gradient-to-br from-[#FAF6EE] via-[#F5EFE6] to-[#EFE6D5] border-2 border-[#B89F72] flex items-center justify-center  shadow-md group-hover:border-[#E5B544] group-hover:shadow-[0_0_20px_rgba(212,175,55,0.4)] transition-all">
              <Crown className="w-5 h-5 sm:w-6 sm:h-6  group-hover:scale-110 transition-transform duration-300" />
              <div className="absolute inset-0 rounded-full border border-[#D4AF37]/30 animate-pulse pointer-events-none" />
            </div>
            <div className="flex flex-col">
              <span className="font-serif text-lg sm:text-xl font-bold tracking-[0.14em]   transition-colors uppercase leading-tight">
                Sri Ganesh Jewellery
              </span>
              <span className="text-[9px] tracking-[0.24em]  font-semibold uppercase leading-tight flex items-center gap-1">
                <span>Tradition Crafted in Gold</span>
                <span>•</span>
                <span className="">Purity Certified 916</span>
              </span>
            </div>
          </Link>

          {/* Desktop Nav Links */}
          <nav className="hidden lg:flex items-center gap-6 xl:gap-8">
            {navLinks.map((link) => {
              const isActive = location.pathname === link.path;
              return (
                <Link
                  key={link.name}
                  to={link.path}
                  className={`text-xs font-semibold tracking-wider uppercase transition-colors relative py-1 ${
                    isActive
                      ? ''
                      : ' '
                  }`}
                >
                  {link.name}
                  {isActive && (
                    <span className="absolute bottom-0 left-0 right-0 h-[2px] bg-[#E5B544] shadow-[0_0_8px_#E5B544]" />
                  )}
                </Link>
              );
            })}
          </nav>

          {/* Right Action Controls: Unique Portal Access & User Controls */}
          <div className="flex items-center gap-2.5 sm:gap-3">
            {/* Catalog Quick Search */}
            <Link
              to="/catalog"
              className="p-2   hover:bg-[#EFE6D5] rounded-xs transition-colors hidden sm:flex"
              title="Search Masterpieces"
            >
              <Search className="w-4 h-4" />
            </Link>

            {/* Jewellery Cart Drawer Trigger */}
            <button
              type="button"
              onClick={() => setIsCartOpen(true)}
              aria-label="Open Jewellery Cart"
              title="Open Jewellery Cart"
              className="relative p-2   bg-[#EFE6D5] hover:bg-[#E5D8C3] border border-[#B89F72] rounded-xs transition-colors cursor-pointer"
            >
              <ShoppingBag className="w-4 h-4" />
              {cartCount > 0 && (
                <span className="absolute -top-1.5 -right-1.5 min-w-[18px] h-[18px] px-1 rounded-full bg-[#E5B544]  text-[10px] font-bold flex items-center justify-center tabular-nums shadow-sm">
                  {cartCount}
                </span>
              )}
            </button>

            {/* Portal Actions: Customer Portal + Admin Terminal */}
            {user ? (
              /* Signed In Profile Button + Dropdown */
              <div className="relative" ref={dropdownRef}>
                <button
                  type="button"
                  onClick={() => setUserDropdownOpen(!userDropdownOpen)}
                  className={`flex items-center gap-2 px-3 py-1.5 text-xs rounded-xs border transition-all cursor-pointer ${
                    user.role === 'admin'
                      ? 'bg-[#E5D8C3]  border-[#B89F72] hover:border-[#D4AF37]'
                      : 'bg-[#EFE6D5]  border-[#B89F72] hover:border-[#E5B544]'
                  }`}
                >
                  {user.role === 'admin' ? (
                    <Crown className="w-3.5 h-3.5 " />
                  ) : (
                    <UserIcon className="w-3.5 h-3.5 " />
                  )}
                  <span className="font-semibold uppercase tracking-wider text-[11px] max-w-[120px] truncate hidden sm:inline">
                    {user.name.split(' ')[0]} ({user.role === 'admin' ? 'Admin' : 'Member'})
                  </span>
                  <ChevronDown className="w-3 h-3 opacity-70" />
                </button>

                {/* Dropdown Menu */}
                {userDropdownOpen && (
                  <div className="absolute right-0 mt-2 w-64 bg-[#FAF6EE] border border-[#B89F72] rounded-sm shadow-2xl p-3 z-50 animate-in fade-in slide-in-from-top-2 duration-150">
                    <div className="pb-2.5 mb-2.5 border-b border-[#DDD0BC]">
                      <span className="text-[10px] uppercase tracking-wider font-bold  block">
                        {user.role === 'admin' ? 'Bullion Master Account' : 'Swarna Sanchay Passbook'}
                      </span>
                      <p className="text-xs font-bold  truncate mt-0.5">{user.name}</p>
                      <p className="text-[11px]  truncate">{user.email || user.phone}</p>
                    </div>

                    <div className="space-y-1">
                      <Link
                        to={user.role === 'admin' ? '/admin' : '/portal'}
                        onClick={() => setUserDropdownOpen(false)}
                        className="flex items-center justify-between px-2.5 py-2 text-xs   hover:bg-[#E5D8C3] rounded-xs transition-colors"
                      >
                        <span className="font-semibold">
                          {user.role === 'admin' ? 'Admin Terminal' : 'Passbook Dashboard'}
                        </span>
                        <ArrowRight className="w-3.5 h-3.5 " />
                      </Link>

                      {user.role === 'admin' ? (
                        <Link
                          to="/admin/gold-rates"
                          onClick={() => setUserDropdownOpen(false)}
                          className="flex items-center justify-between px-2.5 py-1.5 text-xs   hover:bg-[#E5D8C3] rounded-xs transition-colors"
                        >
                          <span>Live Rates Desk</span>
                        </Link>
                      ) : (
                        <Link
                          to="/portal/payments"
                          onClick={() => setUserDropdownOpen(false)}
                          className="flex items-center justify-between px-2.5 py-1.5 text-xs   hover:bg-[#E5D8C3] rounded-xs transition-colors"
                        >
                          <span>Payment Receipts</span>
                        </Link>
                      )}

                      <button
                        type="button"
                        onClick={handleLogout}
                        className="w-full flex items-center justify-between px-2.5 py-2 text-xs   hover:bg-[#F3DFDD] rounded-xs transition-colors pt-2 border-t border-[#DDD0BC] mt-1 cursor-pointer"
                      >
                        <span className="font-bold uppercase tracking-wider">Sign Out</span>
                        <LogOut className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              /* Signed Out: Separate Customer and Admin portal buttons */
              <div className="flex items-center gap-2">
                {/* Customer Portal Button */}
                <Link
                  to="/portal/login"
                  className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold uppercase tracking-wider   bg-[#EFE6D5] hover:bg-[#E5D8C3] border border-[#B89F72] hover:border-[#D4AF37] rounded-xs transition-all shadow-sm"
                  title="Swarna Sanchay Scheme Member Passbook"
                >
                  <UserIcon className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">User Portal</span>
                  <span className="sm:hidden">Portal</span>
                </Link>

                {/* Admin Terminal Button */}
                <Link
                  to="/admin/login"
                  className="flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-semibold uppercase tracking-wider   bg-[#FAF6EE] hover:bg-[#EFE6D5] border border-[#D2C3AB] hover:border-[#B89F72] rounded-xs transition-all hidden md:flex"
                  title="Staff & Goldsmith Admin Terminal"
                >
                  <Lock className="w-3.5 h-3.5 " />
                  <span>Admin Portal</span>
                </Link>
              </div>
            )}

            {/* Book Viewing Button */}
            <button
              onClick={() => setIsViewingModalOpen(true)}
              className="hidden sm:inline-flex items-center gap-1.5 bg-[#E5B544] hover:bg-[#F3C658]  text-xs font-bold px-3.5 py-2 rounded-xs uppercase tracking-wider transition-all duration-200 border border-[#ECC870] shadow-sm hover:shadow-gold-glow cursor-pointer"
            >
              <Calendar className="w-3.5 h-3.5" />
              <span>Book Viewing</span>
            </button>

            {/* Mobile Hamburger Menu Toggle */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="lg:hidden p-2   transition-colors cursor-pointer"
              aria-label="Toggle Navigation Menu"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>

        {/* Curated Salons Ticker / Marquee (Screen 1 Pattern) */}
        <div className="bg-[#FAF6EE] border-t border-[#DDD0BC] py-1.5 px-4 overflow-hidden text-[10px] uppercase tracking-widest ">
          <div className="flex items-center justify-between max-w-7xl mx-auto">
            <span className=" font-bold shrink-0 mr-3 flex items-center gap-1">
              <Sparkles className="w-3 h-3" />
              <span>Curated Salons:</span>
            </span>
            <div className="flex-1 overflow-x-auto whitespace-nowrap scrollbar-none flex items-center gap-4 ">
              {marqueeItems.map((item, idx) => (
                <span key={idx} className="inline-flex items-center gap-4">
                  <Link
                    to="/catalog"
                    className=" transition-colors"
                  >
                    {item}
                  </Link>
                  <span className="">✦</span>
                </span>
              ))}
            </div>
            <div className="hidden sm:flex items-center gap-2 shrink-0 ml-3  font-semibold">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>HUID Certified</span>
            </div>
          </div>
        </div>

        {/* Mobile Navigation Drawer */}
        {mobileMenuOpen && (
          <div className="lg:hidden bg-[#FAF6EE] border-b border-[#D2C3AB] px-5 py-6 space-y-5 animate-in slide-in-from-top-4 duration-200 shadow-2xl">
            <div className="flex flex-col space-y-3 pb-4 border-b border-[#D2C3AB]">
              {navLinks.map((link) => (
                <Link
                  key={link.name}
                  to={link.path}
                  onClick={() => setMobileMenuOpen(false)}
                  className="text-sm font-semibold tracking-wider uppercase   py-1 flex items-center justify-between"
                >
                  <span>{link.name}</span>
                  <ArrowRight className="w-4 h-4 " />
                </Link>
              ))}
            </div>

            {/* Portal Direct Access on Mobile */}
            <div className="space-y-2.5">
              <span className="text-[10px] font-bold uppercase tracking-[0.2em]  block">
                PORTALS & TERMINALS
              </span>

              <div className="grid grid-cols-2 gap-2.5">
                <Link
                  to={user?.role === 'customer' ? '/portal' : '/portal/login'}
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex flex-col items-center justify-center gap-1 bg-[#EFE6D5] border border-[#B89F72] hover:border-[#E5B544]  p-3 rounded-xs text-center transition-colors"
                >
                  <UserIcon className="w-4 h-4 " />
                  <span className="text-xs font-bold uppercase tracking-wider">User Portal</span>
                  <span className="text-[9px] ">Scheme Passbook</span>
                </Link>

                <Link
                  to={user?.role === 'admin' ? '/admin' : '/admin/login'}
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex flex-col items-center justify-center gap-1 bg-[#FAF6EE] border border-[#D2C3AB] hover:border-[#B89F72]  p-3 rounded-xs text-center transition-colors"
                >
                  <Lock className="w-4 h-4 " />
                  <span className="text-xs font-bold uppercase tracking-wider">Admin Portal</span>
                  <span className="text-[9px] ">Bullion & Rates</span>
                </Link>
              </div>

              {user && (
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    handleLogout();
                  }}
                  className="w-full flex items-center justify-center gap-2 py-2.5 bg-[#F3DFDD] border border-rose-800  text-xs font-bold uppercase tracking-wider rounded-xs cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>Sign Out ({user.name.split(' ')[0]})</span>
                </button>
              )}
            </div>

            {/* Book Viewing Button */}
            <div className="pt-2">
              <button
                onClick={() => {
                  setMobileMenuOpen(false);
                  setIsViewingModalOpen(true);
                }}
                className="w-full flex items-center justify-center gap-2 bg-[#E5B544] hover:bg-[#F3C658]  font-bold py-3 text-xs uppercase tracking-wider rounded-xs shadow-gold-glow cursor-pointer"
              >
                <Calendar className="w-4 h-4" />
                <span>Book Showroom Viewing Slot</span>
              </button>
            </div>
          </div>
        )}
      </header>

      {/* Book Viewing Modal */}
      <BookViewingModal
        isOpen={isViewingModalOpen}
        onClose={() => setIsViewingModalOpen(false)}
      />
    </>
  );
};
