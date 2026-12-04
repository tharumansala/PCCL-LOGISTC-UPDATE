import React from 'react';
import { Calendar, X, Filter } from 'lucide-react';

interface DateRangeFilterProps {
  startDate: string;
  endDate: string;
  onStartDateChange: (val: string) => void;
  onEndDateChange: (val: string) => void;
  onClear: () => void;
  totalCount: number;
  filteredCount: number;
  dateFieldLabel?: string;
}

export const DateRangeFilter: React.FC<DateRangeFilterProps> = ({
  startDate,
  endDate,
  onStartDateChange,
  onEndDateChange,
  onClear,
  totalCount,
  filteredCount,
  dateFieldLabel = 'Shipment Date',
}) => {
  const isFiltered = !!startDate || !!endDate;

  const handleApplyPreset = (preset: 'all' | '30days' | '90days' | 'thisYear') => {
    const today = new Date();
    const todayStr = today.toISOString().slice(0, 10);

    if (preset === 'all') {
      onClear();
      return;
    }

    if (preset === '30days') {
      const past30 = new Date(today.getTime() - 30 * 86400000);
      onStartDateChange(past30.toISOString().slice(0, 10));
      onEndDateChange(todayStr);
      return;
    }

    if (preset === '90days') {
      const past90 = new Date(today.getTime() - 90 * 86400000);
      onStartDateChange(past90.toISOString().slice(0, 10));
      onEndDateChange(todayStr);
      return;
    }

    if (preset === 'thisYear') {
      const yearStart = `${today.getFullYear()}-01-01`;
      onStartDateChange(yearStart);
      onEndDateChange(todayStr);
      return;
    }
  };

  return (
    <div className="bg-slate-50 border border-slate-200 rounded-lg p-3 flex flex-col md:flex-row md:items-center justify-between gap-3 text-xs">
      {/* Left: Presets and Label */}
      <div className="flex flex-wrap items-center gap-2">
        <div className="flex items-center gap-1.5 text-slate-700 font-semibold shrink-0">
          <Calendar className="w-4 h-4 text-blue-600" />
          <span>Filter by {dateFieldLabel}:</span>
        </div>

        <div className="flex items-center gap-1 p-0.5 bg-slate-200/70 rounded-md">
          <button
            type="button"
            onClick={() => handleApplyPreset('all')}
            className={`px-2.5 py-1 text-[11px] font-medium rounded transition ${
              !startDate && !endDate
                ? 'bg-white text-slate-900 shadow-2xs font-semibold'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            All Time
          </button>
          <button
            type="button"
            onClick={() => handleApplyPreset('30days')}
            className="px-2.5 py-1 text-[11px] font-medium rounded text-slate-600 hover:text-slate-900 transition"
          >
            Last 30 Days
          </button>
          <button
            type="button"
            onClick={() => handleApplyPreset('90days')}
            className="px-2.5 py-1 text-[11px] font-medium rounded text-slate-600 hover:text-slate-900 transition"
          >
            Last 90 Days
          </button>
          <button
            type="button"
            onClick={() => handleApplyPreset('thisYear')}
            className="px-2.5 py-1 text-[11px] font-medium rounded text-slate-600 hover:text-slate-900 transition"
          >
            This Year
          </button>
        </div>
      </div>

      {/* Right: Date Pickers & Counter */}
      <div className="flex flex-wrap items-center gap-2">
        <div className="flex items-center gap-1.5">
          <label className="text-slate-500 text-[11px]">From:</label>
          <input
            type="date"
            value={startDate}
            onChange={(e) => onStartDateChange(e.target.value)}
            className="px-2.5 py-1 bg-white border border-slate-300 rounded text-slate-900 font-mono text-xs focus:ring-1 focus:ring-blue-500 focus:outline-none"
          />
        </div>

        <div className="flex items-center gap-1.5">
          <label className="text-slate-500 text-[11px]">To:</label>
          <input
            type="date"
            value={endDate}
            onChange={(e) => onEndDateChange(e.target.value)}
            className="px-2.5 py-1 bg-white border border-slate-300 rounded text-slate-900 font-mono text-xs focus:ring-1 focus:ring-blue-500 focus:outline-none"
          />
        </div>

        {isFiltered && (
          <button
            type="button"
            onClick={onClear}
            className="px-2 py-1 text-[11px] text-slate-500 hover:text-red-600 hover:bg-red-50 rounded border border-slate-300 hover:border-red-200 transition flex items-center gap-1"
            title="Reset date period"
          >
            <X className="w-3 h-3" />
            <span>Clear</span>
          </button>
        )}

        {/* Counter Badge */}
        <span className="text-[11px] font-mono tabular-nums text-slate-500 px-2 py-0.5 bg-slate-200/50 rounded">
          {filteredCount} / {totalCount} records
        </span>
      </div>
    </div>
  );
};
