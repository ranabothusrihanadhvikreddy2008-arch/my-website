import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import {
  ShieldCheck,
  User,
  KeyRound,
  Sparkles,
  CheckCircle,
  XCircle,
  ArrowRight,
  Lock,
  Crown,
  Phone,
  Mail,
  Search,
  UserPlus,
  HelpCircle,
  ChevronDown,
  ChevronUp,
  Eye,
  EyeOff
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { GoldButton } from '../../components/common/GoldButton';
import { motion, AnimatePresence } from 'framer-motion';
import {
  JewelleryAuthBackdrop,
  JewelleryCrestHalo,
  JewelleryCardShimmer,
  JewelleryShowcaseStage
} from '../../components/common/JewelleryAuthAnimations';

export const Login: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const roleParam = searchParams.get('role');
  const redirect = searchParams.get('redirect');
  const {
    login,
    loginAsDemoCustomer,
    loginAsDemoAdmin,
    user,
    logout,
    checkEmailExists,
    registeredUsers,
    register
  } = useAuth();

  const [activeTab, setActiveTab] = useState<'customer' | 'admin' | 'register'>(
    roleParam === 'admin' ? 'admin' : 'customer'
  );
  const [identifier, setIdentifier] = useState('');
  const [secret, setSecret] = useState('');
  const [useOtp, setUseOtp] = useState(false);
  const [showPassword, setShowPassword] = useState(true); // "show the password don't hide" - default visible!
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [loading, setLoading] = useState(false);

  // Email verification state
  const [emailCheckState, setEmailCheckState] = useState<{
    checked: boolean;
    exists: boolean;
    message: string;
    userName?: string;
  }>({
    checked: false,
    exists: false,
    message: ''
  });

  // Directory drawer toggle
  const [showDirectory, setShowDirectory] = useState(false);

  // Registration state
  const [regName, setRegName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPhone, setRegPhone] = useState('');
  const [regLoading, setRegLoading] = useState(false);

  // Live verification when identifier or tab changes
  useEffect(() => {
    if (!identifier.trim()) {
      setEmailCheckState({
        checked: false,
        exists: false,
        message: ''
      });
      return;
    }

    if (activeTab === 'register') return;

    const res = checkEmailExists(identifier, activeTab === 'admin' ? 'admin' : 'customer');
    setEmailCheckState({
      checked: true,
      exists: res.exists,
      message: res.message,
      userName: res.user?.name || 'Srihan'
    });
  }, [identifier, activeTab]);

  const handleTabSwitch = (tab: 'customer' | 'admin' | 'register') => {
    setActiveTab(tab);
    setErrorMsg('');
    setSuccessMsg('');
    setIdentifier('');
    setSecret('');
    if (tab === 'admin') {
      setUseOtp(false);
    }
  };

  const handleManualVerify = () => {
    setErrorMsg('');
    const res = checkEmailExists(identifier, activeTab === 'admin' ? 'admin' : 'customer');
    setEmailCheckState({
      checked: true,
      exists: res.exists,
      message: res.message,
      userName: res.user?.name || 'Srihan'
    });
    if (!res.exists) {
      setErrorMsg(`Verification Result: Email "${identifier}" does NOT exist in registered records.`);
    } else {
      setSuccessMsg(`Verification Result: ${res.message}`);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');
    setLoading(true);

    try {
      const result = await login(
        identifier,
        secret,
        activeTab === 'admin' ? 'admin' : 'customer'
      );
      if (result.success) {
        if (activeTab === 'admin' || identifier.toLowerCase() === 'admin@sgbw.com') {
          navigate(redirect || '/admin');
        } else {
          navigate(redirect || '/home');
        }
      } else {
        setErrorMsg(result.message || 'Invalid credentials');
      }
    } catch {
      setErrorMsg('Login failed. Please verify credentials.');
    } finally {
      setLoading(false);
    }
  };

  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');
    setRegLoading(true);

    try {
      const res = await register({
        name: regName || 'Srihan',
        email: regEmail,
        phone: regPhone
      });
      if (res.success) {
        navigate(redirect || '/home');
      } else {
        setErrorMsg(res.message || 'Registration failed');
      }
    } catch {
      setErrorMsg('Registration failed. Please try again.');
    } finally {
      setRegLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F5EFE6] text-black flex items-center justify-center p-4 py-10 relative overflow-hidden">
      <JewelleryAuthBackdrop />
      <div className="relative z-10 w-full max-w-5xl grid grid-cols-1 lg:grid-cols-2 gap-8 items-stretch">
        <JewelleryShowcaseStage
          portalLabel={
            activeTab === 'register'
              ? 'NEW PASSBOOK ENROLMENT • ESTD. 1978'
              : activeTab === 'admin'
                ? 'BULLION CONTROLLER TERMINAL'
                : 'SRI GANESH JEWELLERY • ESTD. 1978'
          }
        />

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

        {/* Header */}
        <div className="text-center space-y-2">
          <div className="flex justify-center">
            <JewelleryCrestHalo>
              {activeTab === 'admin' ? (
                <Lock className="w-5 h-5" />
              ) : activeTab === 'register' ? (
                <UserPlus className="w-5 h-5" />
              ) : (
                <Crown className="w-5 h-5" />
              )}
            </JewelleryCrestHalo>
          </div>
          <Link to="/home" className="inline-block group">
            <span className="text-[10px] font-bold tracking-[0.25em]  uppercase block  transition-colors">
              SRI GANESH JEWELLERY • ESTD 1978
            </span>
          </Link>
          <h1 className="text-2xl sm:text-3xl font-serif font-bold ">
            Portal Authentication
          </h1>
          <p className="text-xs ">
            Verified database login for User Portal & Admin Portal.
          </p>
        </div>

        {/* Active Session Notice if already logged in */}
        {user && (
          <div className="p-3 bg-[#EFE6D5] border border-[#B89F72]/60 rounded-xs space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className=" font-bold flex items-center gap-1.5">
                <CheckCircle className="w-3.5 h-3.5 " />
                <span>Active Session: Srihan</span>
              </span>
              <span className="text-[10px] uppercase font-bold  bg-[#E3EDE0] border border-emerald-800/60 px-1.5 py-0.5 rounded-xs">
                {user.role === 'admin' ? 'Admin Portal' : 'User Member'}
              </span>
            </div>
            <p className="text-xs ">
              Logged in as <strong>{user.name || 'Member'}</strong> ({user.email})
            </p>
            <div className="flex items-center gap-2 pt-1">
              <Link
                to={user.role === 'admin' ? '/admin' : '/portal'}
                className="flex-1 py-1.5 px-3 bg-[#E5B544] hover:bg-[#F3C658]  text-xs font-bold uppercase tracking-wider rounded-xs text-center transition-colors shadow-sm"
              >
                Go to {user.role === 'admin' ? 'Admin Portal' : 'User Portal'} →
              </Link>
              <button
                type="button"
                onClick={() => logout()}
                className="py-1.5 px-3 bg-[#E5D8C3] hover:bg-[#F3DFDD]   border border-[#D2C3AB] text-xs font-semibold rounded-xs transition-colors cursor-pointer"
              >
                Sign Out
              </button>
            </div>
          </div>
        )}

        {/* Portal Switcher Tabs: Customer, Admin, Register */}
        <div className="grid grid-cols-3 p-1 bg-[#FAF6EE] border border-[#D2C3AB] rounded-xs gap-1">
          <button
            type="button"
            onClick={() => handleTabSwitch('customer')}
            className={`py-2 px-1 text-[11px] font-bold uppercase tracking-wider rounded-xs flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
              activeTab === 'customer'
                ? 'bg-[#E5B544]  shadow-sm'
                : '  hover:bg-[#EFE6D5]'
            }`}
          >
            <User className="w-3 h-3" />
            <span>User Portal</span>
          </button>

          <button
            type="button"
            onClick={() => handleTabSwitch('admin')}
            className={`py-2 px-1 text-[11px] font-bold uppercase tracking-wider rounded-xs flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
              activeTab === 'admin'
                ? 'bg-[#E5B544]  shadow-sm'
                : '  hover:bg-[#EFE6D5]'
            }`}
          >
            <Lock className="w-3 h-3" />
            <span>Admin Portal</span>
          </button>

          <button
            type="button"
            onClick={() => handleTabSwitch('register')}
            className={`py-2 px-1 text-[11px] font-bold uppercase tracking-wider rounded-xs flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
              activeTab === 'register'
                ? 'bg-[#E5B544]  shadow-sm'
                : '  hover:bg-[#EFE6D5]'
            }`}
          >
            <UserPlus className="w-3 h-3" />
            <span>Register</span>
          </button>
        </div>

        {/* Test Credentials Reference Note (User must manually enter email and password) */}
        {activeTab !== 'register' && (
          <div className="bg-[#EFE6D5] border border-[#B89F72] rounded-xs p-3 space-y-1.5 text-xs">
            <div className="flex items-center justify-between font-semibold ">
              <span className="flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>{activeTab === 'customer' ? 'User Portal Sign In' : 'Admin Portal Sign In'}</span>
              </span>
              <span className="text-[10px] ">Enter Credentials Below</span>
            </div>

            <p className="text-[11px] ">
              Please enter your registered credentials to sign in:
            </p>

            <div className="text-[10px] font-mono  bg-[#FAF6EE] p-2 rounded-xs border border-[#D2C3AB] flex flex-wrap gap-x-3 gap-y-1">
              {activeTab === 'customer' ? (
                <>
                  <span>Email: <strong>srihan@example.com</strong></span>
                  <span>Mobile: <strong>+91 95429 79999</strong></span>
                  <span>Password: <strong>customer123</strong> (OTP: <strong>123456</strong>)</span>
                </>
              ) : (
                <>
                  <span>Email: <strong>admin@sgbw.com</strong></span>
                  <span>Password: <strong>admin123</strong></span>
                </>
              )}
            </div>
          </div>
        )}

        {/* Global Notifications: Error or Success */}
        {errorMsg && (
          <div className="p-3 bg-[#F3DFDD] border border-red-800  text-xs rounded-xs flex items-start gap-2">
            <XCircle className="w-4 h-4 shrink-0 mt-0.5 " />
            <div className="flex-1 leading-relaxed">{errorMsg}</div>
          </div>
        )}

        {successMsg && (
          <div className="p-3 bg-[#E3EDE0] border border-emerald-800  text-xs rounded-xs flex items-start gap-2">
            <CheckCircle className="w-4 h-4 shrink-0 mt-0.5 " />
            <div className="flex-1 leading-relaxed">{successMsg}</div>
          </div>
        )}

        {/* TAB 1 & 2: LOGIN FORM WITH EMAIL VERIFIER & UNMASKED PASSWORD */}
        <AnimatePresence mode="wait">
          {activeTab !== 'register' ? (
            <motion.form
              key={activeTab}
              initial={{ opacity: 0, x: activeTab === 'admin' ? 12 : -12 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: activeTab === 'admin' ? -12 : 12 }}
              transition={{ duration: 0.22, ease: 'easeOut' }}
              onSubmit={handleSubmit}
              className="space-y-4"
            >
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="text-xs font-semibold uppercase tracking-wider ">
                  {activeTab === 'customer' ? 'User Email or Mobile' : 'Admin Portal Email'}
                </label>

                {/* Explicit Verify Email Button */}
                <button
                  type="button"
                  onClick={handleManualVerify}
                  className="text-[11px]  hover:underline flex items-center gap-1 cursor-pointer font-medium"
                  title="Verify whether this email exists in our records"
                >
                  <Search className="w-3 h-3" />
                  <span>Verify Email</span>
                </button>
              </div>

              <div className="relative">
                <input
                  type={activeTab === 'admin' ? 'email' : 'text'}
                  required
                  placeholder={activeTab === 'admin' ? 'Enter admin email (admin@sgbw.com)' : 'Enter email or mobile (+91 95429 79999)'}
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  className={`w-full bg-[#FAF6EE] border rounded-xs pl-9 pr-3.5 py-2.5 text-xs  focus:outline-none transition-colors ${
                    emailCheckState.checked
                      ? emailCheckState.exists
                        ? 'border-emerald-600 focus:border-emerald-500'
                        : 'border-rose-600 focus:border-rose-500'
                      : 'border-[#D2C3AB] focus:border-[#E5B544]'
                  }`}
                />
                {activeTab === 'customer' ? (
                  <Phone className="w-4 h-4  absolute left-3 top-3" />
                ) : (
                  <Mail className="w-4 h-4  absolute left-3 top-3" />
                )}
              </div>

              {/* LIVE EMAIL EXISTENCE STATUS BADGE */}
              {emailCheckState.checked && (
                <div
                  className={`mt-1.5 p-2 rounded-xs text-[11px] flex items-center justify-between gap-2 border ${
                    emailCheckState.exists
                      ? 'bg-[#E3EDE0] border-emerald-800 '
                      : 'bg-[#F3DFDD] border-rose-800 '
                  }`}
                >
                  <div className="flex items-center gap-1.5 truncate">
                    {emailCheckState.exists ? (
                      <CheckCircle className="w-3.5 h-3.5  shrink-0" />
                    ) : (
                      <XCircle className="w-3.5 h-3.5  shrink-0" />
                    )}
                    <span className="truncate">
                      {emailCheckState.exists
                        ? `✓ Account Exists: ${emailCheckState.userName || 'Srihan'}`
                        : `✕ Not Found: "${identifier}" is not registered`}
                    </span>
                  </div>

                  {!emailCheckState.exists && (
                    <button
                      type="button"
                      onClick={() => {
                        setRegEmail(identifier);
                        setActiveTab('register');
                      }}
                      className="text-[10px] bg-[#F3DFDD] hover:bg-[#F3DFDD]  font-bold px-2 py-0.5 rounded-xs shrink-0 cursor-pointer"
                    >
                      Register Now
                    </button>
                  )}
                </div>
              )}
            </div>

            {/* PASSWORD FIELD WITH "SHOW THE PASSWORD DON'T HIDE" TOGGLE (DEFAULT VISIBLE!) */}
            <div>
              <div className="flex items-center justify-between mb-1">
                <div className="flex items-center gap-2">
                  <label className="text-xs font-semibold uppercase tracking-wider ">
                    {activeTab === 'customer' && useOtp ? 'Mock OTP (123456)' : 'Security Password'}
                  </label>
                  <span className="text-[10px]  font-mono font-bold bg-[#E3EDE0] border border-emerald-800/60 px-1.5 py-0.2 rounded-xs">
                    {showPassword ? 'Password Visible' : 'Password Hidden'}
                  </span>
                </div>

                <div className="flex items-center gap-3">
                  {/* Eye Toggle: Show/Hide Password */}
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="text-[11px]   flex items-center gap-1 cursor-pointer font-medium"
                    title={showPassword ? 'Hide password characters' : 'Show password characters'}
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

                  {activeTab === 'customer' && (
                    <button
                      type="button"
                      onClick={() => {
                        setUseOtp(!useOtp);
                        setSecret('');
                      }}
                      className="text-[11px]   hover:underline cursor-pointer"
                    >
                      {useOtp ? 'Use Password' : 'Use OTP (123456)'}
                    </button>
                  )}
                </div>
              </div>

              <div className="relative">
                <input
                  type={showPassword || useOtp ? 'text' : 'password'}
                  required
                  placeholder={useOtp ? 'Enter 6-digit OTP' : 'Enter password'}
                  value={secret}
                  onChange={(e) => setSecret(e.target.value)}
                  className="w-full bg-[#FAF6EE] border border-[#D2C3AB] rounded-xs pl-9 pr-24 py-2.5 text-xs  focus:outline-none focus:border-[#E5B544] font-mono tracking-wider"
                />
                <KeyRound className="w-4 h-4  absolute left-3 top-3" />

                {/* Right button inside input for immediate visibility indicator */}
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
                <span>Demo key: {activeTab === 'admin' ? 'admin123' : 'customer123 (or OTP 123456)'}</span>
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
              {loading
                ? 'Authenticating...'
                : `Enter ${activeTab === 'customer' ? 'User Portal' : 'Admin Portal'}`}
            </GoldButton>
            </motion.form>
          ) : (
            /* TAB 3: REGISTRATION FORM */
            <motion.form
              key="register"
              initial={{ opacity: 0, x: 14 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -14 }}
              transition={{ duration: 0.22, ease: 'easeOut' }}
              onSubmit={handleRegisterSubmit}
              className="space-y-3.5"
            >
            <div className="p-2.5 bg-[#EFE6D5] border border-[#B89F72] rounded-xs text-[11px] ">
              Register your email with Sri Ganesh Jewellery to activate your digital gold passbook and start tracking Swarna Sanchay schemes.
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider  mb-1">
                Full Legal Name
              </label>
              <input
                type="text"
                required
                placeholder="Srihan"
                value={regName}
                onChange={(e) => setRegName(e.target.value)}
                className="w-full bg-[#FAF6EE] border border-[#D2C3AB] rounded-xs px-3.5 py-2 text-xs  focus:outline-none focus:border-[#E5B544]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider  mb-1">
                Email Address
              </label>
              <input
                type="email"
                required
                placeholder="srihan@example.com"
                value={regEmail}
                onChange={(e) => setRegEmail(e.target.value)}
                className="w-full bg-[#FAF6EE] border border-[#D2C3AB] rounded-xs px-3.5 py-2 text-xs  focus:outline-none focus:border-[#E5B544]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider  mb-1">
                Mobile Number
              </label>
              <input
                type="tel"
                required
                placeholder="+91 95429 79999"
                value={regPhone}
                onChange={(e) => setRegPhone(e.target.value)}
                className="w-full bg-[#FAF6EE] border border-[#D2C3AB] rounded-xs px-3.5 py-2 text-xs  focus:outline-none focus:border-[#E5B544]"
              />
            </div>

            <GoldButton
              type="submit"
              variant="primary"
              className="w-full"
              size="lg"
              disabled={regLoading}
            >
              {regLoading ? 'Registering...' : 'Create & Verify Passbook'}
            </GoldButton>
          </motion.form>
          )}
        </AnimatePresence>

        {/* REGISTERED EMAILS DIRECTORY ACCORDION */}
        <div className="border border-[#D2C3AB] rounded-xs overflow-hidden bg-[#FAF6EE]">
          <button
            type="button"
            onClick={() => setShowDirectory(!showDirectory)}
            className="w-full p-2.5 text-xs   flex items-center justify-between transition-colors cursor-pointer"
          >
            <span className="flex items-center gap-1.5 font-semibold">
              <HelpCircle className="w-3.5 h-3.5 " />
              <span>Registered Accounts Database ({registeredUsers.length} total)</span>
            </span>
            {showDirectory ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
          </button>

          {showDirectory && (
            <div className="p-3 border-t border-[#DDD0BC] space-y-2 text-xs max-h-48 overflow-y-auto">
              <p className="text-[11px] ">
                Click any account to autofill and verify:
              </p>
              <div className="space-y-1.5">
                {registeredUsers.map((regUser) => (
                  <div
                    key={regUser.id}
                    onClick={() => {
                      setActiveTab(regUser.role === 'admin' ? 'admin' : 'customer');
                      setIdentifier(regUser.email);
                      setSecret(regUser.role === 'admin' ? 'admin123' : 'customer123');
                    }}
                    className="p-1.5 bg-[#EFE6D5] hover:bg-[#E5D8C3] border border-[#D2C3AB] rounded-xs flex items-center justify-between cursor-pointer transition-colors"
                  >
                    <div>
                      <span className="font-semibold  block leading-tight">
                        {regUser.email}
                      </span>
                      <span className="text-[10px] ">
                        {regUser.name} • {regUser.role === 'admin' ? 'Admin Master' : 'Customer'}
                      </span>
                    </div>
                    <span className="text-[10px]  font-bold bg-[#E3EDE0] border border-emerald-800/60 px-1.5 py-0.5 rounded-xs">
                      Existing
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Guest Access to Storefront */}
        <div className="pt-2 border-t border-[#DDD0BC] space-y-2">
          <Link
            to="/home"
            className="w-full py-2.5 px-3 bg-[#EFE6D5] hover:bg-[#E5D8C3]   border border-[#B89F72] text-xs font-semibold rounded-xs uppercase tracking-wider transition-all flex items-center justify-center gap-2 shadow-sm"
          >
            <Sparkles className="w-3.5 h-3.5 " />
            <span>Explore 22K Masterpiece Showroom as Guest →</span>
          </Link>

          <div className="text-center text-xs  pt-1">
            <Link to="/home" className="  hover:underline text-[11px]">
              ← Return to Sri Ganesh Storefront Home
            </Link>
          </div>
        </div>
        </motion.div>
      </div>
    </div>
  );
};
