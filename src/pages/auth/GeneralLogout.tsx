import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle, Crown, Lock, User, Home as HomeIcon, ShieldCheck } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { GoldButton } from '../../components/common/GoldButton';

export const GeneralLogout: React.FC = () => {
  const { logout } = useAuth();

  useEffect(() => {
    logout();
  }, []);

  return (
    <div className="min-h-screen bg-[#F5EFE6] text-black flex items-center justify-center p-4 py-12">
      <div className="w-full max-w-md bg-gradient-to-b from-[#FAF6EE] to-[#EFE6D5] border-2 border-[#B89F72] rounded-sm p-6 sm:p-8 shadow-2xl text-center space-y-6 relative overflow-hidden">
        {/* Decorative gold corner notches */}
        <div className="absolute top-0 left-0 w-6 h-6 border-t-2 border-l-2 border-[#D4AF37]" />
        <div className="absolute top-0 right-0 w-6 h-6 border-t-2 border-r-2 border-[#D4AF37]" />
        <div className="absolute bottom-0 left-0 w-6 h-6 border-b-2 border-l-2 border-[#D4AF37]" />
        <div className="absolute bottom-0 right-0 w-6 h-6 border-b-2 border-r-2 border-[#D4AF37]" />

        {/* Icon */}
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-[#E3EDE0] border border-emerald-600/60  mb-1">
          <CheckCircle className="w-8 h-8" />
        </div>

        {/* Header */}
        <div className="space-y-2">
          <span className="text-[10px] font-bold tracking-[0.25em]  uppercase block">
            SRI GANESH JEWELLERY
          </span>
          <h1 className="text-2xl sm:text-3xl font-serif font-bold ">
            Successfully Signed Out
          </h1>
          <p className="text-xs  max-w-xs mx-auto leading-relaxed">
            All active portal sessions have been safely cleared from this browser. You can sign in back to either the Customer Portal or Admin Terminal below.
          </p>
        </div>

        {/* Security badge */}
        <div className="inline-flex items-center gap-2 bg-[#EFE6D5] border border-[#D2C3AB] px-3.5 py-1.5 rounded-full text-[11px] ">
          <ShieldCheck className="w-4 h-4" />
          <span>Session Cleaned • Security Preserved</span>
        </div>

        {/* Navigation Portals */}
        <div className="grid grid-cols-2 gap-3 pt-2">
          <Link to="/portal/login" className="block">
            <button className="w-full py-2.5 px-3 bg-[#E5D8C3] hover:bg-[#E5D8C3]  border border-[#B89F72] text-xs font-bold rounded-xs uppercase tracking-wider flex items-center justify-center gap-1.5 transition-colors cursor-pointer">
              <User className="w-3.5 h-3.5" />
              <span>Customer Portal</span>
            </button>
          </Link>

          <Link to="/admin/login" className="block">
            <button className="w-full py-2.5 px-3 bg-[#EFE6D5] hover:bg-[#E5D8C3]  border border-[#B89F72] text-xs font-bold rounded-xs uppercase tracking-wider flex items-center justify-center gap-1.5 transition-colors cursor-pointer">
              <Lock className="w-3.5 h-3.5" />
              <span>Admin Terminal</span>
            </button>
          </Link>
        </div>

        <div className="pt-2">
          <Link to="/home" className="inline-flex items-center gap-1.5 text-xs   hover:underline">
            <HomeIcon className="w-3.5 h-3.5" />
            <span>Return to Storefront Home</span>
          </Link>
        </div>
      </div>
    </div>
  );
};
