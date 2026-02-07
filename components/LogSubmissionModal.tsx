
import React, { useState, useEffect } from 'react';

interface LogSubmissionModalProps {
  startTime: number;
  onComplete: (success: boolean, data: any) => void;
  onCancel: () => void;
}

const LogSubmissionModal: React.FC<LogSubmissionModalProps> = ({ startTime, onComplete, onCancel }) => {
  const [evidence, setEvidence] = useState('');
  const [delta, setDelta] = useState('');
  const [next, setNext] = useState('');
  const [elapsed, setElapsed] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setElapsed(Math.floor((Date.now() - startTime) / 1000));
    }, 1000);
    return () => clearInterval(interval);
  }, [startTime]);

  const formatTime = (seconds: number) => {
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    const s = seconds % 60;
    return `${h > 0 ? h + ':' : ''}${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!evidence || !delta || !next) return;
    onComplete(true, { evidence, delta, next, duration: elapsed });
  };

  return (
    <div className="fixed inset-0 z-[100] bg-black/90 backdrop-blur-md flex items-center justify-center p-4 animate-in fade-in duration-300">
      <div className="w-full max-w-md bg-neutral-900 border border-white/10 rounded-3xl overflow-hidden shadow-2xl">
        <div className="p-8 text-center border-b border-white/5 bg-black/40">
          <div className="text-[10px] mono text-red-600 uppercase tracking-[0.4em] mb-2 font-black">Session Logged</div>
          <div className="text-5xl font-black italic heading tracking-tighter text-white mb-2">
            {formatTime(elapsed)}
          </div>
          <div className="text-[10px] mono text-neutral-500 uppercase tracking-widest">Total Output Time</div>
        </div>

        <form onSubmit={handleSubmit} className="p-8 space-y-6">
          <div>
            <label className="block text-[9px] font-black text-neutral-500 uppercase tracking-widest mb-2">Produced Artifact</label>
            <input
              autoFocus
              required
              placeholder="e.g. 500 lines of rust, 3 UI mocks"
              className="w-full bg-black border border-white/10 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-red-600 transition-all mono text-white"
              value={evidence}
              onChange={e => setEvidence(e.target.value)}
            />
          </div>

          <div>
            <label className="block text-[9px] font-black text-neutral-500 uppercase tracking-widest mb-2">State Change (V0 -> V1)</label>
            <textarea
              required
              rows={2}
              placeholder="What specifically changed in the system?"
              className="w-full bg-black border border-white/10 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-red-600 transition-all mono text-white resize-none"
              value={delta}
              onChange={e => setDelta(e.target.value)}
            />
          </div>

          <div>
            <label className="block text-[9px] font-black text-neutral-500 uppercase tracking-widest mb-2">Next Execution Step</label>
            <input
              required
              placeholder="The single priority for next session"
              className="w-full bg-black border border-white/10 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-red-600 transition-all mono text-white"
              value={next}
              onChange={e => setNext(e.target.value)}
            />
          </div>

          <div className="flex gap-3 pt-4">
            <button
              type="button"
              onClick={onCancel}
              className="flex-1 py-4 rounded-xl border border-white/10 text-[10px] font-black uppercase tracking-widest text-neutral-500 hover:text-white transition-all"
            >
              Discard
            </button>
            <button
              type="submit"
              className="flex-[2] py-4 rounded-xl bg-red-600 text-white text-[10px] font-black uppercase tracking-[0.2em] shadow-[0_10px_30px_rgba(220,38,38,0.3)] hover:bg-red-500 active:scale-95 transition-all"
            >
              Verify Session
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default LogSubmissionModal;
