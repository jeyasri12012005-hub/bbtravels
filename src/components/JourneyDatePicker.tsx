import React, { useMemo } from 'react';
import { Calendar, AlertCircle } from 'lucide-react';
import {
  PAST_DATE_ERROR_MESSAGE,
  getTodayIsoDate,
  getUpcomingDateOptions,
  isPastIsoDate,
} from '../utils/dateUtils';

interface JourneyDatePickerProps {
  id?: string;
  label?: string;
  value: string;
  onChange: (nextIsoDate: string) => void;
  onPastDateAttempt?: (message: string) => void;
  pastDateError?: string | null;
  compact?: boolean;
}

export const JourneyDatePicker: React.FC<JourneyDatePickerProps> = ({
  id = 'journey-date-picker',
  label = 'Journey Date',
  value,
  onChange,
  onPastDateAttempt,
  pastDateError,
  compact = false,
}) => {
  const todayIso = getTodayIsoDate();
  const quickDates = useMemo(() => getUpcomingDateOptions(compact ? 4 : 5), [compact]);

  const handleDateInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const picked = e.target.value;
    if (!picked) return;
    if (isPastIsoDate(picked)) {
      onPastDateAttempt?.(PAST_DATE_ERROR_MESSAGE);
      return;
    }
    onChange(picked);
  };

  return (
    <div className="space-y-2">
      {label && (
        <label
          htmlFor={id}
          className="block text-xs font-semibold text-[#D4AF37]"
        >
          {label}
        </label>
      )}

      {/* Quick-Touch Date Chips */}
      <div className="flex flex-wrap gap-1.5" role="group" aria-label="Quick journey date selection">
        {quickDates.map((opt) => {
          const isSelected = value === opt.iso;
          return (
            <button
              key={opt.iso}
              type="button"
              onClick={() => onChange(opt.iso)}
              className={`px-2.5 py-1.5 rounded-lg border text-[11px] font-semibold transition cursor-pointer flex items-center gap-1 whitespace-nowrap ${
                isSelected
                  ? 'bg-gradient-to-r from-[#E5C158] to-[#B58E24] text-[#060908] border-[#F0D37A] shadow-sm'
                  : 'bg-[#060908] border-[#1E4A36] text-[#D6D0C0] hover:border-[#D4AF37]/70 hover:text-[#E5C158]'
              }`}
            >
              <span>{opt.label}</span>
              <span
                className={`text-[10px] tabular-nums ${
                  isSelected ? 'text-[#060908]/80 font-bold' : 'text-[#A9A395]'
                }`}
              >
                · {opt.subLabel}
              </span>
            </button>
          );
        })}
      </div>

      {/* Calendar Date Input (Past dates disabled via min) */}
      <div className="relative">
        <Calendar className="w-4 h-4 text-[#D4AF37] absolute left-3 top-3 pointer-events-none" />
        <input
          id={id}
          type="date"
          required
          min={todayIso}
          value={isPastIsoDate(value) ? todayIso : value}
          onChange={handleDateInputChange}
          className="w-full bg-[#060908] border border-[#1E4A36] focus:border-[#D4AF37] rounded-xl py-2.5 pl-9 pr-3 text-sm text-[#F7F4EA] focus:outline-none transition tabular-nums [color-scheme:dark]"
        />
      </div>

      {pastDateError && (
        <div
          role="alert"
          className="p-2.5 rounded-xl bg-red-950/75 border border-red-500/50 text-red-200 text-xs flex items-center gap-2"
        >
          <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />
          <span>{pastDateError}</span>
        </div>
      )}
    </div>
  );
};

export default JourneyDatePicker;
