import React from 'react';
import { Link, useLocation, useNavigate, Outlet, Navigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Receipt,
  Gift,
  User as UserIcon,
  LogOut,
  ArrowLeft,
  Crown,
  ShieldCheck
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export const PortalLayout: React.FC = () => {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  // If customer is not logged in, redirect to Customer Portal login
  if (!user) {
    return <Navigate to="/portal/login" state={{ from: location }} replace />;
  }

  const handleLogout = () => {
    logout();
    navigate('/portal/logout');
  };

  const navItems = [
    { label: 'Passbook Overview', path: '/portal', icon: <LayoutDashboard className="w-4 h-4" /> },
    { label: 'Payment History', path: '/portal/payments', icon: <Receipt className="w-4 h-4" /> },
    { label: 'Redeem Bonus', path: '/portal/redeem', icon: <Gift className="w-4 h-4" /> },
    { label: 'My KYC & Nominee', path: '/portal/profile', icon: <UserIcon className="w-4 h-4" /> }
  ];

  return (
    <div className="min-h-screen bg-[#F5EFE6] text-black flex flex-col">
      {/* Top Header */}
      <header className="bg-[#FAF6EE] border-b border-[#D2C3AB] py-3.5 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <Link
              to="/home"
              className="text-xs   flex items-center gap-1 transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Back to Royal Storefront</span>
            </Link>

            <span className="">|</span>

            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-full bg-[#E5D8C3] border border-[#B89F72] flex items-center justify-center ">
                <Crown className="w-4 h-4" />
              </div>
              <span className="font-serif font-bold text-sm  uppercase tracking-wider hidden sm:inline">
                User Portal
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="text-right hidden sm:block">
              <span className="text-xs font-bold  block leading-tight">
                {user?.name || 'Srihan'}
              </span>
              <span className="text-[10px] ">
                {user?.phone || '+91 95429 79999'}
              </span>
            </div>

            <button
              onClick={handleLogout}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-[#EFE6D5] hover:bg-[#E5D8C3]   text-xs font-semibold rounded-xs border border-[#D2C3AB] transition-colors"
              title="Sign Out"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span className="hidden xs:inline">Sign Out</span>
            </button>
          </div>
        </div>
      </header>

      {/* Navigation Sub-bar */}
      <div className="bg-[#FAF6EE] border-b border-[#DDD0BC] px-4 sm:px-6">
        <div className="max-w-7xl mx-auto flex items-center gap-2 sm:gap-6 overflow-x-auto scrollbar-none py-2 text-xs">
          {navItems.map((item) => {
            const isActive = location.pathname === item.path;
            return (
              <Link
                key={item.path}
                to={item.path}
                className={`flex items-center gap-2 py-2 px-3 rounded-xs font-semibold uppercase tracking-wider shrink-0 transition-colors ${
                  isActive
                    ? 'bg-[#E5D8C3]  border border-[#B89F72]'
                    : '  hover:bg-[#EFE6D5]'
                }`}
              >
                {item.icon}
                <span>{item.label}</span>
              </Link>
            );
          })}
        </div>
      </div>

      {/* Main Content Body */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 lg:p-8">
        <Outlet />
      </main>
    </div>
  );
};
