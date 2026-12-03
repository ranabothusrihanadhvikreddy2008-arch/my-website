import React, { useState } from 'react';
import {
  Download,
  Printer,
  Search,
  Receipt,
  ShieldCheck,
  CreditCard,
  Gift,
  Calendar,
  CheckCircle2,
  Clock,
  ArrowRight,
  TrendingUp,
  FileText,
  Filter,
  Sparkles,
  ChevronRight,
  Crown,
  X
} from 'lucide-react';
import { useGold } from '../../context/GoldContext';
import { useAuth } from '../../context/AuthContext';
import { ReceiptModal } from '../../components/portal/ReceiptModal';
import { MockRazorpayModal } from '../../components/portal/MockRazorpayModal';
import { PaymentTransaction, SchemeSubscription } from '../../data/types';
import { GoldButton } from '../../components/common/GoldButton';

export const CustomerPayments: React.FC = () => {
  const { user } = useAuth();
  const { payments, subscriptions, goldRates, payInstallment } = useGold();

  const [selectedReceipt, setSelectedReceipt] = useState<PaymentTransaction | null>(null);
  const [isStatementModalOpen, setIsStatementModalOpen] = useState(false);
  const [isRazorpayOpen, setIsRazorpayOpen] = useState(false);

  // Filter & Search states
  const [searchTerm, setSearchTerm] = useState('');
  const [methodFilter, setMethodFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [sortBy, setSortBy] = useState<'newest' | 'oldest' | 'amount'>('newest');
  const [viewMode, setViewMode] = useState<'table' | 'timeline'>('table');

  // Find user's subscriptions
  const userSubs = subscriptions.filter(
    (s) =>
      s.userId === user?.id ||
      s.userName.toLowerCase().includes(user?.name.toLowerCase() || 'srihan') ||
      s.userName.toLowerCase().includes('srihan') ||
      s.userPhone.includes(user?.phone?.slice(-5) || '79999')
  );

  const [selectedSubId, setSelectedSubId] = useState<string>(
    userSubs[0]?.id || subscriptions[1]?.id || 'ALL'
  );

  const activeSub: SchemeSubscription | undefined =
    userSubs.find((s) => s.id === selectedSubId) || userSubs[0] || subscriptions[1];

  // Payments matching this user/selected subscription
  const relevantPayments = payments.filter((p) => {
    if (selectedSubId !== 'ALL' && activeSub) {
      return (
        p.subscriptionId === activeSub.id ||
        p.subscriptionNumber === activeSub.subscriptionNumber
      );
    }
    const matchesUser =
      p.customerName.toLowerCase().includes(user?.name.toLowerCase() || '') ||
      p.customerPhone.includes(user?.phone?.slice(-5) || '') ||
      userSubs.some((s) => s.subscriptionNumber === p.subscriptionNumber || s.id === p.subscriptionId);

    return matchesUser;
  });

  // Filtered payments by search, method, status
  const filteredPayments = relevantPayments
    .filter((pay) => {
      const matchesSearch =
        pay.receiptNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
        pay.transactionRef.toLowerCase().includes(searchTerm.toLowerCase()) ||
        pay.subscriptionNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
        pay.amount.toString().includes(searchTerm);

      const matchesMethod = methodFilter === 'All' || pay.paymentMethod === methodFilter;
      const matchesStatus = statusFilter === 'All' || pay.status === statusFilter;

      return matchesSearch && matchesMethod && matchesStatus;
    })
    .sort((a, b) => {
      if (sortBy === 'newest') return new Date(b.date).getTime() - new Date(a.date).getTime();
      if (sortBy === 'oldest') return new Date(a.date).getTime() - new Date(b.date).getTime();
      return b.amount - a.amount;
    });

  // KPI Calculations
  const successfulPayments = relevantPayments.filter((p) => p.status === 'SUCCESS');
  const totalPaid = successfulPayments.reduce((acc, p) => acc + p.amount, 0);
  const goldRate22k = goldRates.gold22k || 11614;
  const approxGramsAccumulated = (totalPaid / goldRate22k).toFixed(2);
  const installmentsPaidCount = activeSub ? activeSub.installmentsPaid : successfulPayments.length;
  const tenureMonths = activeSub ? activeSub.tenureMonths : 11;
  const progressPercent = Math.min(Math.round((installmentsPaidCount / tenureMonths) * 100), 100);
  const monthlyInstAmount = activeSub?.monthlyAmount || 15000;
  const bonusAmount = activeSub?.bonusAmount || monthlyInstAmount;

  // Handle Pay Next Installment
  const handlePaymentSuccess = async (method: 'UPI' | 'Card' | 'NetBanking' | 'Wallet') => {
    if (!activeSub) throw new Error('No active subscription');
    const paymentMethod = method === 'Wallet' ? 'UPI' : method;
    return await payInstallment(activeSub.id, activeSub.monthlyAmount, paymentMethod);
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      {/* Top Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-[#261E15]">
        <div>
          <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#D4AF37]">
            TAX PASSBOOK & LEDGER
          </span>
          <h1 className="text-2xl sm:text-3xl font-serif font-bold text-[#FBF7F0] mt-0.5">
            Payment History & Passbook
          </h1>
          <p className="text-xs text-[#9E9080] mt-1 max-w-2xl">
            Verified audit trail of all monthly deposits for your Swarna Sanchay 11+1 bullion scheme with downloadable GST invoices.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <GoldButton
            variant="outline"
            size="sm"
            onClick={() => setIsStatementModalOpen(true)}
            icon={<FileText className="w-3.5 h-3.5 text-[#E5B544]" />}
          >
            Passbook Statement
          </GoldButton>

          {activeSub && activeSub.status === 'ACTIVE' && (
            <GoldButton
              variant="primary"
              size="sm"
              onClick={() => setIsRazorpayOpen(true)}
              icon={<CreditCard className="w-3.5 h-3.5" />}
            >
              Pay Next (Month #{activeSub.installmentsPaid + 1})
            </GoldButton>
          )}
        </div>
      </div>

      {/* Subscription Selector (if user has accounts) */}
      {userSubs.length > 0 && (
        <div className="flex flex-wrap items-center gap-2 pb-2">
          <span className="text-xs text-[#8A7E70] font-semibold uppercase tracking-wider mr-1">
            Active Scheme Account:
          </span>
          {userSubs.map((sub) => (
            <button
              key={sub.id}
              onClick={() => setSelectedSubId(sub.id)}
              className={`px-3 py-1.5 rounded-xs text-xs font-semibold tracking-wider transition-colors ${
                selectedSubId === sub.id
                  ? 'bg-[#291F13] text-[#E5B544] border border-[#6E5325]'
                  : 'bg-[#14100D] text-[#8A7E70] border border-[#2D2419] hover:text-[#FBF7F0]'
              }`}
            >
              <span className="font-mono">{sub.subscriptionNumber}</span> ({sub.planName} • ₹{sub.monthlyAmount.toLocaleString('en-IN')}/mo)
            </button>
          ))}
          {userSubs.length > 1 && (
            <button
              onClick={() => setSelectedSubId('ALL')}
              className={`px-3 py-1.5 rounded-xs text-xs font-semibold tracking-wider transition-colors ${
                selectedSubId === 'ALL'
                  ? 'bg-[#291F13] text-[#E5B544] border border-[#6E5325]'
                  : 'bg-[#14100D] text-[#8A7E70] border border-[#2D2419] hover:text-[#FBF7F0]'
              }`}
            >
              All Schemes ({relevantPayments.length})
            </button>
          )}
        </div>
      )}

      {/* 4 Summary KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Deposited */}
        <div className="bg-[#14100D] border border-[#2D2419] p-5 rounded-sm space-y-2">
          <div className="flex items-center justify-between text-[#8A7E70]">
            <span className="text-[10px] uppercase tracking-wider font-semibold">Total Deposited</span>
            <TrendingUp className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-2xl font-serif font-bold text-[#FBF7F0]">
            ₹{totalPaid.toLocaleString('en-IN')}
          </div>
          <div className="text-[11px] text-[#A89D8F] flex items-center gap-1">
            <span className="text-[#E5B544] font-semibold">~{approxGramsAccumulated}g</span>
            <span>22K Pure Bullion Backed</span>
          </div>
        </div>

        {/* Tenure Progress */}
        <div className="bg-[#14100D] border border-[#2D2419] p-5 rounded-sm space-y-2">
          <div className="flex items-center justify-between text-[#8A7E70]">
            <span className="text-[10px] uppercase tracking-wider font-semibold">Instalments Paid</span>
            <span className="text-xs font-mono font-bold text-[#E5B544]">{progressPercent}%</span>
          </div>
          <div className="text-2xl font-serif font-bold text-[#FBF7F0]">
            {installmentsPaidCount} / {tenureMonths} <span className="text-xs text-[#8A7E70] font-sans font-normal">Months</span>
          </div>
          {/* Progress bar */}
          <div className="w-full bg-[#201811] h-1.5 rounded-full overflow-hidden">
            <div
              className="bg-gradient-to-r from-[#D4AF37] to-[#E5B544] h-full rounded-full transition-all duration-500"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        </div>

        {/* Next Due */}
        <div className="bg-[#14100D] border border-[#2D2419] p-5 rounded-sm space-y-2">
          <div className="flex items-center justify-between text-[#8A7E70]">
            <span className="text-[10px] uppercase tracking-wider font-semibold">Next Due Date</span>
            <Calendar className="w-4 h-4 text-[#E5B544]" />
          </div>
          <div className="text-lg font-serif font-bold text-[#E5B544]">
            {activeSub?.status === 'MATURED' ? 'Scheme Matured' : activeSub?.nextDueDate || '15th of next month'}
          </div>
          <div className="text-[11px] text-[#A89D8F]">
            Amount: <strong className="text-[#FBF7F0]">₹{monthlyInstAmount.toLocaleString('en-IN')}</strong>
          </div>
        </div>

        {/* 12th Month Bonus */}
        <div className="bg-[#14100D] border border-[#2D2419] p-5 rounded-sm space-y-2">
          <div className="flex items-center justify-between text-[#8A7E70]">
            <span className="text-[10px] uppercase tracking-wider font-semibold">12th Month Bonus</span>
            <Gift className="w-4 h-4 text-[#D4AF37]" />
          </div>
          <div className="text-2xl font-serif font-bold text-[#E5B544]">
            + ₹{bonusAmount.toLocaleString('en-IN')}
          </div>
          <div className="text-[11px] text-emerald-400 font-semibold">
            100% Making Charge Waiver
          </div>
        </div>
      </div>

      {/* Toolbar: Search, Method Filter, Status Filter, View Toggle */}
      <div className="bg-[#14100D] border border-[#2D2419] p-4 rounded-sm flex flex-col md:flex-row items-center justify-between gap-4">
        {/* Search */}
        <div className="relative w-full md:w-72">
          <input
            type="text"
            placeholder="Search receipt #, ref, amount..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-[#100D0B] border border-[#352B1E] rounded-xs pl-8 pr-3 py-2 text-xs text-[#FBF7F0] focus:outline-none focus:border-[#E5B544]"
          />
          <Search className="w-3.5 h-3.5 text-[#8A7E70] absolute left-2.5 top-3" />
        </div>

        {/* Filter dropdowns & View Mode Toggle */}
        <div className="flex flex-wrap items-center gap-2.5 w-full md:w-auto">
          {/* Method Filter */}
          <select
            value={methodFilter}
            onChange={(e) => setMethodFilter(e.target.value)}
            className="bg-[#100D0B] border border-[#352B1E] text-xs text-[#FBF7F0] px-3 py-2 rounded-xs focus:outline-none focus:border-[#E5B544]"
          >
            <option value="All">All Methods</option>
            <option value="UPI">UPI</option>
            <option value="Card">Card</option>
            <option value="NetBanking">NetBanking</option>
            <option value="Cash">Cash</option>
          </select>

          {/* Status Filter */}
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="bg-[#100D0B] border border-[#352B1E] text-xs text-[#FBF7F0] px-3 py-2 rounded-xs focus:outline-none focus:border-[#E5B544]"
          >
            <option value="All">All Statuses</option>
            <option value="SUCCESS">Success</option>
            <option value="PENDING">Pending</option>
            <option value="FAILED">Failed</option>
          </select>

          {/* Sort By */}
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as any)}
            className="bg-[#100D0B] border border-[#352B1E] text-xs text-[#FBF7F0] px-3 py-2 rounded-xs focus:outline-none focus:border-[#E5B544]"
          >
            <option value="newest">Newest First</option>
            <option value="oldest">Oldest First</option>
            <option value="amount">Highest Amount</option>
          </select>

          {/* View Toggle (Table vs Timeline) */}
          <div className="flex items-center bg-[#100D0B] border border-[#352B1E] rounded-xs p-0.5">
            <button
              onClick={() => setViewMode('table')}
              className={`px-2.5 py-1 text-xs rounded-xs font-semibold transition-colors ${
                viewMode === 'table' ? 'bg-[#291F13] text-[#E5B544]' : 'text-[#8A7E70] hover:text-[#FBF7F0]'
              }`}
            >
              Ledger
            </button>
            <button
              onClick={() => setViewMode('timeline')}
              className={`px-2.5 py-1 text-xs rounded-xs font-semibold transition-colors ${
                viewMode === 'timeline' ? 'bg-[#291F13] text-[#E5B544]' : 'text-[#8A7E70] hover:text-[#FBF7F0]'
              }`}
            >
              Passbook
            </button>
          </div>
        </div>
      </div>

      {/* VIEW MODE 1: LEDGER TABLE */}
      {viewMode === 'table' ? (
        <div className="bg-[#14100D] border border-[#2D2419] rounded-sm overflow-hidden shadow-xl">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#18130F] text-[#8A7E70] uppercase tracking-wider text-[10px] border-b border-[#261E15]">
                <tr>
                  <th className="py-3.5 px-4">Receipt #</th>
                  <th className="py-3.5 px-4">Scheme Account</th>
                  <th className="py-3.5 px-4">Instalment</th>
                  <th className="py-3.5 px-4">Amount</th>
                  <th className="py-3.5 px-4">Mode & Reference</th>
                  <th className="py-3.5 px-4">Date & Time</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-4 text-right">Tax Voucher</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#211A12] text-[#C5B8A8]">
                {filteredPayments.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="py-12 text-center text-[#8A7E70]">
                      <Receipt className="w-8 h-8 text-[#5E4A28] mx-auto mb-2 opacity-50" />
                      <p className="text-sm">No payment records found matching your filters.</p>
                      <button
                        onClick={() => {
                          setSearchTerm('');
                          setMethodFilter('All');
                          setStatusFilter('All');
                        }}
                        className="text-xs text-[#E5B544] underline mt-2"
                      >
                        Reset filters
                      </button>
                    </td>
                  </tr>
                ) : (
                  filteredPayments.map((pay) => (
                    <tr key={pay.id} className="hover:bg-[#1A1612] transition-colors">
                      <td className="py-3.5 px-4 font-mono font-bold text-[#D4AF37]">
                        {pay.receiptNumber}
                      </td>
                      <td className="py-3.5 px-4 font-mono text-[11px]">
                        {pay.subscriptionNumber}
                      </td>
                      <td className="py-3.5 px-4 font-semibold text-[#FBF7F0]">
                        Month #{pay.installmentNumber}
                      </td>
                      <td className="py-3.5 px-4 font-mono font-bold text-[#FBF7F0]">
                        ₹{pay.amount.toLocaleString('en-IN')}
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-1.5">
                          <span className="bg-[#1C1711] px-2 py-0.5 rounded border border-[#3A2E1F] text-[10px] font-mono text-[#D4AF37]">
                            {pay.paymentMethod}
                          </span>
                          <span className="text-[10px] text-[#8A7E70] truncate max-w-[130px]" title={pay.transactionRef}>
                            {pay.transactionRef}
                          </span>
                        </div>
                      </td>
                      <td className="py-3.5 px-4 text-[11px] text-[#8A7E70]">
                        <div>{pay.date}</div>
                        <div className="text-[10px] text-[#5A5043]">{pay.time}</div>
                      </td>
                      <td className="py-3.5 px-4">
                        {pay.status === 'SUCCESS' ? (
                          <span className="bg-emerald-950 text-emerald-400 border border-emerald-800 text-[10px] font-bold px-2 py-0.5 rounded-xs">
                            SUCCESS
                          </span>
                        ) : pay.status === 'PENDING' ? (
                          <span className="bg-amber-950 text-amber-400 border border-amber-800 text-[10px] font-bold px-2 py-0.5 rounded-xs">
                            PENDING
                          </span>
                        ) : (
                          <span className="bg-rose-950 text-rose-400 border border-rose-800 text-[10px] font-bold px-2 py-0.5 rounded-xs">
                            FAILED
                          </span>
                        )}
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        <button
                          onClick={() => setSelectedReceipt(pay)}
                          className="inline-flex items-center gap-1.5 bg-[#1F1710] hover:bg-[#2A2117] text-[#E5B544] border border-[#4D3A1F] px-2.5 py-1 rounded-xs text-[11px] font-semibold transition-colors"
                        >
                          <Printer className="w-3 h-3" />
                          <span>Print Voucher</span>
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        /* VIEW MODE 2: PASSBOOK TIMELINE (Month 1 to 12) */
        <div className="bg-[#14100D] border border-[#2D2419] rounded-sm p-6 sm:p-8 space-y-6">
          <div className="flex items-center justify-between border-b border-[#261E15] pb-4">
            <div>
              <h3 className="font-serif text-lg font-bold text-[#FBF7F0]">
                Swarna Sanchay 11+1 Passbook Journey
              </h3>
              <p className="text-xs text-[#8A7E70] mt-0.5">
                11 systematic monthly installments unlock the 12th month bonus with 100% making charges waived.
              </p>
            </div>
            <span className="text-xs font-mono font-bold text-[#D4AF37] bg-[#201811] px-3 py-1 rounded border border-[#4A3B23]">
              {installmentsPaidCount} of {tenureMonths} Completed
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {Array.from({ length: 12 }).map((_, idx) => {
              const monthNum = idx + 1;
              const isBonusMonth = monthNum === 12;
              const paidRecord = relevantPayments.find((p) => p.installmentNumber === monthNum && p.status === 'SUCCESS');
              const isPaid = !!paidRecord;
              const isNextDue = !isPaid && monthNum === installmentsPaidCount + 1 && !isBonusMonth;

              return (
                <div
                  key={monthNum}
                  className={`p-4 rounded-sm border transition-all ${
                    isBonusMonth
                      ? 'bg-[#1C160F] border-[#E5B544]/60 shadow-lg'
                      : isPaid
                      ? 'bg-[#110E0B] border-emerald-900/60'
                      : isNextDue
                      ? 'bg-[#18130E] border-[#E5B544] ring-1 ring-[#E5B544]/40'
                      : 'bg-[#0E0C0A] border-[#221B13] opacity-60'
                  }`}
                >
                  <div className="flex items-center justify-between pb-2 border-b border-[#201A13]">
                    <span className="text-xs font-serif font-bold text-[#FBF7F0]">
                      {isBonusMonth ? '★ Month #12 Bonus' : `Month #${monthNum}`}
                    </span>
                    {isPaid ? (
                      <span className="flex items-center gap-1 text-[10px] font-bold text-emerald-400">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>Paid</span>
                      </span>
                    ) : isNextDue ? (
                      <span className="text-[10px] font-bold text-[#E5B544] bg-[#2E2214] px-1.5 py-0.5 rounded border border-[#6E5325]">
                        Due Now
                      </span>
                    ) : isBonusMonth ? (
                      <span className="text-[10px] font-bold text-[#E5B544] flex items-center gap-1">
                        <Sparkles className="w-3 h-3" />
                        <span>Gifted</span>
                      </span>
                    ) : (
                      <span className="text-[10px] text-[#5A5043]">Scheduled</span>
                    )}
                  </div>

                  <div className="py-3 space-y-1">
                    <div className="text-lg font-serif font-bold text-[#FBF7F0]">
                      {isBonusMonth ? (
                        <span className="text-[#E5B544]">+ ₹{bonusAmount.toLocaleString('en-IN')} Free</span>
                      ) : (
                        `₹${(paidRecord?.amount || monthlyInstAmount).toLocaleString('en-IN')}`
                      )}
                    </div>

                    {isPaid && paidRecord ? (
                      <div className="text-[11px] text-[#8A7E70] space-y-0.5 pt-1">
                        <div className="font-mono text-[#D4AF37]">{paidRecord.receiptNumber}</div>
                        <div>{paidRecord.date} • {paidRecord.paymentMethod}</div>
                      </div>
                    ) : isNextDue ? (
                      <div className="text-[11px] text-[#A89D8F] pt-1">
                        Due: {activeSub?.nextDueDate || 'This Month'}
                      </div>
                    ) : isBonusMonth ? (
                      <div className="text-[11px] text-[#A89D8F] pt-1">
                        Credited by Sri Ganesh upon 11 instalments
                      </div>
                    ) : (
                      <div className="text-[11px] text-[#5A5043] pt-1">
                        Upcoming systematic deposit
                      </div>
                    )}
                  </div>

                  {isPaid && paidRecord && (
                    <button
                      onClick={() => setSelectedReceipt(paidRecord)}
                      className="w-full mt-2 text-center text-[10px] text-[#E5B544] hover:underline flex items-center justify-center gap-1 font-semibold py-1 bg-[#1A140E] rounded border border-[#3E3120]"
                    >
                      <Printer className="w-3 h-3" />
                      <span>View Receipt</span>
                    </button>
                  )}

                  {isNextDue && (
                    <button
                      onClick={() => setIsRazorpayOpen(true)}
                      className="w-full mt-2 text-center text-[11px] bg-[#E5B544] hover:bg-[#D4A333] text-[#0C0A09] font-bold py-1.5 rounded-xs transition-colors flex items-center justify-center gap-1"
                    >
                      <CreditCard className="w-3.5 h-3.5" />
                      <span>Pay Month #{monthNum}</span>
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Official Receipt Modal */}
      {selectedReceipt && (
        <ReceiptModal
          isOpen={!!selectedReceipt}
          onClose={() => setSelectedReceipt(null)}
          payment={selectedReceipt}
        />
      )}

      {/* Mock Razorpay Checkout Modal */}
      {activeSub && (
        <MockRazorpayModal
          isOpen={isRazorpayOpen}
          onClose={() => setIsRazorpayOpen(false)}
          amount={activeSub.monthlyAmount}
          subscriptionNumber={activeSub.subscriptionNumber}
          installmentNumber={activeSub.installmentsPaid + 1}
          onPaymentSuccess={handlePaymentSuccess}
        />
      )}

      {/* Consolidated Passbook Statement Modal */}
      {isStatementModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="relative w-full max-w-2xl bg-[#14100C] border border-[#5E4A28] rounded-sm p-6 sm:p-8 shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-[#2D2419] mb-5">
              <span className="text-xs font-bold uppercase tracking-wider text-[#E5B544]">
                CONSOLIDATED PASSBOOK STATEMENT
              </span>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => window.print()}
                  className="px-3 py-1 bg-[#1E1711] text-[#E5B544] hover:bg-[#2A2117] border border-[#4D3A1F] rounded-xs text-xs font-semibold flex items-center gap-1.5"
                >
                  <Printer className="w-3.5 h-3.5" />
                  <span>Print Statement</span>
                </button>
                <button
                  onClick={() => setIsStatementModalOpen(false)}
                  className="p-1 text-[#8A7E70] hover:text-[#FBF7F0]"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Printable Passbook Paper */}
            <div className="bg-[#FAF7F2] text-[#1C1611] p-6 sm:p-8 rounded-xs space-y-6 border border-[#D5C7B2] font-sans">
              <div className="text-center border-b border-[#D5C7B2] pb-4 space-y-1">
                <div className="flex items-center justify-center gap-2">
                  <Crown className="w-5 h-5 text-[#9E7B35]" />
                  <h2 className="font-serif text-xl sm:text-2xl font-bold tracking-wider uppercase text-[#1C1611]">
                    Sri Ganesh Jewellery
                  </h2>
                </div>
                <p className="text-[10px] tracking-widest uppercase text-[#736352] font-semibold">
                  Swarna Sanchay Systematic Gold Accumulation Passbook
                </p>
                <div className="inline-block bg-[#EFE8DD] px-2.5 py-0.5 rounded text-[9px] font-bold text-[#5C4933] border border-[#D1C2AD]">
                  GSTIN: 36AAACG1978B1Z4 • BIS Hallmarked 916
                </div>
              </div>

              {/* Subscriber Dossier */}
              <div className="grid grid-cols-2 gap-4 text-xs border border-[#D5C7B2] p-3 rounded-xs bg-[#F7F2E9]">
                <div>
                  <span className="text-[#736352] block text-[10px] uppercase font-bold">Subscriber Name</span>
                  <strong className="text-sm font-semibold">{user?.name || activeSub?.userName}</strong>
                  <div className="text-[11px] text-[#736352]">{user?.phone || activeSub?.userPhone}</div>
                </div>
                <div className="text-right">
                  <span className="text-[#736352] block text-[10px] uppercase font-bold">Scheme Account #</span>
                  <strong className="text-sm font-mono text-[#9E7B35]">{activeSub?.subscriptionNumber}</strong>
                  <div className="text-[10px] text-[#736352]">
                    Tenure: {activeSub?.installmentsPaid} of {activeSub?.tenureMonths} Months
                  </div>
                </div>
              </div>

              {/* Transactions Ledger */}
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="bg-[#EFE8DD] text-[#5C4933] font-bold border-b border-[#D5C7B2]">
                      <th className="py-2 px-2">Month</th>
                      <th className="py-2 px-2">Receipt #</th>
                      <th className="py-2 px-2">Date</th>
                      <th className="py-2 px-2">Payment Mode</th>
                      <th className="py-2 px-2 text-right">Amount (₹)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E5DACB]">
                    {relevantPayments
                      .filter((p) => p.status === 'SUCCESS')
                      .map((pay) => (
                        <tr key={pay.id}>
                          <td className="py-2 px-2 font-semibold">#{pay.installmentNumber}</td>
                          <td className="py-2 px-2 font-mono text-[11px] text-[#9E7B35] font-semibold">
                            {pay.receiptNumber}
                          </td>
                          <td className="py-2 px-2 text-[11px]">{pay.date}</td>
                          <td className="py-2 px-2">{pay.paymentMethod}</td>
                          <td className="py-2 px-2 text-right font-mono font-bold">
                            ₹{pay.amount.toLocaleString('en-IN')}
                          </td>
                        </tr>
                      ))}
                  </tbody>
                  <tfoot>
                    <tr className="border-t-2 border-[#A89886] font-bold bg-[#EFE8DD]">
                      <td colSpan={4} className="py-2.5 px-2 text-right uppercase text-[10px]">
                        Total Deposited to Date:
                      </td>
                      <td className="py-2.5 px-2 text-right font-mono text-[#9E7B35] text-sm">
                        ₹{totalPaid.toLocaleString('en-IN')}
                      </td>
                    </tr>
                    <tr className="border-t border-[#D5C7B2] font-bold bg-[#EFE8DD]">
                      <td colSpan={4} className="py-2 px-2 text-right uppercase text-[10px] text-emerald-800">
                        12th Month Bonus (Upon Maturity):
                      </td>
                      <td className="py-2 px-2 text-right font-mono text-emerald-800 text-sm">
                        + ₹{bonusAmount.toLocaleString('en-IN')}
                      </td>
                    </tr>
                  </tfoot>
                </table>
              </div>

              {/* Certified Seal */}
              <div className="pt-4 border-t border-[#D5C7B2] flex items-center justify-between text-[10px] text-[#736352]">
                <div className="flex items-center gap-1.5 font-bold text-[#5C4933]">
                  <ShieldCheck className="w-4 h-4 text-[#9E7B35]" />
                  <span>100% Sovereign Gold Reserve Backed • Pot Market Flagship Atelier</span>
                </div>
                <div className="text-center font-serif italic text-xs font-bold text-[#382C1E]">
                  Srihari Achary <br />
                  <span className="font-sans text-[9px] font-normal text-[#736352] not-italic uppercase">
                    Authorized Controller
                  </span>
                </div>
              </div>
            </div>

            <div className="mt-5 flex justify-end">
              <button
                onClick={() => setIsStatementModalOpen(false)}
                className="px-4 py-2 bg-[#1A1612] text-[#A89D8F] text-xs font-semibold uppercase tracking-wider rounded-xs hover:text-white"
              >
                Close Statement
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
