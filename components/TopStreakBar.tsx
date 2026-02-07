
import React from 'react';
import { getPastDates, getTodayDateString } from '../utils';

interface TopStreakBarProps {
  logs: Record<string, boolean>;
}

const TopStreakBar: React.FC<TopStreakBarProps> = ({ logs }) => {
  const days = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];
  const dates = getPastDates(7);
  const today = getTodayDateString();

  return (
    <div className="px-6 py-4 bg-[#121212] border-b border-white/5">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-xs font-bold text-neutral-400 uppercase tracking-wide">Your streak</h2>
        <button className="text-[10px] font-bold text-red-500 uppercase">View calendar</button>
      </div>
      
      <div className="flex justify-between items-center max-w-sm mx-auto">
        <div className="flex flex-col items-center gap-1">
          <div className="relative">
            <svg viewBox="0 0 24 24" className="w-8 h-8 text-red-600 fill-current">
              <path d="M12 2C12 2 12 7 9 11C7 13.67 7 17 9 19C11 21 13 21 15 19C17 17 17 13 15 11C15 11 12 11 12 2Z" />
            </svg>
            <span className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-[40%] text-[10px] font-black text-black">14</span>
          </div>
          <span className="text-[10px] font-bold text-red-600 uppercase tracking-tighter">Weeks</span>
        </div>

        <div className="flex gap-3">
          {dates.map((date, i) => {
            const isDone = logs[date];
            const isToday = date === today;
            const dayLabel = days[i];
            
            return (
              <div key={date} className="flex flex-col items-center gap-2">
                <span className="text-[10px] text-neutral-500 font-bold">{dayLabel}</span>
                <div className={`w-8 h-8 rounded-full flex items-center justify-center border transition-all duration-300 ${
                  isDone 
                  ? 'bg-red-600 border-red-600 text-white' 
                  : isToday 
                    ? 'bg-transparent border-white text-white' 
                    : 'bg-transparent border-white/10 text-neutral-600'
                }`}>
                  {isDone ? (
                    <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
                      <polyline points="20 6 9 17 4 12" />
                    </svg>
                  ) : (
                    <span className="text-[10px] font-bold">{new Date(date).getDate()}</span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default TopStreakBar;
