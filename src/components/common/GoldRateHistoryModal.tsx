import React, { useEffect } from 'react';
import { X, History } from 'lucide-react';
import { useGold } from '../../context/GoldContext';
import { GoldRateTrendChart } from './GoldRateTrendChart';

interface GoldRateHistoryModalProps {
  isOpen: boolean;
  onClose: () => void;
}

/** Public storefront modal displaying historical gold & silver bullion rates and trends. */
export const GoldRateHistoryModal: React.FC<GoldRateHistoryModalProps> = ({ isOpen, onClose }) => {
  const { goldRateHistory } = useGold();

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-200"
      role="dialog"
      aria-modal="true"
      aria-labelledby="rate-history-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="relative w-full max-w-3xl max-h-[90vh] overflow-y-auto bg-[#16120E] border border-[#5E4A28] rounded-sm p-5 sm:p-7 shadow-2xl space-y-6">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close rate history"
          className="sticky top-0 float-right text-[#A89D8F] hover:text-[#FBF7F0] transition-colors p-1 cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        <div>
          <div className="flex items-center gap-1.5 text-xs text-[#D4AF37] uppercase tracking-widest font-semibold mb-1">
            <History className="w-3.5 h-3.5" />
            <span>Sri Ganesh Bullion Archive</span>
          </div>
          <h3 id="rate-history-modal-title" className="text-xl sm:text-2xl font-serif font-bold text-[#FBF7F0]">
            Gold &amp; Silver Rate History
          </h3>
          <p className="text-xs text-[#9E9080] mt-1">
            Track recent IBJA-benchmarked 22K, 24K, and 999 Silver price movements across our Hyderabad &amp; Bengaluru desks.
          </p>
        </div>

        <GoldRateTrendChart history={goldRateHistory} compact />

        <div className="overflow-x-auto border border-[#2B2317] rounded-xs">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-[#120F0D] border-b border-[#2B2317] text-[11px] uppercase tracking-wider text-[#A89D8F]">
                <th scope="col" className="py-2.5 px-3 font-semibold">Date</th>
                <th scope="col" className="py-2.5 px-3 font-semibold">Desk Source</th>
                <th scope="col" className="py-2.5 px-3 font-semibold text-right">22K / g</th>
                <th scope="col" className="py-2.5 px-3 font-semibold text-right">24K / g</th>
                <th scope="col" className="py-2.5 px-3 font-semibold text-right">Silver / g</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#231B13]">
              {goldRateHistory.slice(0, 12).map((entry) => (
                <tr key={entry.id} className="hover:bg-[#1B1510]">
                  <td className="py-2.5 px-3 whitespace-nowrap font-mono text-[#FBF7F0] tabular-nums">
                    <div>{entry.date}</div>
                    <div className="text-[10px] text-[#8A7E70]">{entry.time}</div>
                  </td>
                  <td className="py-2.5 px-3 text-[#C4B5A5] whitespace-nowrap">{entry.source}</td>
                  <td className="py-2.5 px-3 text-right font-mono text-[#E5B544] tabular-nums">
                    ₹{entry.gold22k.toLocaleString('en-IN')}
                  </td>
                  <td className="py-2.5 px-3 text-right font-mono text-[#FBF7F0] tabular-nums">
                    ₹{entry.gold24k.toLocaleString('en-IN')}
                  </td>
                  <td className="py-2.5 px-3 text-right font-mono text-[#CBD5E1] tabular-nums">
                    ₹{entry.silver.toFixed(2)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
