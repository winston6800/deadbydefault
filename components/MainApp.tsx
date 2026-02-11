import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { User, Activity } from '../types';
import { PREDEFINED_GOAL } from '../constants';
import { getTodayDateString } from '../utils';
import TopStreakBar from './TopStreakBar';
import ActivityCard from './ActivityCard';
import LogSubmissionModal from './LogSubmissionModal';
import { useAuth } from '../contexts/AuthContext';
import { 
  loadUserProfile, 
  loadActivities, 
  createActivity, 
  incrementActivityWitness,
  updateUserProfile 
} from '../services/supabaseService';

const MainApp: React.FC = () => {
  const { user: authUser, signOut } = useAuth();
  const [user, setUser] = useState<User | null>(null);
  const [activities, setActivities] = useState<Activity[]>([]);
  const [sessionTime, setSessionTime] = useState<string>("00:00:00");
  const [activeTab, setActiveTab] = useState<'home' | 'bullshit' | 'record' | 'groups' | 'you'>('home');
  const [loading, setLoading] = useState(true);

  // Load user profile and activities
  useEffect(() => {
    if (!authUser) return;

    const loadData = async () => {
      try {
        const profile = await loadUserProfile(authUser.id);
        const acts = await loadActivities();
        
        if (profile) {
          setUser(profile);
        }
        setActivities(acts);
      } catch (error) {
        console.error('[v0] Error loading data:', error);
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, [authUser]);

  // Timer effect for the active button/header
  useEffect(() => {
    if (user?.sessionState === 'ACTIVE' && user.sessionStartTime) {
      const interval = setInterval(() => {
        const diff = Math.floor((Date.now() - user.sessionStartTime!) / 1000);
        const h = Math.floor(diff / 3600).toString().padStart(2, '0');
        const m = Math.floor((diff % 3600) / 60).toString().padStart(2, '0');
        const s = (diff % 60).toString().padStart(2, '0');
        setSessionTime(`${h}:${m}:${s}`);
      }, 1000);
      return () => clearInterval(interval);
    }
  }, [user?.sessionState, user?.sessionStartTime]);

  const handleStartSession = async () => {
    if (!user) return;
    
    const updated = { ...user, sessionState: 'ACTIVE' as const, sessionStartTime: Date.now() };
    setUser(updated);
    await updateUserProfile(updated);
    
    const newActivity: Omit<Activity, 'id' | 'witnessCount'> = {
      userId: user.id,
      userName: user.name,
      userHandle: user.handle,
      userAvatar: user.avatar,
      type: 'START',
      title: 'Output Session Initiated',
      date: getTodayDateString(),
      timeStr: 'Just now',
      timestamp: Date.now(),
    };
    
    const created = await createActivity(newActivity);
    if (created) {
      setActivities(prev => [created, ...prev]);
    }
  };

  const handleEndSession = () => {
    if (!user) return;
    setUser({ ...user, sessionState: 'LOGGING' });
  };

  const handleLogComplete = async (success: boolean, logData: any) => {
    if (!user) return;
    
    const today = getTodayDateString();
    const updated = { 
      ...user, 
      sessionState: 'IDLE' as const, 
      sessionStartTime: undefined,
      logs: { ...user.logs, [today]: success } 
    };
    setUser(updated);
    await updateUserProfile(updated);

    if (success) {
      const newActivity: Omit<Activity, 'id' | 'witnessCount'> = {
        userId: user.id,
        userName: user.name,
        userHandle: user.handle,
        userAvatar: user.avatar,
        type: 'SUCCESS',
        title: 'Deep Work Verified',
        date: today,
        timeStr: 'Moments ago',
        timestamp: Date.now(),
        data: logData
      };
      
      const created = await createActivity(newActivity);
      if (created) {
        setActivities(prev => [created, ...prev]);
      }
    }
  };

  const handleWitness = async (activityId: string) => {
    const activity = activities.find(a => a.id === activityId);
    if (!activity) return;

    await incrementActivityWitness(activityId, activity.userId);
    
    setActivities(prev => prev.map(act => 
      act.id === activityId 
        ? { ...act, witnessCount: act.witnessCount + 1 }
        : act
    ));
  };

  if (loading || !user) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-red-600 border-t-transparent rounded-full animate-spin mb-4 mx-auto"></div>
          <p className="mono text-[10px] text-neutral-500 uppercase tracking-widest">Loading Protocol</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black flex flex-col max-w-md mx-auto relative border-x border-white/5 shadow-[0_0_100px_rgba(255,59,48,0.1)]">
      {/* Log Submission Modal */}
      {user.sessionState === 'LOGGING' && (
        <LogSubmissionModal 
          startTime={user.sessionStartTime!} 
          onComplete={handleLogComplete}
          onCancel={() => setUser({ ...user, sessionState: 'IDLE' })}
        />
      )}

      {/* Identity Simulator Bar (Floating Top) */}
      <div className="fixed top-2 left-1/2 -translate-x-1/2 z-40 bg-black/60 backdrop-blur-md px-4 py-1.5 rounded-full border border-white/10 flex items-center gap-3">
        {user.sessionState === 'ACTIVE' && (
          <div className="flex items-center gap-2 mr-2 border-r border-white/10 pr-3">
            <div className="w-2 h-2 rounded-full bg-red-600 animate-pulse"></div>
            <span className="mono text-[10px] text-white font-black">{sessionTime}</span>
          </div>
        )}
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 rounded-full overflow-hidden border-2 border-red-600 scale-110 shadow-[0_0_10px_rgba(220,38,38,0.5)]">
            <img src={user.avatar} alt={user.name} />
          </div>
          <button 
            onClick={signOut}
            className="text-[8px] mono text-neutral-500 hover:text-red-600 transition-colors uppercase tracking-wider"
          >
            Exit
          </button>
        </div>
      </div>

      {/* Top Navigation */}
      <header className="px-6 pt-14 pb-4 bg-black flex justify-between items-center sticky top-0 z-30">
        <div className="flex items-center gap-4">
          <div className="w-8 h-8 rounded-full bg-neutral-900 border border-white/10 flex items-center justify-center font-bold text-[10px] mono text-neutral-400">
            {user.name.charAt(0)}
          </div>
          <svg className="w-5 h-5 opacity-40" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2"><circle cx="11" cy="11" r="8"/><path d="M21 21l-4.35-4.35"/></svg>
        </div>
        <h1 className="text-sm heading tracking-[0.2em] font-black italic text-white">DEAD FEED</h1>
        <div className="flex gap-4">
           <svg className="w-6 h-6 opacity-40" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2"><path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z"/></svg>
           <div className="relative">
              <svg className="w-6 h-6 opacity-40" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2"><path d="M18 8a6 6 0 00-12 0c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 01-3.46 0"/></svg>
              <span className="absolute -top-1 -right-1 bg-red-600 text-[8px] font-black px-1.5 rounded-full">3</span>
           </div>
        </div>
      </header>

      {/* Content Area */}
      <main className="flex-1 pb-32 overflow-y-auto scrollbar-hide">
        {activeTab === 'home' && (
          <>
            <TopStreakBar logs={user.logs} />
            <div className="flex flex-col">
              {activities.length > 0 ? (
                activities.map(act => (
                  <ActivityCard key={act.id} activity={act} onWitness={handleWitness} />
                ))
              ) : (
                <div className="p-20 text-center">
                   <div className="heading text-6xl text-white/5 mb-4">STATIC</div>
                   <p className="text-neutral-600 text-[10px] mono uppercase tracking-widest">Awaiting First Execution</p>
                </div>
              )}
            </div>
          </>
        )}
        
        {activeTab !== 'home' && (
          <div className="flex flex-col items-center justify-center h-[60vh] px-10 text-center animate-in fade-in duration-700">
             <div className="w-16 h-16 rounded-full bg-red-600/10 flex items-center justify-center mb-6 border border-red-600/20">
                <svg className="w-8 h-8 text-red-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                   {activeTab === 'bullshit' ? (
                     <path d="M18.36 6.64a9 9 0 11-12.73 0M12 2v10" />
                   ) : (
                     <circle cx="12" cy="12" r="10" />
                   )}
                </svg>
             </div>
             <div className="heading text-xl mb-2 tracking-widest">
               {activeTab === 'bullshit' ? 'CUT THE BS' : activeTab.toUpperCase()}
             </div>
             <p className="mono text-[10px] text-neutral-500 uppercase leading-relaxed tracking-wider">
               {activeTab === 'bullshit' 
                ? "Don't focus on BS. Focus on getting a core feature ready." 
                : "Unauthorized module. Focus on the core protocol."}
             </p>
          </div>
        )}
      </main>

      {/* Bottom Nav */}
      <nav className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-md bg-black/95 backdrop-blur-2xl border-t border-white/5 pb-safe z-50">
        <div className="flex justify-around items-center h-20 px-2">
          <TabButton icon="home" active={activeTab === 'home'} onClick={() => setActiveTab('home')} label="Feed" />
          <TabButton icon="bullshit" active={activeTab === 'bullshit'} onClick={() => setActiveTab('bullshit')} label="BS" />
          
          <button 
            onClick={() => user.sessionState === 'ACTIVE' ? handleEndSession() : handleStartSession()}
            className={`-translate-y-8 w-16 h-16 rounded-full flex items-center justify-center shadow-[0_10px_40px_rgba(255,59,48,0.3)] transition-all duration-500 border-4 border-black ${
              user.sessionState === 'ACTIVE' ? 'bg-red-700 animate-pulse scale-110' : 'bg-red-600 hover:scale-105 active:scale-95'
            }`}
          >
            <svg className="w-9 h-9 text-white" viewBox="0 0 24 24" fill="currentColor">
               {user.sessionState === 'ACTIVE' ? (
                 <rect x="7" y="7" width="10" height="10" rx="2" />
               ) : (
                 <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8zm3-8l-5 3V9l5 3z" />
               )}
            </svg>
          </button>

          <TabButton icon="groups" active={activeTab === 'groups'} onClick={() => setActiveTab('groups')} label="Squad" />
          <TabButton icon="you" active={activeTab === 'you'} onClick={() => setActiveTab('you')} label="Stats" />
        </div>
      </nav>
    </div>
  );
};

const TabButton = ({ icon, label, active, onClick }: any) => {
  const icons: Record<string, React.ReactNode> = {
    home: <path d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z"/>,
    bullshit: <path d="M18.36 6.64a9 9 0 11-12.73 0M12 2v10" />,
    groups: <path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 00-3-3.87"/><path d="M16 3.13a4 4 0 010 7.75"/>,
    you: <path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2"/><circle cx="12" cy="7" r="4"/>
  };

  return (
    <button onClick={onClick} className="flex flex-col items-center justify-center gap-1 group w-16">
      <div className={`transition-all duration-300 ${active ? 'text-red-600' : 'text-neutral-700'}`}>
        <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
          {icons[icon]}
        </svg>
      </div>
      <span className={`text-[8px] font-black uppercase tracking-widest ${active ? 'text-white' : 'text-neutral-700'}`}>{label}</span>
    </button>
  );
};

export default MainApp;
