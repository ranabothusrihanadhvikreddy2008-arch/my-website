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
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-in fade-in duration-200"
      role="dialog"
      aria-modal="true"
      aria-labelledby="rate-history-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="relative w-full max-w-3xl max-h-[90vh] overflow-y-auto bg-[#EFE6D5] border border-[#B89F72] rounded-sm p-5 sm:p-7 shadow-2xl space-y-6">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close rate history"
          className="sticky top-0 float-right   transition-colors p-1 cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        <div>
          <div className="flex items-center gap-1.5 text-xs  uppercase tracking-widest font-semibold mb-1">
            <History className="w-3.5 h-3.5" />
            <span>Sri Ganesh Bullion Archive</span>
          </div>
          <h3 id="rate-history-modal-title" className="text-xl sm:text-2xl font-serif font-bold ">
            Gold &amp; Silver Rate History
          </h3>
          <p className="text-xs  mt-1">
            Track recent IBJA-benchmarked 22K, 24K, and 999 Silver price movements across our Hyderabad &amp; Bengaluru desks.
          </p>
        </div>

        <GoldRateTrendChart history={goldRateHistory} compact />

        <div className="overflow-x-auto border border-[#D2C3AB] rounded-xs">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-[#FAF6EE] border-b border-[#D2C3AB] text-[11px] uppercase tracking-wider ">
                <th scope="col" className="py-2.5 px-3 font-semibold">Date</th>
                <th scope="col" className="py-2.5 px-3 font-semibold">Desk Source</th>
                <th scope="col" className="py-2.5 px-3 font-semibold text-right">22K / g</th>
                <th scope="col" className="py-2.5 px-3 font-semibold text-right">24K / g</th>
                <th scope="col" className="py-2.5 px-3 font-semibold text-right">Silver / g</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#DDD0BC]">
              {goldRateHistory.slice(0, 12).map((entry) => (
                <tr key={entry.id} className="hover:bg-[#EFE6D5]">
                  <td className="py-2.5 px-3 whitespace-nowrap font-mono  tabular-nums">
                    <div>{entry.date}</div>
                    <div className="text-[10px] ">{entry.time}</div>
                  </td>
                  <td className="py-2.5 px-3  whitespace-nowrap">{entry.source}</td>
                  <td className="py-2.5 px-3 text-right font-mono  tabular-nums">
                    ₹{entry.gold22k.toLocaleString('en-IN')}
                  </td>
                  <td className="py-2.5 px-3 text-right font-mono  tabular-nums">
                    ₹{entry.gold24k.toLocaleString('en-IN')}
                  </td>
                  <td className="py-2.5 px-3 text-right font-mono  tabular-nums">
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
