import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import {
  Crown,
  Sparkles,
  ShieldCheck,
  KeyRound,
  Phone,
  Mail,
  ArrowRight,
  UserCheck,
  Lock,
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

export const CustomerLogin: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const redirect = searchParams.get('redirect') || '/home';
  const { login, loginAsDemoCustomer, checkEmailExists } = useAuth();

  const [identifier, setIdentifier] = useState('');
  const [secret, setSecret] = useState('');
  const [useOtp, setUseOtp] = useState(false);
  const [showPassword, setShowPassword] = useState(true); // "show the password don't hide" - default visible!
  const [errorMsg, setErrorMsg] = useState('');
  const [loading, setLoading] = useState(false);

  // Live email existence check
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
    if (!identifier.trim()) {
      setEmailCheck({ checked: false, exists: false, message: '' });
      return;
    }
    const res = checkEmailExists(identifier, 'customer');
    setEmailCheck({
      checked: true,
      exists: res.exists,
      message: res.message,
      userName: res.user?.name || 'Srihan'
    });
  }, [identifier]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setLoading(true);

    try {
      const result = await login(identifier, secret, 'customer');
      if (result.success) {
        navigate(redirect);
      } else {
        setErrorMsg(result.message || 'Invalid customer credentials');
      }
    } catch {
      setErrorMsg('Login failed. Please verify your details.');
    } finally {
      setLoading(false);
    }
  };

  const handleQuickCustomer = () => {
    loginAsDemoCustomer();
    navigate(redirect);
  };

  return (
    <div className="min-h-screen bg-[#F5EFE6] text-black flex items-center justify-center p-4 py-10 relative overflow-hidden">
      <JewelleryAuthBackdrop />
      <div className="relative z-10 w-full max-w-5xl grid grid-cols-1 lg:grid-cols-2 gap-8 items-stretch">
        <JewelleryShowcaseStage portalLabel="USER PORTAL • SWARNA SANCHAY" />

        <motion.div
          initial={{ opacity: 0, y: 18, scale: 0.985 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.45, ease: 'easeOut' }}
          className="relative w-full bg-gradient-to-b from-[#FAF6EE] to-[#EFE6D5] border-2 border-[#B89F72] rounded-sm p-6 sm:p-8 shadow-2xl space-y-6 overflow-hidden"
        >
        <JewelleryCardShimmer />
        {/* Subtle decorative gold corner notches */}
        <div className="absolute top-0 left-0 w-8 h-8 border-t-2 border-l-2 border-[#D4AF37]" />
        <div className="absolute top-0 right-0 w-8 h-8 border-t-2 border-r-2 border-[#D4AF37]" />
        <div className="absolute bottom-0 left-0 w-8 h-8 border-b-2 border-l-2 border-[#D4AF37]" />
        <div className="absolute bottom-0 right-0 w-8 h-8 border-b-2 border-r-2 border-[#D4AF37]" />

        {/* Brand Header */}
        <div className="text-center space-y-2">
          <JewelleryCrestHalo>
            <Crown className="w-6 h-6" />
          </JewelleryCrestHalo>
          <div>
            <span className="text-[10px] font-bold tracking-[0.25em]  uppercase block">
              USER PORTAL
            </span>
            <h1 className="text-2xl sm:text-3xl font-serif font-bold ">
              Passbook Login
            </h1>
          </div>
          <p className="text-xs ">
            Swarna Sanchay Digital Passbook & Monthly Accumulation Sanctum.
          </p>
        </div>

        {/* Security badge */}
        <div className="flex items-center justify-between bg-[#FAF6EE] border border-[#D2C3AB] p-2.5 rounded-xs text-[11px] ">
          <div className="flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4 " />
            <span>256-Bit SSL Encrypted Vault</span>
          </div>
          <span className=" font-semibold">BIS 916 Compliant</span>
        </div>

        {/* Customer Credentials Note */}
        <div className="bg-[#EFE6D5] border border-[#B89F72] rounded-xs p-3.5 space-y-2">
          <div className="flex items-center justify-between text-xs font-bold ">
            <span className="flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>User Portal Sign In</span>
            </span>
            <span className="text-[10px]  font-mono">Manual Entry</span>
          </div>

          <p className="text-[11px] ">
            Please enter your registered credentials below to access your passbook.
          </p>

          <div className="text-[10px] font-mono  bg-[#FAF6EE] p-2 rounded-xs border border-[#D2C3AB] flex flex-wrap gap-x-3 gap-y-1">
            <span>Email: <strong>srihan@example.com</strong></span>
            <span>Mobile: <strong>+91 95429 79999</strong></span>
            <span>Password: <strong>customer123</strong> (OTP: <strong>123456</strong>)</span>
          </div>
        </div>

        {errorMsg && (
          <div className="p-3 bg-[#F3DFDD] border border-red-800  text-xs rounded-xs">
            {errorMsg}
          </div>
        )}

        {/* Login Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="text-xs font-semibold uppercase tracking-wider ">
                Registered Mobile Number or Email
              </label>
              <span className="text-[10px]  flex items-center gap-1">
                <Search className="w-3 h-3 " />
                <span>Live Verification</span>
              </span>
            </div>
            <div className="relative">
              <input
                type="text"
                required
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                placeholder="Enter registered mobile (+91 95429 79999) or email"
                className={`w-full bg-[#FAF6EE] border rounded-xs pl-9 pr-3.5 py-2.5 text-xs  focus:outline-none transition-colors ${
                  emailCheck.checked
                    ? emailCheck.exists
                      ? 'border-emerald-600 focus:border-emerald-500'
                      : 'border-rose-600 focus:border-rose-500'
                    : 'border-[#D2C3AB] focus:border-[#E5B544]'
                }`}
              />
              <Phone className="w-4 h-4  absolute left-3 top-3" />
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
                      ? `✓ Account Exists: ${emailCheck.userName || 'Srihan'}`
                      : `✕ Not Found: "${identifier}" is not registered`}
                  </span>
                </div>

                {!emailCheck.exists && (
                  <Link
                    to="/login"
                    className="text-[10px] bg-[#F3DFDD] hover:bg-[#F3DFDD]  font-bold px-2 py-0.5 rounded-xs shrink-0"
                  >
                    Register
                  </Link>
                )}
              </div>
            )}
          </div>

          <div>
            <div className="flex items-center justify-between mb-1">
              <div className="flex items-center gap-2">
                <label className="text-xs font-semibold uppercase tracking-wider ">
                  {useOtp ? 'Mock OTP (123456)' : 'Account Password'}
                </label>
                <span className="text-[10px]  font-mono font-bold bg-[#E3EDE0] border border-emerald-800/60 px-1.5 py-0.2 rounded-xs">
                  {showPassword ? 'Password Visible' : 'Password Hidden'}
                </span>
              </div>

              <div className="flex items-center gap-3">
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

                <button
                  type="button"
                  onClick={() => {
                    setUseOtp(!useOtp);
                    setSecret('');
                  }}
                  className="text-[11px]   hover:underline cursor-pointer"
                >
                  {useOtp ? 'Use Password' : 'Login with OTP (123456)'}
                </button>
              </div>
            </div>

            <div className="relative">
              <input
                type={showPassword || useOtp ? 'text' : 'password'}
                required
                placeholder={useOtp ? 'Enter 6-digit OTP (e.g. 123456)' : 'Enter password (e.g. customer123)'}
                value={secret}
                onChange={(e) => setSecret(e.target.value)}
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
            <div className="text-[10px]  mt-1">
              Hint: customer123 (or OTP 123456) • Plain text visible by default
            </div>
          </div>

          <GoldButton
            type="submit"
            variant="primary"
            className="w-full"
            size="lg"
            disabled={loading}
          >
            {loading ? 'Authenticating...' : 'Sign In to User Portal'}
          </GoldButton>
        </form>

        {/* Portal Switch & Footer */}
        <div className="space-y-3 pt-3 border-t border-[#DDD0BC] text-center text-xs">
          <div className="flex items-center justify-center gap-1 ">
            <span>Store Administrator or Goldsmith?</span>
            <Link to="/admin/login" className=" hover:underline font-semibold flex items-center gap-1">
              <Lock className="w-3 h-3" />
              <span>Admin Portal Login</span>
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
