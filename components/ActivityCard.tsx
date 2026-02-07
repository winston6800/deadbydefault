
import React from 'react';
import { Activity } from '../types';

interface ActivityCardProps {
  activity: Activity;
  onWitness: (id: string) => void;
}

const ActivityCard: React.FC<ActivityCardProps> = ({ activity, onWitness }) => {
  const isSuccess = activity.type === 'SUCCESS';
  const isStart = activity.type === 'START';

  const formatDuration = (seconds?: number) => {
    if (!seconds) return '---';
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}m ${s}s`;
  };

  return (
    <div className="px-6 py-8 border-b border-white/5 bg-black animate-in fade-in slide-in-from-bottom-2 duration-500">
      {/* Card Header */}
      <div className="flex items-start justify-between mb-5">
        <div className="flex gap-4">
          <img src={activity.userAvatar} className="w-12 h-12 rounded-full border border-white/5 bg-neutral-900" alt="" />
          <div className="flex flex-col justify-center">
            <div className="flex items-baseline gap-2">
              <span className="font-extrabold text-[15px] tracking-tight text-white">{activity.userName}</span>
              <span className="text-neutral-600 text-[9px] mono uppercase tracking-widest">{activity.userHandle}</span>
            </div>
            <div className="flex items-center gap-2 mt-0.5">
              <span className="text-[10px] text-neutral-500 font-medium">{activity.timeStr}</span>
              <span className="w-1 h-1 rounded-full bg-neutral-800"></span>
              <span className="text-[10px] text-neutral-600 italic">Central Sector</span>
            </div>
          </div>
        </div>
        <button className="text-neutral-800 hover:text-neutral-400 transition-colors">
          <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor"><circle cx="5" cy="12" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="19" cy="12" r="2"/></svg>
        </button>
      </div>

      {/* Card Body */}
      <div className="mb-6">
        <h3 className="text-2xl font-black tracking-tight leading-tight mb-2 text-white/90">{activity.title}</h3>
        {isSuccess && activity.data && (
          <p className="text-[13px] text-neutral-400 font-medium leading-relaxed mb-6 border-l-2 border-red-600/30 pl-4 italic">
            "{activity.data.delta}"
          </p>
        )}

        {isSuccess && activity.data && (
          <div className="grid grid-cols-3 gap-6 mb-8 py-4 border-y border-white/5">
            <div>
              <div className="text-[9px] text-neutral-500 uppercase font-black tracking-[0.15em] mb-1">Artifact</div>
              <div className="text-xs font-bold text-white mono truncate">{activity.data.evidence}</div>
            </div>
            <div>
              <div className="text-[9px] text-neutral-500 uppercase font-black tracking-[0.15em] mb-1">Duration</div>
              <div className="text-xs font-bold text-white mono">{formatDuration(activity.data.duration)}</div>
            </div>
            <div>
              <div className="text-[9px] text-neutral-500 uppercase font-black tracking-[0.15em] mb-1">Next Step</div>
              <div className="text-xs font-bold text-red-600 mono truncate">{activity.data.next}</div>
            </div>
          </div>
        )}

        {isSuccess && (
           <div className="w-full aspect-[16/9] bg-neutral-900 rounded-xl overflow-hidden flex items-center justify-center relative border border-white/5 hover:border-red-600/20 transition-all duration-700">
              <div className="absolute inset-0 bg-gradient-to-tr from-red-900/10 via-transparent to-transparent pointer-events-none"></div>
              <div className="text-center px-6">
                 <div className="heading text-5xl text-white/[0.03] mb-2 tracking-tighter">SUCCESS</div>
                 <div className="text-[9px] mono text-neutral-700 uppercase tracking-widest">Verification ID: {activity.id.slice(0, 8).toUpperCase()}</div>
              </div>
           </div>
        )}

        {isStart && (
           <div className="py-6 px-8 bg-red-600/[0.03] border border-red-600/10 rounded-2xl flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="w-2.5 h-2.5 rounded-full bg-red-600 animate-pulse shadow-[0_0_10px_rgba(220,38,38,0.5)]"></div>
                <span className="text-[11px] font-black text-red-600 uppercase tracking-[0.3em]">Protocol Engaged</span>
              </div>
              <div className="text-[10px] mono text-neutral-700">V.09</div>
           </div>
        )}
      </div>

      {/* Card Actions */}
      <div className="flex items-center gap-8 pt-2">
        <button 
          onClick={() => onWitness(activity.id)}
          className="flex items-center gap-2.5 group/btn"
        >
          <div className={`transition-all duration-300 ${activity.witnessCount > 0 ? 'text-red-600 scale-110' : 'text-neutral-600 group-hover/btn:text-red-500'}`}>
            <svg className="w-6 h-6" viewBox="0 0 24 24" fill="currentColor">
               <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/>
            </svg>
          </div>
          <div className="flex flex-col">
            <span className="text-[10px] font-black text-neutral-400 leading-none">{activity.witnessCount}</span>
            <span className="text-[8px] font-bold text-neutral-600 uppercase tracking-widest mt-0.5">Witnesses</span>
          </div>
        </button>
        
        <button className="flex items-center gap-2.5 text-neutral-600 hover:text-white transition-colors">
           <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M21 11.5a8.38 8.38 0 01-.9 3.8 8.5 8.5 0 11-7.6-11.7 8.38 8.38 0 013.8.9L21 3.5z"/></svg>
           <span className="text-[8px] font-bold uppercase tracking-widest mt-1">Comment</span>
        </button>

        <div className="ml-auto text-[8px] mono text-neutral-800 uppercase tracking-widest">
          S-TYPE: ALPHA
        </div>
      </div>
    </div>
  );
};

export default ActivityCard;
