import React, { useState } from 'react';
import {
  CreditCard,
  Download,
  Search,
  Receipt,
  Printer,
  CheckCircle,
  Clock,
  AlertCircle,
  FileSpreadsheet,
  Plus,
  X,
  Calendar,
  User,
  ShieldCheck,
  TrendingUp,
  Filter
} from 'lucide-react';
import { useGold } from '../../context/GoldContext';
import { ReceiptModal } from '../../components/portal/ReceiptModal';
import { PaymentTransaction, SchemeSubscription } from '../../data/types';
import { GoldButton } from '../../components/common/GoldButton';

export const AdminPayments: React.FC = () => {
  const { payments, subscriptions, addManualPayment, addToast } = useGold();

  const [searchTerm, setSearchTerm] = useState('');
  const [methodFilter, setMethodFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [dateFilter, setDateFilter] = useState('All');
  const [selectedReceipt, setSelectedReceipt] = useState<PaymentTransaction | null>(null);

  // Record Manual Payment Modal State
  const [isRecordModalOpen, setIsRecordModalOpen] = useState(false);
  const [selectedSubId, setSelectedSubId] = useState<string>(subscriptions[0]?.id || 'custom');
  const [formCustomerName, setFormCustomerName] = useState(subscriptions[0]?.userName || '');
  const [formCustomerPhone, setFormCustomerPhone] = useState(subscriptions[0]?.userPhone || '');
  const [formSubNumber, setFormSubNumber] = useState(subscriptions[0]?.subscriptionNumber || '');
  const [formInstallmentNum, setFormInstallmentNum] = useState<number>(
    (subscriptions[0]?.installmentsPaid || 0) + 1
  );
  const [formAmount, setFormAmount] = useState<number>(subscriptions[0]?.monthlyAmount || 10000);
  const [formPaymentMethod, setFormPaymentMethod] = useState<'UPI' | 'Card' | 'NetBanking' | 'Cash' | 'Wallet'>('Cash');
  const [formTxnRef, setFormTxnRef] = useState(`STORE/POT/POS-${Math.floor(1000 + Math.random() * 9000)}`);
  const [formDate, setFormDate] = useState(new Date().toISOString().split('T')[0]);
  const [formTime, setFormTime] = useState(
    new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
  );
  const [formStatus, setFormStatus] = useState<'SUCCESS' | 'PENDING'>('SUCCESS');

  // Handle subscriber selection change in modal
  const handleSubscriberSelect = (subId: string) => {
    setSelectedSubId(subId);
    if (subId === 'custom') {
      setFormCustomerName('');
      setFormCustomerPhone('');
      setFormSubNumber(`SSY-2025-${Math.floor(1000 + Math.random() * 9000)}`);
      setFormInstallmentNum(1);
      setFormAmount(10000);
    } else {
      const sub = subscriptions.find((s) => s.id === subId);
      if (sub) {
        setFormCustomerName(sub.userName);
        setFormCustomerPhone(sub.userPhone);
        setFormSubNumber(sub.subscriptionNumber);
        setFormInstallmentNum(sub.installmentsPaid + 1);
        setFormAmount(sub.monthlyAmount);
        setFormTxnRef(`STORE/POT/POS-${Math.floor(1000 + Math.random() * 9000)}`);
      }
    }
  };

  const handleOpenRecordModal = () => {
    if (subscriptions.length > 0) {
      handleSubscriberSelect(subscriptions[0].id);
    }
    setIsRecordModalOpen(true);
  };

  const handleRecordPaymentSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formCustomerName || !formAmount) {
      addToast('Validation Error', 'Customer name and valid amount are required.', 'error');
      return;
    }

    const newPayment = addManualPayment({
      subscriptionId: selectedSubId !== 'custom' ? selectedSubId : undefined,
      subscriptionNumber: formSubNumber,
      customerName: formCustomerName,
      customerPhone: formCustomerPhone || '+91 98XXX XXXXX',
      amount: Number(formAmount),
      installmentNumber: Number(formInstallmentNum),
      paymentMethod: formPaymentMethod,
      date: formDate,
      time: formTime,
      status: formStatus,
      transactionRef: formTxnRef
    });

    setIsRecordModalOpen(false);
    setSelectedReceipt(newPayment);
  };

  // Filtered Payments Calculation
  const filteredPayments = payments.filter((pay) => {
    const matchesSearch =
      pay.customerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      pay.receiptNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
      pay.transactionRef.toLowerCase().includes(searchTerm.toLowerCase()) ||
      pay.subscriptionNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
      pay.customerPhone.includes(searchTerm);

    const matchesMethod = methodFilter === 'All' || pay.paymentMethod === methodFilter;
    const matchesStatus = statusFilter === 'All' || pay.status === statusFilter;

    let matchesDate = true;
    if (dateFilter === 'Today') {
      const today = new Date().toISOString().split('T')[0];
      matchesDate = pay.date === today;
    } else if (dateFilter === 'Month') {
      const currentMonth = new Date().toISOString().slice(0, 7);
      matchesDate = pay.date.startsWith(currentMonth);
    }

    return matchesSearch && matchesMethod && matchesStatus && matchesDate;
  });

  const totalSuccessful = payments.filter((p) => p.status === 'SUCCESS');
  const totalAmount = totalSuccessful.reduce((sum, p) => sum + p.amount, 0);

  // CSV Export Function
  const handleExportCSV = () => {
    if (filteredPayments.length === 0) {
      addToast('Export Warning', 'No payment records match current filters.', 'warning');
      return;
    }

    const headers = [
      'Receipt Number',
      'Account Number',
      'Customer Name',
      'Phone',
      'Amount (INR)',
      'Instalment No',
      'Payment Method',
      'Date',
      'Time',
      'Status',
      'Transaction Ref'
    ];

    const rows = filteredPayments.map((p) => [
      `"${p.receiptNumber}"`,
      `"${p.subscriptionNumber}"`,
      `"${p.customerName}"`,
      `"${p.customerPhone}"`,
      p.amount,
      p.installmentNumber,
      `"${p.paymentMethod}"`,
      `"${p.date}"`,
      `"${p.time}"`,
      `"${p.status}"`,
      `"${p.transactionRef}"`
    ]);

    const csvContent =
      'data:text/csv;charset=utf-8,' +
      [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `SGBW_Transactions_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    addToast('CSV Exported', `Exported ${filteredPayments.length} transactions to CSV.`, 'success');
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#261E15]">
        <div>
          <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#D4AF37]">
            FINANCIAL AUDIT TRAIL
          </span>
          <h1 className="text-2xl font-serif font-bold text-[#FBF7F0]">
            Transactions & Collections Register
          </h1>
          <p className="text-xs text-[#9E9080] mt-0.5">
            Real-time ledger of online gateway deposits and in-store bullion collections with printable GST vouchers and CSV export.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <GoldButton
            variant="primary"
            size="sm"
            onClick={handleOpenRecordModal}
            icon={<Plus className="w-4 h-4" />}
          >
            Record Payment
          </GoldButton>

          <GoldButton
            variant="outline"
            size="sm"
            onClick={handleExportCSV}
            icon={<FileSpreadsheet className="w-4 h-4 text-emerald-400" />}
          >
            Export to CSV ({filteredPayments.length})
          </GoldButton>
        </div>
      </div>

      {/* KPI Stats (3 cols) */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-[#14100D] border border-[#352B1E] p-4 rounded-sm space-y-1">
          <span className="text-[10px] uppercase tracking-wider text-[#8A7E70] font-semibold">
            Total Collections
          </span>
          <div className="text-2xl font-serif font-bold text-[#E5B544]">
            ₹{(totalAmount / 100000).toFixed(2)} Lakhs
          </div>
          <span className="text-[10px] text-emerald-400">
            {totalSuccessful.length} Successful Deposits Logged
          </span>
        </div>

        <div className="bg-[#14100D] border border-[#352B1E] p-4 rounded-sm space-y-1">
          <span className="text-[10px] uppercase tracking-wider text-[#8A7E70] font-semibold">
            Average Ticket Size
          </span>
          <div className="text-2xl font-serif font-bold text-[#FBF7F0]">
            ₹{totalSuccessful.length ? Math.round(totalAmount / totalSuccessful.length).toLocaleString('en-IN') : '0'}
          </div>
          <span className="text-[10px] text-[#A89D8F]">
            Swarna Sanchay monthly benchmark
          </span>
        </div>

        <div className="bg-[#14100D] border border-[#352B1E] p-4 rounded-sm space-y-1">
          <span className="text-[10px] uppercase tracking-wider text-[#8A7E70] font-semibold">
            Collection Channels
          </span>
          <div className="text-sm font-semibold text-[#FBF7F0] pt-1">
            UPI (60%) • Cash (25%) • NetBanking/Card (15%)
          </div>
          <span className="text-[10px] text-emerald-400">
            Zero reconciliation discrepancies
          </span>
        </div>
      </div>

      {/* Search & Filter Toolbar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="relative w-full sm:w-80">
          <input
            type="text"
            placeholder="Search receipt #, customer, txn ref, account..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-[#14100C] border border-[#352B1E] rounded-xs pl-8 pr-3 py-2 text-xs text-[#FBF7F0] focus:outline-none focus:border-[#E5B544]"
          />
          <Search className="w-3.5 h-3.5 text-[#8A7E70] absolute left-2.5 top-3" />
        </div>

        <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
          {/* Method Filter */}
          <select
            value={methodFilter}
            onChange={(e) => setMethodFilter(e.target.value)}
            className="bg-[#14100C] border border-[#352B1E] text-xs text-[#FBF7F0] px-3 py-2 rounded-xs focus:outline-none focus:border-[#E5B544]"
          >
            <option value="All">All Methods</option>
            <option value="UPI">UPI</option>
            <option value="Card">Card</option>
            <option value="NetBanking">NetBanking</option>
            <option value="Cash">Cash</option>
            <option value="Wallet">Wallet</option>
          </select>

          {/* Status Filter */}
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="bg-[#14100C] border border-[#352B1E] text-xs text-[#FBF7F0] px-3 py-2 rounded-xs focus:outline-none focus:border-[#E5B544]"
          >
            <option value="All">All Statuses</option>
            <option value="SUCCESS">SUCCESS</option>
            <option value="PENDING">PENDING</option>
            <option value="FAILED">FAILED</option>
          </select>

          {/* Date Filter */}
          <select
            value={dateFilter}
            onChange={(e) => setDateFilter(e.target.value)}
            className="bg-[#14100C] border border-[#352B1E] text-xs text-[#FBF7F0] px-3 py-2 rounded-xs focus:outline-none focus:border-[#E5B544]"
          >
            <option value="All">All Dates</option>
            <option value="Today">Today Only</option>
            <option value="Month">This Month</option>
          </select>
        </div>
      </div>

      {/* Table */}
      <div className="bg-[#14100D] border border-[#2D2419] rounded-sm overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#18130F] text-[#8A7E70] uppercase tracking-wider text-[10px] border-b border-[#261E15]">
              <tr>
                <th className="py-3 px-4">Receipt #</th>
                <th className="py-3 px-4">Customer</th>
                <th className="py-3 px-4">Scheme A/C</th>
                <th className="py-3 px-4">Instalment</th>
                <th className="py-3 px-4">Amount</th>
                <th className="py-3 px-4">Method & Ref</th>
                <th className="py-3 px-4">Timestamp</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Receipt Voucher</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#211A12] text-[#C5B8A8]">
              {filteredPayments.length === 0 ? (
                <tr>
                  <td colSpan={9} className="py-12 text-center text-[#8A7E70]">
                    <Receipt className="w-8 h-8 text-[#5E4A28] mx-auto mb-2 opacity-50" />
                    <p className="text-sm">No transaction records match your filters.</p>
                  </td>
                </tr>
              ) : (
                filteredPayments.map((pay) => (
                  <tr key={pay.id} className="hover:bg-[#1A1612] transition-colors">
                    <td className="py-3.5 px-4 font-mono font-bold text-[#D4AF37]">
                      {pay.receiptNumber}
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="font-semibold text-[#FBF7F0]">{pay.customerName}</div>
                      <div className="text-[10px] text-[#8A7E70]">{pay.customerPhone}</div>
                    </td>
                    <td className="py-3.5 px-4 font-mono text-[11px]">
                      {pay.subscriptionNumber}
                    </td>
                    <td className="py-3.5 px-4">Month #{pay.installmentNumber}</td>
                    <td className="py-3.5 px-4 font-mono font-bold text-[#FBF7F0]">
                      ₹{pay.amount.toLocaleString('en-IN')}
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-1.5">
                        <span className="bg-[#1C1711] px-2 py-0.5 rounded border border-[#3A2E1F] text-[10px] font-mono text-[#D4AF37]">
                          {pay.paymentMethod}
                        </span>
                        <span className="text-[10px] text-[#8A7E70] font-mono truncate max-w-[120px]" title={pay.transactionRef}>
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
                        <Receipt className="w-3.5 h-3.5" />
                        <span>View Voucher</span>
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Record Payment Modal */}
      {isRecordModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-[#16120E] border border-[#5E4A28] rounded-sm max-w-lg w-full p-6 sm:p-8 space-y-6 shadow-2xl relative max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-[#2D2419]">
              <div>
                <span className="text-[10px] font-bold text-[#E5B544] uppercase tracking-widest block">
                  CASH COUNTER & ONLINE LEDGER
                </span>
                <h3 className="font-serif text-xl font-bold text-[#FBF7F0]">
                  Record Bullion Deposit / Payment
                </h3>
              </div>
              <button
                onClick={() => setIsRecordModalOpen(false)}
                className="text-[#8A7E70] hover:text-[#FBF7F0] p-1"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleRecordPaymentSubmit} className="space-y-4 text-xs">
              {/* Select Existing Subscriber or Custom */}
              <div>
                <label className="block text-[11px] uppercase tracking-wider text-[#A89D8F] mb-1 font-semibold">
                  Select Enrolled Scheme Subscriber
                </label>
                <select
                  value={selectedSubId}
                  onChange={(e) => handleSubscriberSelect(e.target.value)}
                  className="w-full bg-[#120F0D] border border-[#3D3020] rounded-xs px-3 py-2 text-xs text-[#FBF7F0] focus:outline-none focus:border-[#E5B544]"
                >
                  <optgroup label="Active Scheme Members">
                    {subscriptions.map((sub) => (
                      <option key={sub.id} value={sub.id}>
                        {sub.userName} ({sub.subscriptionNumber} • Month #{sub.installmentsPaid + 1} Due • ₹{sub.monthlyAmount.toLocaleString('en-IN')})
                      </option>
                    ))}
                  </optgroup>
                  <option value="custom">+ Other / Custom Customer Entry</option>
                </select>
              </div>

              {/* Customer Name & Phone */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] uppercase tracking-wider text-[#A89D8F] mb-1 font-semibold">
                    Customer Name
                  </label>
                  <input
                    type="text"
                    value={formCustomerName}
                    onChange={(e) => setFormCustomerName(e.target.value)}
                    required
                    className="w-full bg-[#120F0D] border border-[#3D3020] rounded-xs px-3 py-2 text-xs text-[#FBF7F0] focus:outline-none focus:border-[#E5B544]"
                  />
                </div>

                <div>
                  <label className="block text-[11px] uppercase tracking-wider text-[#A89D8F] mb-1 font-semibold">
                    Customer Phone
                  </label>
                  <input
                    type="text"
                    value={formCustomerPhone}
                    onChange={(e) => setFormCustomerPhone(e.target.value)}
                    required
                    className="w-full bg-[#120F0D] border border-[#3D3020] rounded-xs px-3 py-2 text-xs text-[#FBF7F0] focus:outline-none focus:border-[#E5B544]"
                  />
                </div>
              </div>

              {/* Account Number & Installment # */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] uppercase tracking-wider text-[#A89D8F] mb-1 font-semibold">
                    Scheme Account #
                  </label>
                  <input
                    type="text"
                    value={formSubNumber}
                    onChange={(e) => setFormSubNumber(e.target.value)}
                    required
                    className="w-full bg-[#120F0D] border border-[#3D3020] rounded-xs px-3 py-2 text-xs font-mono text-[#D4AF37] focus:outline-none focus:border-[#E5B544]"
                  />
                </div>

                <div>
                  <label className="block text-[11px] uppercase tracking-wider text-[#A89D8F] mb-1 font-semibold">
                    Instalment Month Number
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="11"
                    value={formInstallmentNum}
                    onChange={(e) => setFormInstallmentNum(Number(e.target.value))}
                    required
                    className="w-full bg-[#120F0D] border border-[#3D3020] rounded-xs px-3 py-2 text-xs text-[#FBF7F0] focus:outline-none focus:border-[#E5B544]"
                  />
                </div>
              </div>

              {/* Amount & Payment Method */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] uppercase tracking-wider text-[#A89D8F] mb-1 font-semibold">
                    Deposit Amount (INR)
                  </label>
                  <input
                    type="number"
                    step="500"
                    min="500"
                    value={formAmount}
                    onChange={(e) => setFormAmount(Number(e.target.value))}
                    required
                    className="w-full bg-[#120F0D] border border-[#3D3020] rounded-xs px-3 py-2 text-xs font-mono font-bold text-[#FBF7F0] focus:outline-none focus:border-[#E5B544]"
                  />
                </div>

                <div>
                  <label className="block text-[11px] uppercase tracking-wider text-[#A89D8F] mb-1 font-semibold">
                    Payment Method
                  </label>
                  <select
                    value={formPaymentMethod}
                    onChange={(e) => setFormPaymentMethod(e.target.value as any)}
                    className="w-full bg-[#120F0D] border border-[#3D3020] rounded-xs px-3 py-2 text-xs text-[#FBF7F0] focus:outline-none focus:border-[#E5B544]"
                  >
                    <option value="Cash">Cash (Showroom Counter)</option>
                    <option value="UPI">UPI (GPay / PhonePe / QR)</option>
                    <option value="Card">Card (POS Terminal Swipe)</option>
                    <option value="NetBanking">NetBanking / RTGS / NEFT</option>
                    <option value="Wallet">Wallet</option>
                  </select>
                </div>
              </div>

              {/* Reference & Status */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] uppercase tracking-wider text-[#A89D8F] mb-1 font-semibold">
                    Transaction / Counter Ref #
                  </label>
                  <input
                    type="text"
                    value={formTxnRef}
                    onChange={(e) => setFormTxnRef(e.target.value)}
                    required
                    className="w-full bg-[#120F0D] border border-[#3D3020] rounded-xs px-3 py-2 text-xs font-mono text-[#FBF7F0] focus:outline-none focus:border-[#E5B544]"
                  />
                </div>

                <div>
                  <label className="block text-[11px] uppercase tracking-wider text-[#A89D8F] mb-1 font-semibold">
                    Transaction Status
                  </label>
                  <select
                    value={formStatus}
                    onChange={(e) => setFormStatus(e.target.value as any)}
                    className="w-full bg-[#120F0D] border border-[#3D3020] rounded-xs px-3 py-2 text-xs text-[#FBF7F0] focus:outline-none focus:border-[#E5B544]"
                  >
                    <option value="SUCCESS">SUCCESS (Deposit Verified)</option>
                    <option value="PENDING">PENDING (Awaiting Clearance)</option>
                  </select>
                </div>
              </div>

              {/* Date & Time */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] uppercase tracking-wider text-[#A89D8F] mb-1 font-semibold">
                    Payment Date
                  </label>
                  <input
                    type="date"
                    value={formDate}
                    onChange={(e) => setFormDate(e.target.value)}
                    className="w-full bg-[#120F0D] border border-[#3D3020] rounded-xs px-3 py-2 text-xs text-[#FBF7F0] focus:outline-none focus:border-[#E5B544]"
                  />
                </div>

                <div>
                  <label className="block text-[11px] uppercase tracking-wider text-[#A89D8F] mb-1 font-semibold">
                    Payment Time
                  </label>
                  <input
                    type="text"
                    value={formTime}
                    onChange={(e) => setFormTime(e.target.value)}
                    className="w-full bg-[#120F0D] border border-[#3D3020] rounded-xs px-3 py-2 text-xs text-[#FBF7F0] focus:outline-none focus:border-[#E5B544]"
                  />
                </div>
              </div>

              {/* Modal Buttons */}
              <div className="pt-3 border-t border-[#2D2419] flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsRecordModalOpen(false)}
                  className="px-4 py-2 bg-[#1A1612] border border-[#352B1E] text-[#C5B8A8] rounded-xs font-semibold"
                >
                  Cancel
                </button>
                <GoldButton type="submit" variant="primary" size="md">
                  Confirm & Generate Receipt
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
