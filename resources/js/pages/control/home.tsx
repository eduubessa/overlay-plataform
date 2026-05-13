import { Head } from '@inertiajs/react';
import axios from 'axios';
import { useEffect, useState } from 'react';
import {
    Gift,
    Megaphone,
    ShieldAlert,
    Terminal,
    Users,
    Wrench,
    ChevronDown,
    Zap,
} from 'lucide-react';
import Chat from '@/components/widgets/control/Chat';
import Config from '@/components/widgets/control/Config';
import Health from '@/components/widgets/control/Health';
import Spotify from '@/components/widgets/control/Spotify';

interface Props {
    isSpotifyConnected: boolean;
    isYoutubeConnected: boolean;
    isTwitchConnected: boolean;
    systemStatus: { uptime: number; server: string };
}

export default function Control({
    isSpotifyConnected,
    isYoutubeConnected,
    isTwitchConnected,
    systemStatus,
}: Props) {
    const [theme] = useState(localStorage.getItem('overlay_theme') || 'dark');
    const [focus, setFocus] = useState(
        localStorage.getItem('overlay_focus') === 'true',
    );
    const [settingsOpen, setSettingsOpen] = useState(false);

    useEffect(() => {
        localStorage.setItem('overlay_theme', theme);
        localStorage.setItem('overlay_focus', String(focus));
    }, [theme, focus]);

    useEffect(() => {
        const handleClickOutside = () => setSettingsOpen(false);

        document.addEventListener('click', handleClickOutside);

        return () => {
            document.removeEventListener('click', handleClickOutside);
        };
    }, []);

    const handleReauth = (service: 'spotify' | 'youtube' | 'twitch') => {
        window.location.href = `/auth/${service}`;
    };

    const triggerAction = (action: string) => {
        console.log(`Action triggered: ${action}`);
    };

    return (
        <div className="min-h-screen bg-[#0A0A0B] p-8 font-sans text-slate-200">
            <Head title="Stream Command Center" />

            <div className="mx-auto max-w-6xl">
                <header className="mb-12 flex items-start justify-between border-b border-white/5 pb-8">
                    <div className="flex items-start gap-4">
                        <div>
                            <h1 className="text-3xl font-black tracking-tighter text-white uppercase">
                                Command_Center
                            </h1>
                            <p className="mt-1 font-mono text-[10px] tracking-widest text-slate-500 uppercase">
                                {systemStatus.server} // Uptime:{' '}
                                {systemStatus.uptime}m
                            </p>
                        </div>
                    </div>

                    <div className="flex items-start gap-3">
                        <div className="animate-pulse rounded-xl border border-white/10 bg-white/5 px-4 py-2 text-xs font-bold tracking-widest text-green-400 uppercase">
                            ● Live System Active
                        </div>

                        <div
                            className="relative"
                            onClick={(e) => e.stopPropagation()}
                        >
                            <button
                                type="button"
                                onClick={() =>
                                    setSettingsOpen((value) => !value)
                                }
                                className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-slate-300 transition-colors hover:bg-white/10 hover:text-white"
                                aria-label="Settings"
                            >
                                <Wrench size={18} />
                            </button>

                            {settingsOpen ? (
                                <div className="absolute right-0 z-20 mt-2 w-56 overflow-hidden rounded-2xl border border-white/10 bg-[#111114] shadow-2xl">
                                    <button
                                        type="button"
                                        onClick={() => handleReauth('spotify')}
                                        className="flex w-full items-center justify-between px-4 py-3 text-left text-sm text-slate-200 transition-colors hover:bg-white/5"
                                    >
                                        <span>Re-auth Spotify</span>
                                        <ChevronDown
                                            size={16}
                                            className="rotate-[-90deg] text-[#1DB954]"
                                        />
                                    </button>

                                    <button
                                        type="button"
                                        onClick={() => handleReauth('youtube')}
                                        className="flex w-full items-center justify-between px-4 py-3 text-left text-sm text-slate-200 transition-colors hover:bg-white/5"
                                    >
                                        <span>Re-auth YouTube</span>
                                        <ChevronDown
                                            size={16}
                                            className="rotate-[-90deg] text-red-500"
                                        />
                                    </button>

                                    <button
                                        type="button"
                                        onClick={() => handleReauth('twitch')}
                                        className="flex w-full items-center justify-between px-4 py-3 text-left text-sm text-slate-200 transition-colors hover:bg-white/5"
                                    >
                                        <span>Re-auth Twitch</span>
                                        <ChevronDown
                                            size={16}
                                            className="rotate-[-90deg] text-[#9146FF]"
                                        />
                                    </button>
                                </div>
                            ) : null}
                        </div>
                    </div>
                </header>

                <div className="mb-6 grid grid-cols-1 gap-6 lg:grid-cols-3">
                    <Config />
                    <Spotify isSpotifyConnected={isSpotifyConnected} />
                    <Chat messages={[]} />
                </div>

                <Health
                    isSpotifyConnected={isSpotifyConnected}
                    isYoutubeConnected={isYoutubeConnected}
                    isTwitchConnected={isTwitchConnected}
                />

                <section className="mb-12 rounded-[32px] border border-white/10 bg-white/5 p-8">
                    <h2 className="mb-8 flex items-center gap-2 text-sm font-black tracking-[0.2em] text-yellow-500 uppercase">
                        <Zap
                            size={16}
                            className="fill-yellow-500/10 text-yellow-500"
                        />{' '}
                        Interaction Hub
                    </h2>
                    <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
                        <button
                            onClick={() => triggerAction('shoutout')}
                            className="group flex flex-col items-center gap-3 rounded-[24px] border border-indigo-500/10 bg-indigo-500/5 p-6 transition-all hover:bg-indigo-500/15"
                        >
                            <Megaphone className="text-indigo-400 transition-transform group-hover:scale-110" />
                            <span className="text-[10px] font-black tracking-widest uppercase">
                                Shoutout
                            </span>
                        </button>
                        <button
                            onClick={() => triggerAction('thanks')}
                            className="group flex flex-col items-center gap-3 rounded-[24px] border border-green-500/10 bg-green-500/5 p-6 transition-all hover:bg-green-500/15"
                        >
                            <Gift className="text-green-400 transition-transform group-hover:scale-110" />
                            <span className="text-[10px] font-black tracking-widest uppercase">
                                Thanks
                            </span>
                        </button>
                        <button
                            onClick={() => triggerAction('poll')}
                            className="group flex flex-col items-center gap-3 rounded-[24px] border border-orange-500/10 bg-orange-500/5 p-6 transition-all hover:bg-orange-500/15"
                        >
                            <Users className="text-orange-400 transition-transform group-hover:scale-110" />
                            <span className="text-[10px] font-black tracking-widest uppercase">
                                Poll
                            </span>
                        </button>
                        <button
                            onClick={() => triggerAction('panic')}
                            className="group flex flex-col items-center gap-3 rounded-[24px] border border-red-500/10 bg-red-500/5 p-6 transition-all hover:bg-red-500/15"
                        >
                            <ShieldAlert className="text-red-400 transition-transform group-hover:scale-110" />
                            <span className="text-[10px] font-black tracking-widest text-red-400 uppercase">
                                Panic
                            </span>
                        </button>
                    </div>
                </section>

                <footer className="flex items-center justify-between pb-12 opacity-30">
                    <div className="flex gap-6 text-[10px] font-black tracking-[0.2em] uppercase">
                        <button
                            onClick={() => localStorage.clear()}
                            className="transition-colors hover:text-red-500"
                        >
                            Reset System
                        </button>
                    </div>
                    <div className="flex items-center gap-2 font-mono text-[9px] tracking-tighter">
                        <Terminal size={12} />
                        <span>V3.4.5 // SYSTEM_INTEGRATED</span>
                    </div>
                </footer>
            </div>
        </div>
    );
}
