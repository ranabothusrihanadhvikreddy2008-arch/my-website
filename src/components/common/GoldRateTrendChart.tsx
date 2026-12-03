import React, { useMemo, useState } from 'react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip
} from 'recharts';
import { TrendingUp, TrendingDown, BarChart3 } from 'lucide-react';
import { GoldRateHistoryEntry } from '../../data/types';

type MetalKey = 'gold22k' | 'gold24k' | 'silver';
type RangeKey = '7' | '14' | 'ALL';

interface GoldRateTrendChartProps {
  history: GoldRateHistoryEntry[];
  compact?: boolean;
}

const METAL_CONFIG: Record<
  MetalKey,
  { label: string; shortLabel: string; color: string; unit: string; decimals: number }
> = {
  gold22k: {
    label: '22K Hallmarked Gold (916)',
    shortLabel: '22K Gold',
    color: '#E5B544',
    unit: '/g',
    decimals: 0
  },
  gold24k: {
    label: '24K Pure Bullion (999)',
    shortLabel: '24K Gold',
    color: '#F59E0B',
    unit: '/g',
    decimals: 0
  },
  silver: {
    label: '999 Fine Pure Silver',
    shortLabel: '999 Silver',
    color: '#CBD5E1',
    unit: '/g',
    decimals: 2
  }
};

/** Shared bullion rate trend chart with metal and window selectors. */
export const GoldRateTrendChart: React.FC<GoldRateTrendChartProps> = ({
  history,
  compact = false
}) => {
  const [selectedMetal, setSelectedMetal] = useState<MetalKey>('gold22k');
  const [range, setRange] = useState<RangeKey>('14');

  const meta = METAL_CONFIG[selectedMetal];

  const chartData = useMemo(() => {
    const sliced =
      range === 'ALL' ? history : history.slice(0, Number(range));

    // History is newest-first; reverse for chronological left-to-right chart.
    return [...sliced].reverse().map((entry) => {
      const parsedDate = new Date(`${entry.date}T00:00:00`);
      const label = Number.isNaN(parsedDate.getTime())
        ? entry.date
        : parsedDate.toLocaleDateString('en-IN', { day: '2-digit', month: 'short' });

      return {
        ...entry,
        label,
        value: entry[selectedMetal]
      };
    });
  }, [history, range, selectedMetal]);

  const stats = useMemo(() => {
    if (chartData.length === 0) {
      return { high: 0, low: 0, avg: 0, delta: 0, deltaPct: 0 };
    }
    const values = chartData.map((d) => d.value);
    const high = Math.max(...values);
    const low = Math.min(...values);
    const avg = values.reduce((sum, v) => sum + v, 0) / values.length;
    const first = values[0];
    const last = values[values.length - 1];
    const delta = +(last - first).toFixed(2);
    const deltaPct = first > 0 ? +((delta / first) * 100).toFixed(2) : 0;
    return { high, low, avg, delta, deltaPct };
  }, [chartData]);

  const formatRate = (value: number) =>
    meta.decimals > 0
      ? `₹${value.toFixed(meta.decimals)}`
      : `₹${Math.round(value).toLocaleString('en-IN')}`;

  return (
    <div className="space-y-4">
      {/* Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5" role="tablist" aria-label="Select bullion metal">
          {(Object.keys(METAL_CONFIG) as MetalKey[]).map((key) => {
            const active = selectedMetal === key;
            return (
              <button
                key={key}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setSelectedMetal(key)}
                className={`px-3 py-1.5 rounded-xs text-xs font-semibold border transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#2E2214] text-[#E5B544] border-[#E5B544]'
                    : 'bg-[#18130E] text-[#A89D8F] border-[#2D2419] hover:text-[#FBF7F0]'
                }`}
              >
                {METAL_CONFIG[key].shortLabel}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-1.5" role="group" aria-label="Select history window">
          {(
            [
              { key: '7', label: 'Last 7' },
              { key: '14', label: 'Last 14' },
              { key: 'ALL', label: 'All Entries' }
            ] as const
          ).map((opt) => (
            <button
              key={opt.key}
              type="button"
              onClick={() => setRange(opt.key)}
              className={`px-2.5 py-1 rounded-xs text-[11px] font-semibold border transition-colors cursor-pointer ${
                range === opt.key
                  ? 'bg-[#E5B544] text-[#0C0A09] border-[#E5B544]'
                  : 'bg-[#14100D] text-[#A89D8F] border-[#2D2419] hover:text-[#FBF7F0]'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {/* Period Summary Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="bg-[#18130E] border border-[#2B2317] rounded-xs px-3 py-2.5">
          <span className="text-[10px] uppercase tracking-wider text-[#8A7E70] block">Period High</span>
          <strong className="text-sm font-mono text-[#FBF7F0] tabular-nums">{formatRate(stats.high)}</strong>
        </div>
        <div className="bg-[#18130E] border border-[#2B2317] rounded-xs px-3 py-2.5">
          <span className="text-[10px] uppercase tracking-wider text-[#8A7E70] block">Period Low</span>
          <strong className="text-sm font-mono text-[#FBF7F0] tabular-nums">{formatRate(stats.low)}</strong>
        </div>
        <div className="bg-[#18130E] border border-[#2B2317] rounded-xs px-3 py-2.5">
          <span className="text-[10px] uppercase tracking-wider text-[#8A7E70] block">Period Average</span>
          <strong className="text-sm font-mono text-[#D4AF37] tabular-nums">{formatRate(stats.avg)}</strong>
        </div>
        <div className="bg-[#18130E] border border-[#2B2317] rounded-xs px-3 py-2.5">
          <span className="text-[10px] uppercase tracking-wider text-[#8A7E70] block">Net Movement</span>
          <strong
            className={`text-sm font-mono tabular-nums inline-flex items-center gap-1 ${
              stats.delta >= 0 ? 'text-emerald-400' : 'text-rose-400'
            }`}
          >
            {stats.delta >= 0 ? <TrendingUp className="w-3.5 h-3.5" /> : <TrendingDown className="w-3.5 h-3.5" />}
            {stats.delta >= 0 ? '+' : ''}
            {formatRate(stats.delta)} ({stats.deltaPct >= 0 ? '+' : ''}
            {stats.deltaPct}%)
          </strong>
        </div>
      </div>

      {/* Recharts Area Chart */}
      {chartData.length > 0 ? (
        <div className={`w-full bg-[#110E0B] border border-[#2B2317] rounded-xs p-3 ${compact ? 'h-56' : 'h-72'}`}>
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData} margin={{ top: 10, right: 12, left: 0, bottom: 0 }}>
              <defs>
                <linearGradient id={`rateGrad-${selectedMetal}`} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor={meta.color} stopOpacity={0.35} />
                  <stop offset="95%" stopColor={meta.color} stopOpacity={0.02} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#261E15" />
              <XAxis
                dataKey="label"
                stroke="#8A7E70"
                tick={{ fill: '#9E9080', fontSize: 11 }}
                axisLine={{ stroke: '#352B1E' }}
              />
              <YAxis
                stroke="#8A7E70"
                tick={{ fill: '#9E9080', fontSize: 11 }}
                axisLine={{ stroke: '#352B1E' }}
                domain={['auto', 'auto']}
                tickFormatter={(v) => `₹${v}`}
                width={64}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#16120E',
                  border: '1px solid #5E4A28',
                  borderRadius: '4px',
                  fontSize: '12px',
                  color: '#FBF7F0'
                }}
                formatter={(val: number) => [`${formatRate(val)}${meta.unit}`, meta.label]}
                labelFormatter={(_, payload) => {
                  const item = payload?.[0]?.payload as GoldRateHistoryEntry | undefined;
                  return item ? `${item.date} • ${item.time} (${item.source})` : '';
                }}
              />
              <Area
                type="monotone"
                dataKey="value"
                stroke={meta.color}
                strokeWidth={2}
                fillOpacity={1}
                fill={`url(#rateGrad-${selectedMetal})`}
                activeDot={{ r: 4, stroke: '#0C0A09', strokeWidth: 2, fill: meta.color }}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center py-10 text-xs text-[#8A7E70] border border-[#2B2317] rounded-xs">
          <BarChart3 className="w-6 h-6 mb-2 text-[#5E4A28]" />
          <span>No historical rate entries recorded yet.</span>
        </div>
      )}
    </div>
  );
};
