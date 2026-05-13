import React, { useEffect, useRef, useState } from 'react';
import {
    ChevronDown,
    Cog,
    HelpCircle,
    Layers,
    Wifi,
    WifiOff,
} from 'lucide-react';

interface Props {
    isSpotifyConnected: boolean;
    isYoutubeConnected: boolean;
    isTwitchConnected: boolean;
}

export default function Health({
    isSpotifyConnected,
    isYoutubeConnected,
    isTwitchConnected,
}: Props) {
    const [isLoading] = useState(false);
    const [isDropdownOpen, setIsDropdownOpen] = useState(false);
    const dropdownRef = useRef<HTMLDivElement | null>(null);

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (
                dropdownRef.current &&
                !dropdownRef.current.contains(event.target as Node)
            ) {
                setIsDropdownOpen(false);
            }
        };

        document.addEventListener('mousedown', handleClickOutside);

        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, []);

    const handleReauth = (service: 'spotify' | 'youtube' | 'twitch') => {
        window.location.href = `/auth/${service}`;
    };

    const services = [
        {
            id: 'spotify',
            name: 'Spotify',
            connected: isSpotifyConnected,
            badge: 'AUDIO',
        },
        {
            id: 'youtube',
            name: 'YouTube',
            connected: isYoutubeConnected,
            badge: 'VIDEO',
        },
        {
            id: 'twitch',
            name: 'Twitch',
            connected: isTwitchConnected,
            badge: 'LIVE',
        },
        {
            id: 'obs',
            name: 'OBS Studio',
            connected: null,
            badge: 'STREAM',
        },
        { id: 'discord', name: 'Discord', connected: null, badge: 'SOCIAL' },
        { id: 'notion', name: 'Notion', connected: null, badge: 'DOCS' },
    ];

    if (isLoading) {
        return (
            <section className="mb-6 rounded-[32px] border border-white/10 bg-white/5 p-8">
                <div className="mb-8 flex animate-pulse items-center gap-2">
                    <div className="h-4 w-32 rounded bg-white/10" />
                </div>
                <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                    {[1, 2, 3].map((i) => (
                        <div
                            key={i}
                            className="h-20 rounded-2xl border border-white/5 bg-white/5"
                        />
                    ))}
                </div>
            </section>
        );
    }

    return (
        <section className="mb-6 rounded-[32px] border border-white/10 bg-white/5 p-8">
            <div className="mb-8 flex items-center justify-between">
                <h2 className="flex items-center gap-2 text-sm font-black tracking-[0.2em] text-emerald-400 uppercase">
                    <Layers size={16} /> Ecosystem Health
                </h2>

                <div ref={dropdownRef} className="relative">
                    <button
                        type="button"
                        onClick={() => setIsDropdownOpen((value) => !value)}
                        className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-slate-300 transition-colors hover:bg-white/10 hover:text-white"
                        aria-label="Reconnect services"
                    >
                        <Cog size={18} />
                    </button>

                    {isDropdownOpen ? (
                        <div className="absolute right-0 z-20 mt-2 w-56 overflow-hidden rounded-2xl border border-white/10 bg-[#111114] shadow-2xl">
                            <button
                                type="button"
                                onClick={() => handleReauth('spotify')}
                                className="flex w-full items-center justify-between px-4 py-3 text-left text-sm text-slate-200 transition-colors hover:bg-white/5"
                            >
                                <span>Re-auth Spotify</span>
                                <span className="text-[#1DB954]">
                                    <ChevronDown
                                        size={16}
                                        className="rotate-[-90deg]"
                                    />
                                </span>
                            </button>

                            <button
                                type="button"
                                onClick={() => handleReauth('youtube')}
                                className="flex w-full items-center justify-between px-4 py-3 text-left text-sm text-slate-200 transition-colors hover:bg-white/5"
                            >
                                <span>Re-auth YouTube</span>
                                <span className="text-red-500">
                                    <ChevronDown
                                        size={16}
                                        className="rotate-[-90deg]"
                                    />
                                </span>
                            </button>

                            <button
                                type="button"
                                onClick={() => handleReauth('twitch')}
                                className="flex w-full items-center justify-between px-4 py-3 text-left text-sm text-slate-200 transition-colors hover:bg-white/5"
                            >
                                <span>Re-auth Twitch</span>
                                <span className="text-[#9146FF]">
                                    <ChevronDown
                                        size={16}
                                        className="rotate-[-90deg]"
                                    />
                                </span>
                            </button>
                        </div>
                    ) : null}
                </div>
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
                {services.map((service) => (
                    <div
                        key={service.id}
                        className="group flex items-center justify-between rounded-2xl border border-white/5 bg-black/30 p-5 transition-all hover:border-white/10"
                    >
                        <div className="flex items-center gap-4">
                            {service.connected === true ? (
                                <Wifi
                                    size={18}
                                    className="text-green-500 shadow-[0_0_10px_rgba(34,197,94,0.2)]"
                                />
                            ) : service.connected === false ? (
                                <WifiOff size={18} className="text-red-500" />
                            ) : (
                                <HelpCircle
                                    size={18}
                                    className="text-slate-600"
                                />
                            )}
                            <div>
                                <div className="text-xs font-black tracking-wider text-white uppercase">
                                    {service.name}
                                </div>
                                <div className="font-mono text-[9px] text-slate-500 uppercase">
                                    {service.badge}
                                </div>
                            </div>
                        </div>
                        <span
                            className={`text-[9px] font-black uppercase ${service.connected ? 'text-green-500' : 'text-slate-600'}`}
                        >
                            {service.connected === true
                                ? 'Online'
                                : service.connected === false
                                  ? 'Offline'
                                  : 'Ready'}
                        </span>
                    </div>
                ))}
            </div>
        </section>
    );
}
