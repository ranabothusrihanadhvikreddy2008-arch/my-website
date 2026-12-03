import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import {
  ShieldCheck,
  Lock,
  Sparkles,
  KeyRound,
  Mail,
  ArrowRight,
  UserCheck,
  Crown,
  Landmark,
  Search,
  CheckCircle,
  XCircle,
  Eye,
  EyeOff
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { GoldButton } from '../../components/common/GoldButton';
import { motion } from 'framer-motion';
import {
  JewelleryAuthBackdrop,
  JewelleryCrestHalo,
  JewelleryCardShimmer,
  JewelleryShowcaseStage
} from '../../components/common/JewelleryAuthAnimations';

export const AdminLogin: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const redirect = searchParams.get('redirect') || '/admin';
  const { login, loginAsDemoAdmin, checkEmailExists } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(true); // "show the password don't hide" - default visible!
  const [errorMsg, setErrorMsg] = useState('');
  const [loading, setLoading] = useState(false);

  // Live admin email existence check
  const [emailCheck, setEmailCheck] = useState<{
    checked: boolean;
    exists: boolean;
    message: string;
    userName?: string;
  }>({
    checked: false,
    exists: false,
    message: ''
  });

  useEffect(() => {
    if (!email.trim()) {
      setEmailCheck({ checked: false, exists: false, message: '' });
      return;
    }
    const res = checkEmailExists(email, 'admin');
    setEmailCheck({
      checked: true,
      exists: res.exists,
      message: res.message,
      userName: res.user?.name || 'Srihan'
    });
  }, [email]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setLoading(true);

    try {
      const result = await login(email, password, 'admin');
      if (result.success) {
        navigate(redirect);
      } else {
        setErrorMsg(result.message || 'Invalid bullion administrator credentials.');
      }
    } catch {
      setErrorMsg('Terminal connection failed. Please retry.');
    } finally {
      setLoading(false);
    }
  };

  const handleQuickAdmin = () => {
    loginAsDemoAdmin();
    navigate(redirect);
  };

  return (
    <div className="min-h-screen bg-[#F5EFE6] text-black flex items-center justify-center p-4 py-10 relative overflow-hidden">
      <JewelleryAuthBackdrop />
      <div className="relative z-10 w-full max-w-5xl grid grid-cols-1 lg:grid-cols-2 gap-8 items-stretch">
        <JewelleryShowcaseStage portalLabel="ADMIN PORTAL • BULLION DESK" />

        <motion.div
          initial={{ opacity: 0, y: 18, scale: 0.985 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.45, ease: 'easeOut' }}
          className="relative w-full bg-gradient-to-b from-[#FAF6EE] to-[#EFE6D5] border-2 border-[#B89F72] rounded-sm p-6 sm:p-8 shadow-2xl space-y-6 overflow-hidden"
        >
        <JewelleryCardShimmer />
        {/* Subtle security mesh corners */}
        <div className="absolute top-0 left-0 w-8 h-8 border-t-2 border-l-2 border-[#E5B544]" />
        <div className="absolute top-0 right-0 w-8 h-8 border-t-2 border-r-2 border-[#E5B544]" />
        <div className="absolute bottom-0 left-0 w-8 h-8 border-b-2 border-l-2 border-[#E5B544]" />
        <div className="absolute bottom-0 right-0 w-8 h-8 border-b-2 border-r-2 border-[#E5B544]" />

        {/* Header */}
        <div className="text-center space-y-2">
          <JewelleryCrestHalo>
            <Lock className="w-6 h-6" />
          </JewelleryCrestHalo>
          <div>
            <span className="text-[10px] font-bold tracking-[0.25em]  uppercase block">
              ADMIN PORTAL
            </span>
            <h1 className="text-2xl sm:text-3xl font-serif font-bold ">
              Staff & Vault Login
            </h1>
          </div>
          <p className="text-xs ">
            Authorized Goldsmith & Bullion Controller Terminal.
          </p>
        </div>

        {/* Security badge */}
        <div className="flex items-center justify-between bg-[#FAF6EE] border border-[#D2C3AB] p-2.5 rounded-xs text-[11px] ">
          <div className="flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4 " />
            <span>Restricted Access Terminal</span>
          </div>
          <span className=" font-mono font-semibold">IBJA Gateway</span>
        </div>

        {/* Admin Credentials Note */}
        <div className="bg-[#EFE6D5] border border-[#B89F72] rounded-xs p-3.5 space-y-2">
          <div className="flex items-center justify-between text-xs font-bold ">
            <span className="flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Admin Portal Access</span>
            </span>
            <span className="text-[10px]  font-mono">Manual Entry</span>
          </div>

          <p className="text-[11px] ">
            Please enter your administrator terminal credentials below:
          </p>

          <div className="text-[10px] font-mono  bg-[#FAF6EE] p-2 rounded-xs border border-[#D2C3AB] flex flex-wrap gap-x-3 gap-y-1">
            <span>Email: <strong>admin@sgbw.com</strong></span>
            <span>Password: <strong>admin123</strong></span>
          </div>
        </div>

        {errorMsg && (
          <div className="p-3 bg-[#F3DFDD] border border-red-800  text-xs rounded-xs">
            {errorMsg}
          </div>
        )}

        {/* Admin Login Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="text-xs font-semibold uppercase tracking-wider ">
                Admin Terminal Email
              </label>
              <span className="text-[10px]  flex items-center gap-1">
                <Search className="w-3 h-3 " />
                <span>Bullion Master Check</span>
              </span>
            </div>
            <div className="relative">
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter administrator email (admin@sgbw.com)"
                className={`w-full bg-[#FAF6EE] border rounded-xs pl-9 pr-3.5 py-2.5 text-xs  focus:outline-none transition-colors ${
                  emailCheck.checked
                    ? emailCheck.exists
                      ? 'border-emerald-600 focus:border-emerald-500'
                      : 'border-rose-600 focus:border-rose-500'
                    : 'border-[#D2C3AB] focus:border-[#E5B544]'
                }`}
              />
              <Mail className="w-4 h-4  absolute left-3 top-3" />
            </div>

            {/* Email Existence Live Status Badge */}
            {emailCheck.checked && (
              <div
                className={`mt-1.5 p-2 rounded-xs text-[11px] flex items-center justify-between gap-2 border ${
                  emailCheck.exists
                    ? 'bg-[#E3EDE0] border-emerald-800 '
                    : 'bg-[#F3DFDD] border-rose-800 '
                }`}
              >
                <div className="flex items-center gap-1.5 truncate">
                  {emailCheck.exists ? (
                    <CheckCircle className="w-3.5 h-3.5  shrink-0" />
                  ) : (
                    <XCircle className="w-3.5 h-3.5  shrink-0" />
                  )}
                  <span className="truncate">
                    {emailCheck.exists
                      ? `✓ Authorized Terminal Account: ${emailCheck.userName || 'Srihan'}`
                      : `✕ Unauthorized: "${email}" is not an administrative email`}
                  </span>
                </div>
              </div>
            )}
          </div>

          <div>
            <div className="flex items-center justify-between mb-1">
              <div className="flex items-center gap-2">
                <label className="text-xs font-semibold uppercase tracking-wider ">
                  Staff Security Key / Password
                </label>
                <span className="text-[10px]  font-mono font-bold bg-[#E3EDE0] border border-emerald-800/60 px-1.5 py-0.2 rounded-xs">
                  {showPassword ? 'Password Visible' : 'Password Hidden'}
                </span>
              </div>

              {/* Show/Hide Password Toggle */}
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="text-[11px]   flex items-center gap-1 cursor-pointer font-medium"
              >
                {showPassword ? (
                  <>
                    <EyeOff className="w-3.5 h-3.5" />
                    <span>Hide</span>
                  </>
                ) : (
                  <>
                    <Eye className="w-3.5 h-3.5" />
                    <span>Show</span>
                  </>
                )}
              </button>
            </div>

            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                required
                placeholder="Enter security password (admin123)"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-[#FAF6EE] border border-[#D2C3AB] rounded-xs pl-9 pr-24 py-2.5 text-xs  focus:outline-none focus:border-[#E5B544] font-mono tracking-wider"
              />
              <KeyRound className="w-4 h-4  absolute left-3 top-3" />

              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-2.5 top-2 px-2 py-1 bg-[#EFE6D5] hover:bg-[#E5D8C3] border border-[#B89F72] rounded-xs  flex items-center gap-1 text-[10px] font-bold uppercase transition-colors cursor-pointer"
              >
                {showPassword ? (
                  <>
                    <EyeOff className="w-3 h-3 " />
                    <span>Shown</span>
                  </>
                ) : (
                  <>
                    <Eye className="w-3 h-3 " />
                    <span className="">Hidden</span>
                  </>
                )}
              </button>
            </div>

            <div className="flex items-center justify-between text-[10px]  mt-1">
              <span>Security Key: admin123</span>
              <span className=" font-mono">Plain text visible by default</span>
            </div>
          </div>

          <GoldButton
            type="submit"
            variant="primary"
            className="w-full"
            size="lg"
            disabled={loading}
          >
            {loading ? 'Validating...' : 'Authenticate & Open Admin Portal'}
          </GoldButton>
        </form>

        {/* Links */}
        <div className="space-y-3 pt-3 border-t border-[#DDD0BC] text-center text-xs">
          <div className="flex items-center justify-center gap-1 ">
            <span>Looking for Scheme Passbook?</span>
            <Link to="/portal/login" className=" hover:underline font-semibold">
              User Portal Login
            </Link>
          </div>

          <div>
            <Link to="/home" className="  text-[11px] hover:underline">
              ← Return to Sri Ganesh Storefront
            </Link>
          </div>
        </div>
        </motion.div>
      </div>
    </div>
  );
};
