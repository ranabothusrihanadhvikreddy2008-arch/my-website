import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck, Lock, ArrowRight, Home as HomeIcon, CheckCircle } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { GoldButton } from '../../components/common/GoldButton';

export const AdminLogout: React.FC = () => {
  const { logout } = useAuth();

  useEffect(() => {
    logout();
  }, []);

  return (
    <div className="min-h-screen bg-[#F5EFE6] text-black flex items-center justify-center p-4 py-12">
      <div className="w-full max-w-md bg-gradient-to-b from-[#FAF6EE] to-[#EFE6D5] border-2 border-[#B89F72] rounded-sm p-6 sm:p-8 shadow-2xl text-center space-y-6 relative overflow-hidden">
        {/* Decorative corner accents */}
        <div className="absolute top-0 left-0 w-6 h-6 border-t-2 border-l-2 border-[#E5B544]" />
        <div className="absolute top-0 right-0 w-6 h-6 border-t-2 border-r-2 border-[#E5B544]" />
        <div className="absolute bottom-0 left-0 w-6 h-6 border-b-2 border-l-2 border-[#E5B544]" />
        <div className="absolute bottom-0 right-0 w-6 h-6 border-b-2 border-r-2 border-[#E5B544]" />

        {/* Security Lock Icon */}
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-[#E5D8C3] border border-[#B89F72]  mb-1 shadow-gold-glow">
          <Lock className="w-8 h-8" />
        </div>

        {/* Message */}
        <div className="space-y-2">
          <span className="text-[10px] font-bold tracking-[0.25em]  uppercase block">
            ADMINISTRATIVE TERMINAL
          </span>
          <h1 className="text-2xl sm:text-3xl font-serif font-bold ">
            Terminal Session Closed
          </h1>
          <p className="text-xs  max-w-xs mx-auto leading-relaxed">
            Staff credentials and administrative privileges have been revoked for this session. Inventory database and rate modification keys are securely locked.
          </p>
        </div>

        {/* Security badge */}
        <div className="inline-flex items-center gap-2 bg-[#EFE6D5] border border-[#B89F72] px-3.5 py-1.5 rounded-full text-[11px] ">
          <ShieldCheck className="w-4 h-4 " />
          <span>Vault Locked • TLS 1.3 Certified</span>
        </div>

        {/* Actions */}
        <div className="space-y-3 pt-2">
          <Link to="/admin/login" className="block w-full">
            <GoldButton variant="primary" className="w-full" size="lg">
              Re-authenticate as Bullion Master
            </GoldButton>
          </Link>

          <Link to="/home" className="block w-full">
            <GoldButton variant="outline" className="w-full" size="md">
              Return to Public Storefront
            </GoldButton>
          </Link>

          <div className="pt-2">
            <Link
              to="/portal/login"
              className="text-xs   hover:underline"
            >
              Need Customer Passbook? Switch to Customer Login
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};
