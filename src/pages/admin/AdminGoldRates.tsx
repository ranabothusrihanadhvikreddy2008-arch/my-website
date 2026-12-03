import React, { useEffect, useMemo, useState } from 'react';
import {
  Coins,
  RefreshCw,
  Calculator,
  Clock,
  History,
  Download,
  RotateCcw,
  Search
} from 'lucide-react';
import { useGold } from '../../context/GoldContext';
import { GoldButton } from '../../components/common/GoldButton';
import { GoldRateTrendChart } from '../../components/common/GoldRateTrendChart';
import { GoldRateHistoryEntry, GoldRateSource } from '../../data/types';

const SOURCE_BADGE_CLASS: Record<GoldRateSource, string> = {
  'Admin Calibration': 'bg-[#EFE4CE]  border-amber-700/60',
  'IBJA Live Sync': 'bg-[#E3EDE0]  border-emerald-800/60',
  'IBJA Official Reset': 'bg-[#EFE4CE]  border-sky-800/60',
  'Market Close': 'bg-[#E5D8C3]  border-[#D2C3AB]'
};

const formatSignedChange = (value: number, decimals = 0) => {
  const formatted = decimals > 0 ? Math.abs(value).toFixed(decimals) : Math.abs(value).toString();
  return `${value >= 0 ? '+' : '-'}₹${formatted}`;
};

export const AdminGoldRates: React.FC = () => {
  const {
    goldRates,
    goldRateHistory,
    updateGoldRates,
    syncLiveDailyRates,
    resetRateHistory,
    addToast
  } = useGold();

  const [form22k, setForm22k] = useState<number>(goldRates.gold22k);
  const [form22kChange, setForm22kChange] = useState<number>(goldRates.gold22kChange);
  const [form24k, setForm24k] = useState<number>(goldRates.gold24k);
  const [form24kChange, setForm24kChange] = useState<number>(goldRates.gold24kChange);
  const [formSilver, setFormSilver] = useState<number>(goldRates.silver);
  const [formSilverChange, setFormSilverChange] = useState<number>(goldRates.silverChange);
  const [calibrationNote, setCalibrationNote] = useState<string>('');

  const [calcWeight, setCalcWeight] = useState<number>(10);
  const [calcPurity, setCalcPurity] = useState<'22K' | '24K' | 'Silver'>('22K');
  const [calcMaking, setCalcMaking] = useState<number>(12);

  const [historySearch, setHistorySearch] = useState<string>('');
  const [sourceFilter, setSourceFilter] = useState<'All' | GoldRateSource>('All');

  useEffect(() => {
    setForm22k(goldRates.gold22k);
    setForm22kChange(goldRates.gold22kChange);
    setForm24k(goldRates.gold24k);
    setForm24kChange(goldRates.gold24kChange);
    setFormSilver(goldRates.silver);
    setFormSilverChange(goldRates.silverChange);
  }, [goldRates]);

  const filteredHistory = useMemo(() => {
    const query = historySearch.trim().toLowerCase();
    return goldRateHistory.filter((entry) => {
      const matchesSource = sourceFilter === 'All' || entry.source === sourceFilter;
      if (!matchesSource) return false;
      if (!query) return true;
      return (
        entry.date.toLowerCase().includes(query) ||
        entry.time.toLowerCase().includes(query) ||
        entry.source.toLowerCase().includes(query) ||
        (entry.note || '').toLowerCase().includes(query) ||
        String(entry.gold22k).includes(query) ||
        String(entry.gold24k).includes(query) ||
        String(entry.silver).includes(query)
      );
    });
  }, [goldRateHistory, historySearch, sourceFilter]);

  const handleSaveRates = (e: React.FormEvent) => {
    e.preventDefault();
    updateGoldRates(
      {
        gold22k: Number(form22k),
        gold22kChange: Number(form22kChange),
        gold24k: Number(form24k),
        gold24kChange: Number(form24kChange),
        silver: Number(formSilver),
        silverChange: Number(formSilverChange),
        lastUpdated: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) + ' IST (Admin Live Calibration)'
      },
      {
        source: 'Admin Calibration',
        note: calibrationNote.trim() || 'Manual showroom rate calibration'
      }
    );
    setCalibrationNote('');
  };

  const handleResetToIBJA = () => {
    setForm22k(11614);
    setForm22kChange(0);
    setForm24k(12707);
    setForm24kChange(0);
    setFormSilver(170);
    setFormSilverChange(0);
    updateGoldRates(
      {
        gold22k: 11614,
        gold22kChange: 0,
        gold24k: 12707,
        gold24kChange: 0,
        silver: 170,
        silverChange: 0,
        lastUpdated: 'Live Today (IBJA Bullion Official Feed)'
      },
      {
        source: 'IBJA Official Reset',
        note: 'Reset to official IBJA benchmark rates'
      }
    );
  };

  const handleRestoreSnapshot = (entry: GoldRateHistoryEntry) => {
    updateGoldRates(
      {
        gold22k: entry.gold22k,
        gold22kChange: entry.gold22kChange,
        gold24k: entry.gold24k,
        gold24kChange: entry.gold24kChange,
        silver: entry.silver,
        silverChange: entry.silverChange,
        lastUpdated: `Restored from ${entry.date} (${entry.time})`
      },
      {
        source: 'Admin Calibration',
        note: `Restored snapshot from ${entry.date} ${entry.time}`
      }
    );
  };

  const handleExportHistoryCsv = () => {
    const headers = [
      'Date',
      'Time',
      'Source',
      '22K Rate (INR/g)',
      '22K Change',
      '24K Rate (INR/g)',
      '24K Change',
      '999 Silver (INR/g)',
      'Silver Change',
      'Note'
    ];
    const rows = filteredHistory.map((item) => [
      item.date,
      item.time,
      item.source,
      item.gold22k,
      item.gold22kChange,
      item.gold24k,
      item.gold24kChange,
      item.silver.toFixed(2),
      item.silverChange.toFixed(2),
      `"${(item.note || '').replace(/"/g, '""')}"`
    ]);
    const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `sri-ganesh-gold-rate-history-${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
    URL.revokeObjectURL(url);
    addToast('CSV Exported', `Exported ${filteredHistory.length} rate history records.`, 'success');
  };

  // Sandbox price calculation
  const currentRate =
    calcPurity === '24K' ? goldRates.gold24k : calcPurity === '22K' ? goldRates.gold22k : goldRates.silver;
  const rawMetalValue = calcWeight * currentRate;
  const makingValue = Math.round(rawMetalValue * (calcMaking / 100));
  const subtotal = rawMetalValue + makingValue;
  const gst = Math.round(subtotal * 0.03);
  const grandTotal = subtotal + gst;

  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      {/* Page Title */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#DDD0BC]">
        <div>
          <span className="text-[10px] font-bold uppercase tracking-[0.2em] ">
            BULLION DESK TERMINAL
          </span>
          <h1 className="text-2xl font-serif font-bold ">
            Live Gold & Bullion Rate Management
          </h1>
          <p className="text-xs  mt-0.5">
            Calibrate official market board rates. Changes instantly update the top ticker, product catalog estimates, and scheme valuations.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={syncLiveDailyRates}
            className="flex items-center gap-1.5 bg-[#E5D8C3] hover:bg-[#E5D8C3]  border border-[#B89F72] px-3 py-1.5 rounded-xs text-xs font-semibold transition-colors cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Sync Live IBJA</span>
          </button>

          <button
            type="button"
            onClick={handleResetToIBJA}
            className="flex items-center gap-1.5 bg-[#EFE6D5] hover:bg-[#E5D8C3]   border border-[#D2C3AB] px-3 py-1.5 rounded-xs text-xs font-semibold transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset to Official IBJA</span>
          </button>
        </div>
      </div>

      {/* Live Market Cards (3 cols) */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* 22K Gold */}
        <div className="bg-[#EFE6D5] border border-[#B89F72] rounded-sm p-5 space-y-3 relative overflow-hidden shadow-lg">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider ">
              22K Hallmarked Gold (916)
            </span>
            <span
              className={`text-[10px] border px-2 py-0.5 rounded-xs font-mono font-bold tabular-nums ${
                goldRates.gold22kChange >= 0
                  ? 'bg-[#E3EDE0]  border-emerald-800'
                  : 'bg-[#F3DFDD]  border-rose-800'
              }`}
            >
              {formatSignedChange(goldRates.gold22kChange)} today
            </span>
          </div>
          <div className="text-3xl font-serif font-bold  tabular-nums">
            ₹{goldRates.gold22k.toLocaleString('en-IN')}{' '}
            <span className="text-xs font-sans  font-normal">/ gram</span>
          </div>
          <div className="pt-2 border-t border-[#DDD0BC] text-[11px]  flex justify-between">
            <span>8 Grams (1 Sovereign):</span>
            <strong className=" tabular-nums">
              ₹{(goldRates.gold22k * 8).toLocaleString('en-IN')}
            </strong>
          </div>
        </div>

        {/* 24K Pure Gold */}
        <div className="bg-[#EFE6D5] border border-[#B89F72] rounded-sm p-5 space-y-3 relative overflow-hidden shadow-lg">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider ">
              24K 99.9% Pure Bullion (999)
            </span>
            <span
              className={`text-[10px] border px-2 py-0.5 rounded-xs font-mono font-bold tabular-nums ${
                goldRates.gold24kChange >= 0
                  ? 'bg-[#E3EDE0]  border-emerald-800'
                  : 'bg-[#F3DFDD]  border-rose-800'
              }`}
            >
              {formatSignedChange(goldRates.gold24kChange)} today
            </span>
          </div>
          <div className="text-3xl font-serif font-bold  tabular-nums">
            ₹{goldRates.gold24k.toLocaleString('en-IN')}{' '}
            <span className="text-xs font-sans  font-normal">/ gram</span>
          </div>
          <div className="pt-2 border-t border-[#DDD0BC] text-[11px]  flex justify-between">
            <span>10 Grams Bullion Bar:</span>
            <strong className=" tabular-nums">
              ₹{(goldRates.gold24k * 10).toLocaleString('en-IN')}
            </strong>
          </div>
        </div>

        {/* 999 Fine Silver */}
        <div className="bg-[#EFE6D5] border border-[#B89F72] rounded-sm p-5 space-y-3 relative overflow-hidden shadow-lg">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider ">
              999 Fine Pure Silver
            </span>
            <span
              className={`text-[10px] border px-2 py-0.5 rounded-xs font-mono font-bold tabular-nums ${
                goldRates.silverChange >= 0
                  ? 'bg-[#E3EDE0]  border-emerald-800'
                  : 'bg-[#F3DFDD]  border-rose-800'
              }`}
            >
              {formatSignedChange(goldRates.silverChange, 2)} today
            </span>
          </div>
          <div className="text-3xl font-serif font-bold  tabular-nums">
            ₹{goldRates.silver.toFixed(2)}{' '}
            <span className="text-xs font-sans  font-normal">/ gram</span>
          </div>
          <div className="pt-2 border-t border-[#DDD0BC] text-[11px]  flex justify-between">
            <span>1 Kilogram Silver Bar:</span>
            <strong className=" tabular-nums">
              ₹{(goldRates.silver * 1000).toLocaleString('en-IN')}
            </strong>
          </div>
        </div>
      </div>

      {/* Rate Calibration Form & Sandbox Calculator Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Column: Edit Form (7 cols) */}
        <div className="lg:col-span-7 bg-[#FAF6EE] border border-[#D2C3AB] rounded-sm p-6 sm:p-8 space-y-6 shadow-xl">
          <div className="flex items-center justify-between pb-3 border-b border-[#DDD0BC]">
            <div className="flex items-center gap-2">
              <Coins className="w-4 h-4 " />
              <h3 className="font-serif text-lg font-bold ">
                Calibrate Current Bullion Board Rates
              </h3>
            </div>
            <span className="text-[11px]  flex items-center gap-1 font-mono">
              <Clock className="w-3 h-3" />
              <span>{goldRates.lastUpdated}</span>
            </span>
          </div>

          <form onSubmit={handleSaveRates} className="space-y-6">
            {/* 22K Inputs */}
            <div className="bg-[#EFE6D5] border border-[#D2C3AB] p-4 rounded-xs space-y-3">
              <span className="text-xs font-bold  uppercase tracking-wider block">
                22 Karat (916 Hallmarked) Gold
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] uppercase tracking-wider  mb-1 font-semibold">
                    Rate per Gram (₹)
                  </label>
                  <input
                    type="number"
                    value={form22k}
                    onChange={(e) => setForm22k(Number(e.target.value))}
                    className="w-full bg-[#FAF6EE] border border-[#D2C3AB] rounded-xs px-3 py-2 text-sm font-mono  focus:outline-none focus:border-[#E5B544]"
                    required
                  />
                </div>
                <div>
                  <label className="block text-[11px] uppercase tracking-wider  mb-1 font-semibold">
                    Daily Fluctuation (₹)
                  </label>
                  <input
                    type="number"
                    value={form22kChange}
                    onChange={(e) => setForm22kChange(Number(e.target.value))}
                    className="w-full bg-[#FAF6EE] border border-[#D2C3AB] rounded-xs px-3 py-2 text-sm font-mono  focus:outline-none focus:border-[#E5B544]"
                    required
                  />
                </div>
              </div>
            </div>

            {/* 24K Inputs */}
            <div className="bg-[#EFE6D5] border border-[#D2C3AB] p-4 rounded-xs space-y-3">
              <span className="text-xs font-bold  uppercase tracking-wider block">
                24 Karat (999 Pure Bullion) Gold
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] uppercase tracking-wider  mb-1 font-semibold">
                    Rate per Gram (₹)
                  </label>
                  <input
                    type="number"
                    value={form24k}
                    onChange={(e) => setForm24k(Number(e.target.value))}
                    className="w-full bg-[#FAF6EE] border border-[#D2C3AB] rounded-xs px-3 py-2 text-sm font-mono  focus:outline-none focus:border-[#E5B544]"
                    required
                  />
                </div>
                <div>
                  <label className="block text-[11px] uppercase tracking-wider  mb-1 font-semibold">
                    Daily Fluctuation (₹)
                  </label>
                  <input
                    type="number"
                    value={form24kChange}
                    onChange={(e) => setForm24kChange(Number(e.target.value))}
                    className="w-full bg-[#FAF6EE] border border-[#D2C3AB] rounded-xs px-3 py-2 text-sm font-mono  focus:outline-none focus:border-[#E5B544]"
                    required
                  />
                </div>
              </div>
            </div>

            {/* Silver Inputs */}
            <div className="bg-[#EFE6D5] border border-[#D2C3AB] p-4 rounded-xs space-y-3">
              <span className="text-xs font-bold  uppercase tracking-wider block">
                999 Fine Pure Silver
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] uppercase tracking-wider  mb-1 font-semibold">
                    Rate per Gram (₹)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    value={formSilver}
                    onChange={(e) => setFormSilver(Number(e.target.value))}
                    className="w-full bg-[#FAF6EE] border border-[#D2C3AB] rounded-xs px-3 py-2 text-sm font-mono  focus:outline-none focus:border-[#E5B544]"
                    required
                  />
                </div>
                <div>
                  <label className="block text-[11px] uppercase tracking-wider  mb-1 font-semibold">
                    Daily Fluctuation (₹)
                  </label>
                  <input
                    type="number"
                    step="0.1"
                    value={formSilverChange}
                    onChange={(e) => setFormSilverChange(Number(e.target.value))}
                    className="w-full bg-[#FAF6EE] border border-[#D2C3AB] rounded-xs px-3 py-2 text-sm font-mono  focus:outline-none focus:border-[#E5B544]"
                    required
                  />
                </div>
              </div>
            </div>

            <div>
              <label className="block text-[11px] uppercase tracking-wider  mb-1 font-semibold">
                Audit Note (Optional)
              </label>
              <input
                type="text"
                value={calibrationNote}
                onChange={(e) => setCalibrationNote(e.target.value)}
                placeholder="e.g., Afternoon IBJA desk adjustment for Hyderabad & Bengaluru"
                className="w-full bg-[#FAF6EE] border border-[#D2C3AB] rounded-xs px-3 py-2 text-xs  placeholder:text-black/60 focus:outline-none focus:border-[#E5B544]"
              />
            </div>

            <div className="pt-2">
              <GoldButton type="submit" variant="primary" size="lg" className="w-full">
                Broadcast Updated Rates Across Website & Catalog
              </GoldButton>
            </div>
          </form>
        </div>

        {/* Right Column: Live Price Simulator Sandbox (5 cols) */}
        <div className="lg:col-span-5 bg-[#FAF6EE] border border-[#D2C3AB] rounded-sm p-6 sm:p-8 space-y-6 shadow-xl">
          <div className="flex items-center gap-2 pb-3 border-b border-[#DDD0BC]">
            <Calculator className="w-4 h-4 " />
            <h3 className="font-serif text-lg font-bold ">
              Instant Valuation Sandbox
            </h3>
          </div>

          <p className="text-xs ">
            Simulate exact retail price calculations using currently active calibrated board rates.
          </p>

          <div className="space-y-4">
            <div>
              <label className="block text-[11px] uppercase tracking-wider  mb-1 font-semibold">
                Metal / Purity
              </label>
              <div className="grid grid-cols-3 gap-2">
                {(['22K', '24K', 'Silver'] as const).map((p) => (
                  <button
                    key={p}
                    type="button"
                    onClick={() => setCalcPurity(p)}
                    className={`py-1.5 text-xs font-semibold rounded-xs border transition-colors ${
                      calcPurity === p
                        ? 'bg-[#E5D8C3]  border-[#E5B544]'
                        : 'bg-[#EFE6D5]  border-[#D2C3AB]'
                    }`}
                  >
                    {p}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-[11px] uppercase tracking-wider  mb-1 font-semibold">
                Gross Net Weight (Grams)
              </label>
              <input
                type="number"
                value={calcWeight}
                onChange={(e) => setCalcWeight(Number(e.target.value))}
                className="w-full bg-[#FAF6EE] border border-[#D2C3AB] rounded-xs px-3 py-2 text-xs font-mono  focus:outline-none focus:border-[#E5B544]"
              />
            </div>

            <div>
              <label className="block text-[11px] uppercase tracking-wider  mb-1 font-semibold">
                Making / Wastage Charge ({calcMaking}%)
              </label>
              <input
                type="range"
                min="0"
                max="25"
                value={calcMaking}
                onChange={(e) => setCalcMaking(Number(e.target.value))}
                className="w-full accent-[#E5B544]"
              />
            </div>

            {/* Calculated Breakdown Card */}
            <div className="bg-[#EFE6D5] border border-[#B89F72] p-4 rounded-xs space-y-2 text-xs">
              <div className="flex justify-between ">
                <span>Metal Purity Value ({calcWeight}g @ ₹{currentRate}):</span>
                <span>₹{rawMetalValue.toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between ">
                <span>Making Charges ({calcMaking}% VA):</span>
                <span>₹{makingValue.toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between ">
                <span>GST (3% Indian Bullion Tax):</span>
                <span>₹{gst.toLocaleString('en-IN')}</span>
              </div>
              <div className="pt-2 border-t border-[#D2C3AB] flex justify-between items-center text-sm font-bold ">
                <span className="">Approx Retail Price:</span>
                <span className="text-lg font-serif ">
                  ₹{grandTotal.toLocaleString('en-IN')}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Bullion Rate History & Audit Log */}
      <section className="bg-[#FAF6EE] border border-[#D2C3AB] rounded-sm p-6 sm:p-8 space-y-6 shadow-xl">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-[#DDD0BC]">
          <div>
            <div className="flex items-center gap-2">
              <History className="w-4 h-4 " />
              <h2 className="font-serif text-lg font-bold ">
                Bullion Rate History & Calibration Log
              </h2>
              <span className="text-[10px] font-mono bg-[#E5D8C3]  border border-[#B89F72] px-2 py-0.5 rounded-xs">
                {goldRateHistory.length} records
              </span>
            </div>
            <p className="text-xs  mt-1">
              Historical benchmark trend and full audit trail of manual calibrations, IBJA live syncs, and resets.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={handleExportHistoryCsv}
              className="inline-flex items-center gap-1.5 bg-[#EFE6D5] hover:bg-[#E5D8C3]  border border-[#B89F72] px-3 py-1.5 rounded-xs text-xs font-semibold transition-colors cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export CSV</span>
            </button>
            <button
              type="button"
              onClick={resetRateHistory}
              className="inline-flex items-center gap-1.5 bg-[#EFE6D5] hover:bg-[#E5D8C3]   border border-[#D2C3AB] px-3 py-1.5 rounded-xs text-xs font-semibold transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Restore Baseline Log</span>
            </button>
          </div>
        </div>

        {/* Interactive Trend Chart */}
        <GoldRateTrendChart history={goldRateHistory} />

        {/* Search & Source Filter */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2">
          <div className="relative flex-1 max-w-sm">
            <Search className="w-3.5 h-3.5  absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={historySearch}
              onChange={(e) => setHistorySearch(e.target.value)}
              placeholder="Search date, rate, or calibration note..."
              className="w-full bg-[#FAF6EE] border border-[#D2C3AB] rounded-xs pl-8 pr-3 py-1.5 text-xs  placeholder:text-black/60 focus:outline-none focus:border-[#E5B544]"
            />
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {(
              ['All', 'Admin Calibration', 'IBJA Live Sync', 'IBJA Official Reset', 'Market Close'] as const
            ).map((src) => (
              <button
                key={src}
                type="button"
                onClick={() => setSourceFilter(src)}
                className={`px-2.5 py-1 rounded-xs text-[11px] font-semibold border transition-colors cursor-pointer ${
                  sourceFilter === src
                    ? 'bg-[#E5D8C3]  border-[#E5B544]'
                    : 'bg-[#EFE6D5]  border-[#D2C3AB] '
                }`}
              >
                {src}
              </button>
            ))}
          </div>
        </div>

        {/* History Table */}
        <div className="overflow-x-auto border border-[#D2C3AB] rounded-xs">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-[#EFE6D5] border-b border-[#D2C3AB] text-[11px] uppercase tracking-wider ">
                <th scope="col" className="py-3 px-4 font-semibold">Date & Time</th>
                <th scope="col" className="py-3 px-4 font-semibold">Source</th>
                <th scope="col" className="py-3 px-4 font-semibold text-right">22K (916)</th>
                <th scope="col" className="py-3 px-4 font-semibold text-right">24K (999)</th>
                <th scope="col" className="py-3 px-4 font-semibold text-right">999 Silver</th>
                <th scope="col" className="py-3 px-4 font-semibold">Notes</th>
                <th scope="col" className="py-3 px-4 font-semibold text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#DDD0BC]">
              {filteredHistory.length > 0 ? (
                filteredHistory.map((entry) => (
                  <tr key={entry.id} className="hover:bg-[#EFE6D5] transition-colors">
                    <td className="py-3 px-4 whitespace-nowrap">
                      <div className="font-mono font-semibold  tabular-nums">{entry.date}</div>
                      <div className="text-[11px]  font-mono">{entry.time}</div>
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap">
                      <span
                        className={`inline-flex items-center px-2 py-0.5 rounded-xs border text-[10px] font-semibold uppercase tracking-wider ${SOURCE_BADGE_CLASS[entry.source]}`}
                      >
                        {entry.source}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right whitespace-nowrap font-mono tabular-nums">
                      <div className=" font-semibold">
                        ₹{entry.gold22k.toLocaleString('en-IN')}
                      </div>
                      <div
                        className={`text-[10px] ${
                          entry.gold22kChange >= 0 ? '' : ''
                        }`}
                      >
                        {formatSignedChange(entry.gold22kChange)}
                      </div>
                    </td>
                    <td className="py-3 px-4 text-right whitespace-nowrap font-mono tabular-nums">
                      <div className=" font-semibold">
                        ₹{entry.gold24k.toLocaleString('en-IN')}
                      </div>
                      <div
                        className={`text-[10px] ${
                          entry.gold24kChange >= 0 ? '' : ''
                        }`}
                      >
                        {formatSignedChange(entry.gold24kChange)}
                      </div>
                    </td>
                    <td className="py-3 px-4 text-right whitespace-nowrap font-mono tabular-nums">
                      <div className=" font-semibold">
                        ₹{entry.silver.toFixed(2)}
                      </div>
                      <div
                        className={`text-[10px] ${
                          entry.silverChange >= 0 ? '' : ''
                        }`}
                      >
                        {formatSignedChange(entry.silverChange, 2)}
                      </div>
                    </td>
                    <td className="py-3 px-4  max-w-xs">
                      {entry.note || '—'}
                    </td>
                    <td className="py-3 px-4 text-right whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => handleRestoreSnapshot(entry)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xs bg-[#E5D8C3] hover:bg-[#E5D8C3]  border border-[#B89F72] text-[11px] font-semibold transition-colors cursor-pointer"
                        title={`Restore rates from ${entry.date}`}
                      >
                        <RotateCcw className="w-3 h-3" />
                        <span>Restore</span>
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={7} className="py-8 text-center ">
                    No rate history entries match your current filter.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};
