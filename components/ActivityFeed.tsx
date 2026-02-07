
import React from 'react';
import { Activity } from '../types';

interface ActivityFeedProps {
  activities: Activity[];
  onWitness: (activityId: string) => void;
}

const ActivityFeed: React.FC<ActivityFeedProps> = ({ activities, onWitness }) => {
  return (
    <div className="space-y-4">
      <h2 className="heading text-xs tracking-[0.3em] text-neutral-600 mb-6">Live Squad Feed</h2>
      {activities.length === 0 ? (
        <div className="text-neutral-700 italic text-sm">Waiting for signs of life...</div>
      ) : (
        activities.slice(0, 10).map((activity) => (
          <div 
            key={activity.id} 
            className={`p-4 rounded-xl border ${
              activity.type === 'SUCCESS' ? 'border-emerald-500/10 bg-emerald-500/5' : 
              activity.type === 'FAILURE' ? 'border-red-500/10 bg-red-500/5' :
              'border-white/5 bg-white/5'
            } flex items-center justify-between group animate-in fade-in slide-in-from-bottom-2 duration-500`}
          >
            <div className="flex items-center gap-3">
              <div className={`w-2 h-2 rounded-full ${
                activity.type === 'SUCCESS' ? 'bg-emerald-500' : 
                activity.type === 'FAILURE' ? 'bg-red-600 animate-pulse' :
                'bg-blue-500'
              }`}></div>
              <div>
                <span className="font-bold text-sm">{activity.userName}</span>
                <span className="text-neutral-500 text-sm ml-2">
                  {activity.type === 'SUCCESS' ? 'conquered the day' : 
                   activity.type === 'FAILURE' ? 'failed the protocol' :
                   'initiated output session'}
                </span>
                <div className="text-[10px] text-neutral-600 mono mt-1 uppercase">{activity.date}</div>
              </div>
            </div>
            
            {activity.type === 'SUCCESS' && (
              <button 
                onClick={() => onWitness(activity.id)}
                className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/5 border border-white/5 hover:bg-white/10 transition-all text-[10px] font-black uppercase tracking-widest"
              >
                Witnessed {activity.witnessCount > 0 && <span className="text-emerald-400">{activity.witnessCount}</span>}
              </button>
            )}
          </div>
        ))
      )}
    </div>
  );
};

export default ActivityFeed;
