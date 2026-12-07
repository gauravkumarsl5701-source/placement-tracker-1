import React, { useState, useRef, useEffect } from 'react';
import { Calendar as CalendarIcon, ChevronLeft, ChevronRight } from 'lucide-react';

export function parseAdmissionYear(batchYear = '2022-2026') {
  const match = String(batchYear).match(/^(\d{4})/);
  return match ? parseInt(match[1], 10) : 2022;
}

export default function AdmissionYearPicker({ batchYear, onChange, compact = false }) {
  const admissionYear = parseAdmissionYear(batchYear);
  const [isOpen, setIsOpen] = useState(false);
  const [startDecade, setStartDecade] = useState(Math.floor(admissionYear / 12) * 12);
  const containerRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const years = Array.from({ length: 12 }, (_, i) => startDecade + i);

  const selectYear = (yr) => {
    onChange(`${yr}-${yr + 4}`);
    setIsOpen(false);
  };

  return (
    <div className="relative" ref={containerRef}>
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className={
          compact
            ? 'inline-flex items-center gap-1.5 text-xs font-semibold text-blue-700 bg-blue-50 border border-blue-200 rounded-lg px-2.5 py-1 hover:bg-blue-100 transition-colors'
            : 'form-input text-xs flex items-center justify-between text-left cursor-pointer'
        }
      >
        <span className="truncate">
          {compact ? `Admitted ${admissionYear} (${admissionYear}-${admissionYear + 4})` : `Admitted ${admissionYear} — Batch ${admissionYear}-${admissionYear + 4}`}
        </span>
        <CalendarIcon className="w-3.5 h-3.5 text-blue-600 shrink-0 ml-1" />
      </button>

      {isOpen && (
        <div className="absolute right-0 mt-1.5 w-60 bg-white border border-slate-200 rounded-xl shadow-lg p-3 z-50">
          <div className="flex items-center justify-between mb-2 pb-1.5 border-b border-slate-100">
            <button
              type="button"
              onClick={() => setStartDecade(startDecade - 12)}
              className="p-1 rounded hover:bg-slate-100 text-slate-600"
              aria-label="Previous years"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
            </button>
            <span className="text-xs font-bold text-slate-800">
              Year of Admission ({years[0]}–{years[years.length - 1]})
            </span>
            <button
              type="button"
              onClick={() => setStartDecade(startDecade + 12)}
              className="p-1 rounded hover:bg-slate-100 text-slate-600"
              aria-label="Next years"
            >
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
          <div className="grid grid-cols-3 gap-1.5">
            {years.map((yr) => {
              const isSelected = yr === admissionYear;
              return (
                <button
                  key={yr}
                  type="button"
                  onClick={() => selectYear(yr)}
                  className={`py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                    isSelected
                      ? 'bg-blue-600 text-white'
                      : 'text-slate-700 bg-slate-50 hover:bg-blue-50 hover:text-blue-700'
                  }`}
                >
                  {yr}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
