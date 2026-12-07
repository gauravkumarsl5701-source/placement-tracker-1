import React from 'react';

export default function Heatmap({ days = [], currentStreak = 0, longestStreak = 0 }) {
  const getColor = (level) => {
    switch (level) {
      case 4: return 'bg-emerald-600';
      case 3: return 'bg-emerald-500';
      case 2: return 'bg-emerald-300';
      case 1: return 'bg-emerald-100';
      default: return 'bg-slate-100 border border-slate-200/70';
    }
  };

  return (
    <div className="glass-panel p-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 mb-4 border-b border-slate-200 gap-3">
        <div>
          <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
            Consistency & Activity Heatmap
            <span className="text-xs px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 font-medium">Past 90 Days</span>
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">Daily problem solving, mock sessions, and study consistency</p>
        </div>
        <div className="flex items-center gap-4 text-xs">
          <div>
            <span className="text-slate-500">Current Streak: </span>
            <span className="font-bold text-amber-600">{currentStreak} days</span>
          </div>
          <div>
            <span className="text-slate-500">Best Streak: </span>
            <span className="font-bold text-emerald-600">{longestStreak} days</span>
          </div>
        </div>
      </div>

      {/* Heatmap grid */}
      <div className="overflow-x-auto pb-2">
        <div className="inline-grid grid-rows-7 grid-flow-col gap-1.5">
          {days.map((day, idx) => (
            <div
              key={idx}
              title={`${day.date}: ${day.count} problems solved, ${day.minutes} mins studied`}
              className={`w-3.5 h-3.5 rounded-sm transition-transform hover:scale-125 cursor-pointer ${getColor(day.level)}`}
            />
          ))}
        </div>
      </div>

      {/* Legend */}
      <div className="flex items-center justify-between pt-3 text-[11px] text-slate-500">
        <span>Less active</span>
        <div className="flex items-center gap-1.5">
          <div className="w-3 h-3 rounded-sm bg-slate-100 border border-slate-200" />
          <div className="w-3 h-3 rounded-sm bg-emerald-100" />
          <div className="w-3 h-3 rounded-sm bg-emerald-300" />
          <div className="w-3 h-3 rounded-sm bg-emerald-500" />
          <div className="w-3 h-3 rounded-sm bg-emerald-600" />
        </div>
        <span>More active (5+ solved)</span>
      </div>
    </div>
  );
}
