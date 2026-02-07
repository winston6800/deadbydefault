
import React from 'react';
import { getPastDates, getTodayDateString } from '../utils';

interface HistoryGridProps {
  logs: Record<string, boolean>;
  daysCount: number;
}

const HistoryGrid: React.FC<HistoryGridProps> = ({ logs, daysCount }) => {
  const dates = getPastDates(daysCount);
  const today = getTodayDateString();

  return (
    <div className="flex gap-1.5 mt-4">
      {dates.map((date) => {
        const isCompleted = logs[date];
        const isToday = date === today;
        const isMissed = !isCompleted && !isToday;

        let bgColor = "bg-neutral-800"; // Default (Future or not yet today)
        if (isCompleted) bgColor = "bg-emerald-500 shadow-[0_0_10px_rgba(16,185,129,0.3)]";
        if (isMissed) bgColor = "bg-red-600 shadow-[0_0_10px_rgba(220,38,38,0.4)]";
        
        return (
          <div 
            key={date} 
            className={`w-6 h-6 rounded-sm ${bgColor} transition-all duration-300 relative group cursor-help`}
            title={date}
          >
            {isToday && !isCompleted && (
              <div className="absolute inset-0 border border-white/20 animate-pulse rounded-sm"></div>
            )}
            <div className="absolute bottom-full mb-2 left-1/2 -translate-x-1/2 bg-black text-[10px] px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none z-10 border border-white/10">
              {date} {isCompleted ? '✓' : isMissed ? '✕' : 'PENDING'}
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default HistoryGrid;
