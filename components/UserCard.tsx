
import React from 'react';
import { User } from '../types';
import { calculateStreak, getTodayDateString } from '../utils';
import { GRID_DAYS_COUNT } from '../constants';
import HistoryGrid from './HistoryGrid';

interface UserCardProps {
  user: User;
  onStartSession: (userId: string) => void;
  onEndSession: (userId: string) => void;
  isCurrentUser: boolean;
}

const UserCard: React.FC<UserCardProps> = ({ user, onStartSession, onEndSession, isCurrentUser }) => {
  const { current, max } = calculateStreak(user.logs);
  const today = getTodayDateString();
  const isDoneToday = !!user.logs[today];

  const getButtonState = () => {
    if (isDoneToday) return { label: 'Protocol Complete', class: 'bg-emerald-500/10 text-emerald-500 cursor-not-allowed border border-emerald-500/20', disabled: true };
    if (user.sessionState === 'ACTIVE') return { label: 'End Session', class: 'bg-red-600 text-white hover:bg-red-500 animate-pulse', disabled: false, action: () => onEndSession(user.id) };
    return { label: 'Start Output', class: 'bg-white text-black hover:bg-emerald-400', disabled: false, action: () => onStartSession(user.id) };
  };

  const btn = getButtonState();

  return (
    <div className={`p-6 border ${isCurrentUser ? 'border-white/30 bg-neutral-900/40 shadow-xl' : 'border-white/5 bg-neutral-900/10'} rounded-2xl transition-all duration-500 hover:border-white/20 group overflow-hidden relative`}>
      {isCurrentUser && <div className="absolute top-0 right-0 p-2 bg-white text-[8px] text-black font-black uppercase tracking-widest">Operator</div>}
      
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center gap-4">
          <div className="relative">
             <img src={user.avatar} alt={user.name} className={`w-14 h-14 rounded-xl border ${isDoneToday ? 'border-emerald-500/50' : 'border-white/10'} grayscale group-hover:grayscale-0 transition-all`} />
             {isDoneToday && <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-emerald-500 rounded-full border-2 border-black"></div>}
             {user.sessionState === 'ACTIVE' && <div className="absolute -top-1 -left-1 w-3 h-3 bg-red-600 rounded-full border border-black animate-ping"></div>}
          </div>
          <div>
            <h3 className="text-2xl heading leading-none">{user.name}</h3>
            <p className="text-neutral-600 text-[10px] uppercase tracking-widest mono mt-1">Witnesses: {user.witnesses || 0}</p>
          </div>
        </div>
        
        <div className="text-right">
          <div className={`text-4xl heading ${isDoneToday ? 'text-emerald-400' : 'text-neutral-700'} leading-none`}>{current}</div>
          <div className="text-[9px] uppercase tracking-widest text-neutral-600 font-bold mt-1">Streak</div>
        </div>
      </div>

      <div className="space-y-4">
        <div className="flex justify-between items-end border-b border-white/5 pb-2">
            <span className="text-[10px] text-neutral-500 uppercase font-black">Record</span>
            <span className="text-sm mono font-bold">{max} Days</span>
        </div>
        
        <HistoryGrid logs={user.logs} daysCount={GRID_DAYS_COUNT} />
      </div>

      {isCurrentUser && (
        <button
          onClick={btn.action}
          disabled={btn.disabled}
          className={`w-full mt-8 py-5 rounded-xl font-black uppercase tracking-[0.2em] text-xs transition-all duration-500 shadow-[0_10px_30px_rgba(255,255,255,0.05)] ${btn.class}`}
        >
          {btn.label}
        </button>
      )}
      
      {!isCurrentUser && user.sessionState === 'ACTIVE' && (
        <div className="mt-8 py-5 text-center rounded-xl border border-white/5 text-[10px] font-black uppercase tracking-[0.2em] text-neutral-500 italic">
          Currently Engaged...
        </div>
      )}
    </div>
  );
};

export default UserCard;
