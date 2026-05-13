import { Activity } from 'lucide-react';
import React, { useEffect, useState } from 'react';
import ScreenShareConfigControl from './ScreenShareConfigControl';

export default function Config() {
    const [focus, setFocus] = useState(
        localStorage.getItem('overlay_focus') === 'true',
    );

    const [timer, setTimer] = useState(
        localStorage.getItem('overlay_timer') || '600',
    );

    // ... existing code ...

    return (
        <section className="space-y-8 rounded-[32px] border border-white/10 bg-white/5 p-8">
            <h2 className="flex items-center gap-2 text-sm font-black tracking-[0.2em] text-indigo-400 uppercase">
                <Activity size={16} /> System Config
            </h2>

            <div className="space-y-6">
                <ScreenShareConfigControl />
                <div className="flex items-center justify-between rounded-2xl border border-white/5 bg-black/20 p-4">
                    <span className="text-xs font-bold tracking-wider uppercase">
                        Mode Focus
                    </span>
                    <button
                        type="button"
                        onClick={() => handleClickSetFocus(!focus)}
                        className={`relative h-7 w-12 rounded-full transition-all duration-300 ${focus ? 'bg-indigo-500 shadow-[0_0_15px_rgba(99,102,241,0.4)]' : 'bg-slate-700'}`}
                    >
                        <div
                            className={`absolute top-1 h-5 w-5 rounded-full bg-white transition-all duration-300 ${focus ? 'left-6' : 'left-1'}`}
                        />
                    </button>
                </div>
                <label className="block space-y-2">
                    <span className="text-[10px] font-bold tracking-widest uppercase opacity-40">
                        Timer (Seconds)
                    </span>
                    <input
                        type="number"
                        value={timer}
                        onChange={(e) => setTimer(e.target.value)}
                        className="w-full rounded-xl border border-white/5 bg-black/20 px-4 py-3 text-center font-mono text-xl text-white transition-all outline-none focus:border-indigo-500/50"
                    />
                </label>
                // ... existing code ...
            </div>
        </section>
    );
}
