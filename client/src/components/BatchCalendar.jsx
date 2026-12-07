import React, { useState } from 'react';
import { Calendar as CalendarIcon, ChevronLeft, ChevronRight } from 'lucide-react';
import AdmissionYearPicker from './AdmissionYearPicker';

export default function BatchCalendar({ batchYear, onChangeBatchYear, deadlines = [] }) {
  const [viewDate, setViewDate] = useState(new Date());

  const year = viewDate.getFullYear();
  const month = viewDate.getMonth();
  const monthName = viewDate.toLocaleString('en-US', { month: 'long', year: 'numeric' });

  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const today = new Date();
  const isCurrentMonth = today.getFullYear() === year && today.getMonth() === month;

  const deadlineDays = new Set(
    deadlines
      .map((d) => d.interview_date || d.oa_date || d.deadline_date)
      .filter(Boolean)
      .map((ds) => {
        const dt = new Date(ds);
        return dt.getFullYear() === year && dt.getMonth() === month ? dt.getDate() : null;
      })
      .filter(Boolean)
  );

  const cells = [];
  for (let i = 0; i < firstDay; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(d);

  return (
    <div className="glass-panel p-5">
      <div className="flex items-center justify-between pb-3 mb-3 border-b border-slate-200 gap-2">
        <div className="flex items-center gap-2">
          <CalendarIcon className="w-4 h-4 text-blue-600" />
          <h3 className="text-sm font-bold text-slate-900">Batch Calendar</h3>
        </div>
        <AdmissionYearPicker
          batchYear={batchYear || '2022-2026'}
          onChange={(val) => onChangeBatchYear && onChangeBatchYear(val)}
          compact
        />
      </div>

      {/* Month Navigation */}
      <div className="flex items-center justify-between mb-2">
        <button
          type="button"
          onClick={() => setViewDate(new Date(year, month - 1, 1))}
          className="p-1 rounded hover:bg-slate-100 text-slate-600"
          aria-label="Previous month"
        >
          <ChevronLeft className="w-4 h-4" />
        </button>
        <span className="text-xs font-bold text-slate-800">{monthName}</span>
        <button
          type="button"
          onClick={() => setViewDate(new Date(year, month + 1, 1))}
          className="p-1 rounded hover:bg-slate-100 text-slate-600"
          aria-label="Next month"
        >
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>

      {/* Weekday Headers */}
      <div className="grid grid-cols-7 text-center text-[10px] font-semibold text-slate-400 mb-1">
        {['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'].map((w) => (
          <div key={w} className="py-1">{w}</div>
        ))}
      </div>

      {/* Day Grid */}
      <div className="grid grid-cols-7 gap-1 text-center text-xs">
        {cells.map((day, idx) => {
          if (!day) return <div key={idx} />;
          const isToday = isCurrentMonth && day === today.getDate();
          const hasDeadline = deadlineDays.has(day);
          return (
            <div
              key={idx}
              className={`py-1 rounded-md text-[11px] font-medium ${
                isToday
                  ? 'bg-blue-600 text-white font-bold'
                  : hasDeadline
                  ? 'bg-amber-100 text-amber-800 font-bold border border-amber-300'
                  : 'text-slate-700 hover:bg-slate-100'
              }`}
            >
              {day}
            </div>
          );
        })}
      </div>
    </div>
  );
}
