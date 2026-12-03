import React, { useState } from 'react';
import {
  Users,
  Search,
  CheckCircle,
  Clock,
  AlertTriangle,
  Gift,
  Phone,
  MessageCircle,
  Eye,
  Plus,
  X,
  CreditCard,
  ShieldCheck,
  Send,
  Calendar,
  Receipt,
  Printer,
  FileText
} from 'lucide-react';
import { useGold } from '../../context/GoldContext';
import { SchemeSubscription, PaymentTransaction } from '../../data/types';
import { GoldButton } from '../../components/common/GoldButton';
import { ReceiptModal } from '../../components/portal/ReceiptModal';

export const AdminMembers: React.FC = () => {
  const { subscriptions, payInstallment, payments, addToast } = useGold();

  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('All');

  // Modals & Drawer State
  const [selectedMember, setSelectedMember] = useState<SchemeSubscription | null>(null);
  const [dossierTab, setDossierTab] = useState<'info' | 'payments'>('info');
  const [selectedReceipt, setSelectedReceipt] = useState<PaymentTransaction | null>(null);
  const [cashPayMember, setCashPayMember] = useState<SchemeSubscription | null>(null);
  const [cashReceiptRef, setCashReceiptRef] = useState('');
  const [cashProcessing, setCashProcessing] = useState(false);

  const filteredMembers = subscriptions.filter((sub) => {
    const matchesSearch =
      sub.userName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      sub.userPhone.includes(searchTerm) ||
      sub.subscriptionNumber.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'All' || sub.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const activeCount = subscriptions.filter((s) => s.status === 'ACTIVE').length;
  const maturedCount = subscriptions.filter((s) => s.status === 'MATURED').length;
  const totalAccumulated = subscriptions.reduce((sum, s) => sum + s.totalPaid, 0);

  const handleCashPayment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!cashPayMember) return;
    setCashProcessing(true);

    try {
      await payInstallment(cashPayMember.id, cashPayMember.monthlyAmount, 'Cash');
      setCashPayMember(null);
      setCashReceiptRef('');
    } catch {
      addToast('Payment Error', 'Failed to record cash payment.', 'error');
    } finally {
      setCashProcessing(false);
    }
  };

  const handleSendReminder = (sub: SchemeSubscription) => {
    const cleanPhone = sub.userPhone.replace(/\D/g, '');
    const msg = encodeURIComponent(
      `Namaste ${sub.userName}! This is a gentle reminder from Sri Ganesh Jewellery regarding your Swarna Sanchay Scheme account ${sub.subscriptionNumber}. Your monthly instalment of ₹${sub.monthlyAmount.toLocaleString('en-IN')} (Month #${sub.installmentsPaid + 1}) is due on ${sub.nextDueDate}. You can pay online via UPI or visit our Pot Market atelier.`
    );
    window.open(`https://wa.me/${cleanPhone}?text=${msg}`, '_blank');
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#DDD0BC]">
        <div>
          <span className="text-[10px] font-bold uppercase tracking-[0.2em] ">
            SCHEME PASSBOOK REGISTRY
          </span>
          <h1 className="text-2xl font-serif font-bold ">
            Swarna Sanchay Members & Subscriptions
          </h1>
          <p className="text-xs  mt-0.5">
            Monitor 11+1 systematic accumulation progress, track maturity dates, and record in-store cash deposits.
          </p>
        </div>

        {/* Quick Stats Pills */}
        <div className="flex items-center gap-2">
          <span className="bg-[#EFE6D5] border border-[#D2C3AB]  text-xs font-semibold px-3 py-1.5 rounded-xs">
            Active: <strong>{activeCount}</strong> | Matured: <strong>{maturedCount}</strong>
          </span>
          <span className="bg-[#EFE6D5] border border-[#D2C3AB]  text-xs font-semibold px-3 py-1.5 rounded-xs">
            Total Fund: <strong>₹{(totalAccumulated / 100000).toFixed(2)}L</strong>
          </span>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
        {/* Search Input */}
        <div className="relative w-full sm:w-80">
          <input
            type="text"
            placeholder="Search subscriber name, phone, A/C #..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-[#FAF6EE] border border-[#D2C3AB] rounded-xs pl-8 pr-3 py-2 text-xs  focus:outline-none focus:border-[#E5B544]"
          />
          <Search className="w-3.5 h-3.5  absolute left-2.5 top-3" />
        </div>

        {/* Status Filter Buttons */}
        <div className="flex items-center gap-1.5 overflow-x-auto w-full sm:w-auto">
          {['All', 'ACTIVE', 'MATURED', 'OVERDUE', 'REDEEMED'].map((st) => (
            <button
              key={st}
              onClick={() => setStatusFilter(st)}
              className={`px-3 py-1.5 rounded-xs text-xs font-semibold uppercase tracking-wider transition-colors shrink-0 ${
                statusFilter === st
                  ? 'bg-[#E5D8C3]  border border-[#E5B544]'
                  : 'bg-[#EFE6D5]  border border-[#D2C3AB] '
              }`}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      {/* Members Table */}
      <div className="bg-[#FAF6EE] border border-[#D2C3AB] rounded-sm overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#EFE6D5]  uppercase tracking-wider text-[10px] border-b border-[#DDD0BC]">
              <tr>
                <th className="py-3 px-4">Account #</th>
                <th className="py-3 px-4">Subscriber</th>
                <th className="py-3 px-4">Monthly Amount</th>
                <th className="py-3 px-4">Tenure Progress</th>
                <th className="py-3 px-4">Total Deposited</th>
                <th className="py-3 px-4">Next Due / Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#DDD0BC] ">
              {filteredMembers.map((sub) => {
                const progressPct = Math.min(Math.round((sub.installmentsPaid / sub.tenureMonths) * 100), 100);

                return (
                  <tr key={sub.id} className="hover:bg-[#EFE6D5] transition-colors">
                    {/* Account Number */}
                    <td className="py-3.5 px-4 font-mono font-bold ">
                      {sub.subscriptionNumber}
                    </td>

                    {/* Subscriber Info */}
                    <td className="py-3.5 px-4">
                      <div className="font-semibold ">{sub.userName}</div>
                      <div className="text-[10px] ">{sub.userPhone}</div>
                    </td>

                    {/* Monthly Amount */}
                    <td className="py-3.5 px-4 font-semibold ">
                      ₹{sub.monthlyAmount.toLocaleString('en-IN')}
                    </td>

                    {/* Progress */}
                    <td className="py-3.5 px-4 min-w-[160px]">
                      <div className="flex items-center justify-between text-[11px] mb-1">
                        <span className="font-bold ">
                          {sub.installmentsPaid} of {sub.tenureMonths} Paid
                        </span>
                        <span className="">{progressPct}%</span>
                      </div>
                      <div className="w-full h-1.5 bg-[#E5D8C3] rounded-full overflow-hidden">
                        <div
                          className="h-full bg-gradient-to-r from-[#D4AF37] to-[#E5B544] transition-all duration-300"
                          style={{ width: `${progressPct}%` }}
                        />
                      </div>
                    </td>

                    {/* Total Deposited */}
                    <td className="py-3.5 px-4 font-mono font-bold ">
                      ₹{sub.totalPaid.toLocaleString('en-IN')}
                    </td>

                    {/* Status Badge */}
                    <td className="py-3.5 px-4">
                      {sub.status === 'MATURED' ? (
                        <span className="bg-[#E3EDE0]  border border-emerald-800 text-[10px] font-bold px-2 py-0.5 rounded-xs">
                          Matured (Bonus Ready)
                        </span>
                      ) : sub.status === 'OVERDUE' ? (
                        <span className="bg-[#F3DFDD]  border border-rose-800 text-[10px] font-bold px-2 py-0.5 rounded-xs">
                          Overdue ({sub.nextDueDate})
                        </span>
                      ) : (
                        <div>
                          <span className="bg-[#EFE4CE]  border border-amber-800 text-[10px] font-bold px-2 py-0.5 rounded-xs inline-block mb-0.5">
                            Active
                          </span>
                          <span className="text-[10px]  block">Due: {sub.nextDueDate}</span>
                        </div>
                      )}
                    </td>

                    {/* Actions */}
                    <td className="py-3.5 px-4 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        {/* View Drawer */}
                        <button
                          onClick={() => setSelectedMember(sub)}
                          className="p-1.5 bg-[#E5D8C3] hover:bg-[#E5D8C3]   border border-[#D2C3AB] rounded-xs transition-colors"
                          title="View Subscriber Dossier"
                        >
                          <Eye className="w-3.5 h-3.5" />
                        </button>

                        {/* WhatsApp Due Reminder */}
                        {sub.status === 'ACTIVE' && (
                          <button
                            onClick={() => handleSendReminder(sub)}
                            className="p-1.5 bg-[#E3EDE0] hover:bg-[#E3EDE0]  border border-emerald-800/60 rounded-xs transition-colors"
                            title="Send WhatsApp Due Reminder"
                          >
                            <MessageCircle className="w-3.5 h-3.5" />
                          </button>
                        )}

                        {/* Cash Payment */}
                        {sub.status === 'ACTIVE' && (
                          <button
                            onClick={() => setCashPayMember(sub)}
                            className="px-2 py-1 bg-[#E5D8C3] hover:bg-[#E5D8C3]  border border-[#B89F72] rounded-xs text-[10px] font-bold uppercase transition-colors"
                            title="Record In-Store Cash Deposit"
                          >
                            Mark Cash
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Member Details Drawer Modal */}
      {selectedMember && (() => {
        const memberPayments = payments.filter(
          (p) =>
            p.subscriptionId === selectedMember.id ||
            p.subscriptionNumber === selectedMember.subscriptionNumber ||
            p.customerPhone === selectedMember.userPhone
        );

        return (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-in fade-in duration-200">
            <div className="bg-[#EFE6D5] border border-[#B89F72] rounded-sm max-w-3xl w-full p-6 sm:p-8 space-y-6 shadow-2xl relative max-h-[90vh] overflow-y-auto">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-[#D2C3AB]">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-bold  uppercase tracking-widest block">
                      SUBSCRIBER DOSSIER
                    </span>
                    <span className="bg-[#E5D8C3]  border border-[#B89F72] text-[10px] font-mono px-2 py-0.2 rounded-xs">
                      {selectedMember.subscriptionNumber}
                    </span>
                  </div>
                  <h3 className="font-serif text-xl sm:text-2xl font-bold  mt-0.5">
                    {selectedMember.userName}
                  </h3>
                </div>
                <div className="flex items-center gap-2">
                  {/* Tabs Toggle */}
                  <div className="flex items-center bg-[#FAF6EE] border border-[#D2C3AB] rounded-xs p-0.5">
                    <button
                      onClick={() => setDossierTab('info')}
                      className={`px-3 py-1 text-xs rounded-xs font-semibold uppercase tracking-wider transition-colors ${
                        dossierTab === 'info'
                          ? 'bg-[#E5D8C3]  border border-[#B89F72]'
                          : ' '
                      }`}
                    >
                      Dossier Info
                    </button>
                    <button
                      onClick={() => setDossierTab('payments')}
                      className={`px-3 py-1 text-xs rounded-xs font-semibold uppercase tracking-wider transition-colors flex items-center gap-1.5 ${
                        dossierTab === 'payments'
                          ? 'bg-[#E5D8C3]  border border-[#B89F72]'
                          : ' '
                      }`}
                    >
                      <span>Payment History</span>
                      <span className="bg-[#E5D8C3]  text-[10px] px-1.5 py-0.2 rounded-full border border-[#B89F72]">
                        {memberPayments.length}
                      </span>
                    </button>
                  </div>

                  <button
                    onClick={() => {
                      setSelectedMember(null);
                      setDossierTab('info');
                    }}
                    className="  p-1.5"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
              </div>

              {dossierTab === 'info' ? (
                /* Tab 1: Info Overview */
                <div className="space-y-6">
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                    <div className="bg-[#FAF6EE] border border-[#D2C3AB] p-3 rounded-xs">
                      <span className=" block uppercase text-[10px]">Plan Type</span>
                      <strong className="text-sm ">{selectedMember.planName}</strong>
                    </div>

                    <div className="bg-[#FAF6EE] border border-[#D2C3AB] p-3 rounded-xs">
                      <span className=" block uppercase text-[10px]">Monthly Deposit</span>
                      <strong className="text-sm font-serif ">
                        ₹{selectedMember.monthlyAmount.toLocaleString('en-IN')}
                      </strong>
                    </div>

                    <div className="bg-[#FAF6EE] border border-[#D2C3AB] p-3 rounded-xs">
                      <span className=" block uppercase text-[10px]">Tenure Progress</span>
                      <strong className="text-sm ">
                        {selectedMember.installmentsPaid} / {selectedMember.tenureMonths} Months
                      </strong>
                    </div>

                    <div className="bg-[#FAF6EE] border border-[#D2C3AB] p-3 rounded-xs">
                      <span className=" block uppercase text-[10px]">Total Paid + Bonus</span>
                      <strong className="text-sm font-serif ">
                        ₹{(selectedMember.totalPaid + selectedMember.bonusAmount).toLocaleString('en-IN')}
                      </strong>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                    <div className="bg-[#FAF6EE] border border-[#D2C3AB] p-4 rounded-xs space-y-2">
                      <span className="text-[10px] font-bold uppercase  tracking-wider block">
                        Contact & Account Metadata
                      </span>
                      <div className="flex justify-between py-1 border-b border-[#DDD0BC]">
                        <span className="">Registered Phone:</span>
                        <strong className="">{selectedMember.userPhone}</strong>
                      </div>
                      <div className="flex justify-between py-1 border-b border-[#DDD0BC]">
                        <span className="">Enrollment Date:</span>
                        <span className="">{selectedMember.startDate}</span>
                      </div>
                      <div className="flex justify-between py-1">
                        <span className="">Next Due Date:</span>
                        <span className=" font-semibold">{selectedMember.nextDueDate}</span>
                      </div>
                    </div>

                    <div className="bg-[#FAF6EE] border border-[#D2C3AB] p-4 rounded-xs space-y-2">
                      <span className="text-[10px] font-bold uppercase  tracking-wider block">
                        Nominee Beneficiary Details
                      </span>
                      <div className="flex justify-between py-1 border-b border-[#DDD0BC]">
                        <span className="">Nominee Name:</span>
                        <strong className="">{selectedMember.nomineeName}</strong>
                      </div>
                      <div className="flex justify-between py-1 border-b border-[#DDD0BC]">
                        <span className="">Relation:</span>
                        <span className="">{selectedMember.nomineeRelation}</span>
                      </div>
                      <div className="flex justify-between py-1">
                        <span className="">Gold Sovereign Bonus:</span>
                        <span className=" font-semibold">+₹{selectedMember.bonusAmount.toLocaleString('en-IN')} Free</span>
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                /* Tab 2: Payment History */
                <div className="space-y-4">
                  {/* Payment Summary Metrics */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                    <div className="bg-[#FAF6EE] border border-[#D2C3AB] p-3 rounded-xs">
                      <span className=" block uppercase text-[10px]">Total Collected</span>
                      <strong className="text-base font-serif font-bold ">
                        ₹{selectedMember.totalPaid.toLocaleString('en-IN')}
                      </strong>
                      <span className="text-[10px]  block mt-0.5">
                        {selectedMember.installmentsPaid} installments verified
                      </span>
                    </div>

                    <div className="bg-[#FAF6EE] border border-[#D2C3AB] p-3 rounded-xs">
                      <span className=" block uppercase text-[10px]">Outstanding Balance</span>
                      <strong className="text-base font-serif font-bold ">
                        ₹{Math.max(0, (selectedMember.tenureMonths - selectedMember.installmentsPaid) * selectedMember.monthlyAmount).toLocaleString('en-IN')}
                      </strong>
                      <span className="text-[10px]  block mt-0.5">
                        {Math.max(0, selectedMember.tenureMonths - selectedMember.installmentsPaid)} months remaining
                      </span>
                    </div>

                    <div className="bg-[#FAF6EE] border border-[#D2C3AB] p-3 rounded-xs flex flex-col justify-between">
                      <span className=" block uppercase text-[10px]">Quick Action</span>
                      <button
                        onClick={() => setCashPayMember(selectedMember)}
                        className="mt-1 w-full py-1.5 px-3 bg-[#E5B544] hover:bg-[#D4A333]  font-bold rounded-xs text-xs flex items-center justify-center gap-1.5 transition-colors"
                      >
                        <CreditCard className="w-3.5 h-3.5" />
                        <span>Record New Deposit</span>
                      </button>
                    </div>
                  </div>

                  {/* Payment Records Table */}
                  <div className="bg-[#FAF6EE] border border-[#D2C3AB] rounded-xs overflow-hidden">
                    <div className="overflow-x-auto max-h-64">
                      <table className="w-full text-left text-xs">
                        <thead className="bg-[#EFE6D5]  uppercase tracking-wider text-[10px] border-b border-[#DDD0BC] sticky top-0">
                          <tr>
                            <th className="py-2.5 px-3">Instalment</th>
                            <th className="py-2.5 px-3">Receipt #</th>
                            <th className="py-2.5 px-3">Amount</th>
                            <th className="py-2.5 px-3">Method</th>
                            <th className="py-2.5 px-3">Date & Time</th>
                            <th className="py-2.5 px-3">Status</th>
                            <th className="py-2.5 px-3 text-right">Voucher</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#DDD0BC] ">
                          {memberPayments.length === 0 ? (
                            <tr>
                              <td colSpan={7} className="py-8 text-center ">
                                <Receipt className="w-6 h-6  mx-auto mb-1 opacity-50" />
                                <p className="text-xs">No payment history recorded yet for this subscriber.</p>
                                <button
                                  onClick={() => setCashPayMember(selectedMember)}
                                  className="text-xs  underline mt-1"
                                >
                                  Record Month #1 Deposit
                                </button>
                              </td>
                            </tr>
                          ) : (
                            memberPayments.map((p) => (
                              <tr key={p.id} className="hover:bg-[#EFE6D5]">
                                <td className="py-2.5 px-3 font-semibold ">
                                  Month #{p.installmentNumber}
                                </td>
                                <td className="py-2.5 px-3 font-mono font-bold ">
                                  {p.receiptNumber}
                                </td>
                                <td className="py-2.5 px-3 font-bold font-mono ">
                                  ₹{p.amount.toLocaleString('en-IN')}
                                </td>
                                <td className="py-2.5 px-3">
                                  <span className="bg-[#EFE6D5] px-1.5 py-0.5 rounded border border-[#D2C3AB] text-[10px] font-mono">
                                    {p.paymentMethod}
                                  </span>
                                </td>
                                <td className="py-2.5 px-3 text-[11px] ">
                                  {p.date} {p.time}
                                </td>
                                <td className="py-2.5 px-3">
                                  <span className="bg-[#E3EDE0]  border border-emerald-800 text-[9px] font-bold px-1.5 py-0.2 rounded-xs">
                                    {p.status}
                                  </span>
                                </td>
                                <td className="py-2.5 px-3 text-right">
                                  <button
                                    onClick={() => setSelectedReceipt(p)}
                                    className="inline-flex items-center gap-1 text-[11px]  hover:underline"
                                    title="View Printable Voucher"
                                  >
                                    <Printer className="w-3 h-3" />
                                    <span>Voucher</span>
                                  </button>
                                </td>
                              </tr>
                            ))
                          )}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              )}

              {/* Bottom Footer Actions */}
              <div className="pt-3 border-t border-[#D2C3AB] flex flex-wrap items-center justify-between gap-3">
                <button
                  onClick={() => handleSendReminder(selectedMember)}
                  className="flex items-center gap-2 bg-[#E3EDE0] hover:bg-[#E3EDE0]  border border-emerald-700/60 px-4 py-2 rounded-xs text-xs font-semibold"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>Send WhatsApp Due Reminder</span>
                </button>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setCashPayMember(selectedMember)}
                    className="flex items-center gap-1.5 bg-[#E5D8C3] hover:bg-[#E5D8C3]  border border-[#B89F72] px-3.5 py-2 rounded-xs text-xs font-semibold"
                  >
                    <CreditCard className="w-3.5 h-3.5" />
                    <span>Record Cash Payment</span>
                  </button>

                  <button
                    onClick={() => {
                      setSelectedMember(null);
                      setDossierTab('info');
                    }}
                    className="bg-[#E5D8C3] hover:bg-[#E5D8C3]  border border-[#D2C3AB] px-4 py-2 rounded-xs text-xs font-semibold"
                  >
                    Close Dossier
                  </button>
                </div>
              </div>
            </div>
          </div>
        );
      })()}

      {/* Mark Cash Payment Modal */}
      {cashPayMember && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-[#EFE6D5] border border-[#B89F72] rounded-sm max-w-md w-full p-6 sm:p-8 space-y-6 shadow-2xl relative">
            <div className="flex items-center justify-between pb-3 border-b border-[#D2C3AB]">
              <div>
                <span className="text-[10px] font-bold  uppercase tracking-widest block">
                  SHOWROOM CASH DEPOSIT
                </span>
                <h3 className="font-serif text-lg font-bold ">
                  Record In-Store Payment
                </h3>
              </div>
              <button
                onClick={() => setCashPayMember(null)}
                className="  p-1"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCashPayment} className="space-y-4 text-xs">
              <div className="bg-[#FAF6EE] border border-[#D2C3AB] p-3 rounded-xs space-y-1">
                <div className="flex justify-between">
                  <span className="">Subscriber:</span>
                  <strong className="">{cashPayMember.userName}</strong>
                </div>
                <div className="flex justify-between">
                  <span className="">Account Number:</span>
                  <strong className="font-mono ">{cashPayMember.subscriptionNumber}</strong>
                </div>
                <div className="flex justify-between">
                  <span className="">Recording Instalment:</span>
                  <strong className="">Month #{cashPayMember.installmentsPaid + 1}</strong>
                </div>
                <div className="flex justify-between">
                  <span className="">Amount Due:</span>
                  <strong className="text-sm font-serif ">
                    ₹{cashPayMember.monthlyAmount.toLocaleString('en-IN')}
                  </strong>
                </div>
              </div>

              <div>
                <label className="block text-[11px] uppercase tracking-wider  mb-1 font-semibold">
                  Physical Cash Receipt / Voucher Ref #
                </label>
                <input
                  type="text"
                  placeholder="e.g. SGBW-POT-CASH-4912"
                  value={cashReceiptRef}
                  onChange={(e) => setCashReceiptRef(e.target.value)}
                  className="w-full bg-[#FAF6EE] border border-[#D2C3AB] rounded-xs px-3 py-2 text-xs font-mono  focus:outline-none focus:border-[#E5B544]"
                  required
                />
              </div>

              <div className="pt-2 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setCashPayMember(null)}
                  className="px-4 py-2 bg-[#EFE6D5] border border-[#D2C3AB]  rounded-xs font-semibold"
                >
                  Cancel
                </button>
                <GoldButton
                  type="submit"
                  variant="primary"
                  size="md"
                  disabled={cashProcessing}
                >
                  {cashProcessing ? 'Recording...' : 'Confirm Cash Deposit'}
                </GoldButton>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Printable Receipt Modal */}
      {selectedReceipt && (
        <ReceiptModal
          isOpen={!!selectedReceipt}
          payment={selectedReceipt}
          onClose={() => setSelectedReceipt(null)}
        />
      )}
    </div>
  );
};
