import { Head } from '@inertiajs/react';
import React, { useState, useEffect } from 'react';
import MenuBar from '@/components/widgets/Menubar';
import { SpotifyWidget } from '@/components/widgets/SpotifyWidget';
import UnifiedChat from '@/components/widgets/UnifiedChat';
import { useOverlaySync } from '@/hooks/useOverlaySync';
import { useSpotify } from '@/hooks/useSpotify';
import SceneTransitionLayout from '@/layouts/TransitionLayout';

export default function Starting({ channel }: { channel: string }) {
    const { focus, accent, timer } = useOverlaySync();
    const spotify = useSpotify();

    const [seconds, setSeconds] = useState(timer);
    const [showFocusNotif, setShowFocusNotif] = useState(false);
    const [prevFocus, setPrevFocus] = useState(focus);

    useEffect(() => {
        setSeconds(timer);
    }, [timer]);

    useEffect(() => {
        const interval = setInterval(() => {
            setSeconds((s) => (s > 0 ? s - 1 : 0));
        }, 1000);

        return () => clearInterval(interval);
    }, []);

    useEffect(() => {
        if (focus !== prevFocus) {
            setPrevFocus(focus);
            setShowFocusNotif(true);

            const t = setTimeout(() => {
                setShowFocusNotif(false);
            }, 3000);

            return () => clearTimeout(t);
        }
    }, [focus]);

    const formatTime = (s: number) => {
        const m = Math.floor(s / 60);
        const sec = s % 60;
        return `${String(m).padStart(2, '0')}:${String(sec).padStart(2, '0')}`;
    };

    const total = timer || 1;
    const progress = seconds / total;

    const radius = 230;
    const circumference = 2 * Math.PI * radius;
    const offset = circumference * (1 - progress);

    const technologies = [
        'Laravel',
        'React',
        'TypeScript',
        'PHP',
        'Tailwind',
        'Inertia',
        'Vite',
        'Docker',
        'MySQL',
        'Redis',
        'Node.js',
        'Git',
    ];

    return (
        <SceneTransitionLayout>
            <Head title="Stream Starting" />

            <style>{`
                @keyframes tech-float {
                    0% { transform: translate3d(0,0,0) rotate(var(--rotation)); opacity: 0.08; }
                    50% { transform: translate3d(40px,-50px,0) rotate(calc(var(--rotation)+8deg)); opacity: 0.25; }
                    100% { transform: translate3d(-30px,30px,0) rotate(calc(var(--rotation)-6deg)); opacity: 0.1; }
                }

                @keyframes grid-drift {
                    0% { background-position: 0 0; }
                    100% { background-position: 72px 72px; }
                }

                @keyframes orbit {
                    0% { transform: translate(0,0) scale(1); }
                    50% { transform: translate(-80px,60px) scale(1.15); }
                    100% { transform: translate(0,0) scale(1); }
                }

                @keyframes orbit-reverse {
                    0% { transform: translate(0,0) scale(1); }
                    50% { transform: translate(60px,-80px) scale(1.1); }
                    100% { transform: translate(0,0) scale(1); }
                }

                @keyframes particle-float {
                    0% { transform: translateY(0px); opacity: 0; }
                    10% { opacity: 0.4; }
                    100% { transform: translateY(-120px); opacity: 0; }
                }

                .animate-grid { animation: grid-drift 40s linear infinite; }
                .animate-orbit { animation: orbit 18s ease-in-out infinite; }
                .animate-orbit-reverse { animation: orbit-reverse 22s ease-in-out infinite; }
            `}</style>

            <MenuBar channel={channel} accent={accent} />

            <div
                className={`absolute top-6 left-1/2 z-50 -translate-x-1/2 transition-all duration-700 ${
                    showFocusNotif
                        ? 'translate-y-0 opacity-100'
                        : '-translate-y-10 opacity-0'
                }`}
            >
                <div className="flex items-center gap-3 rounded-full border border-white/10 bg-black/40 px-6 py-3 shadow-xl backdrop-blur-md">
                    <div
                        className={`h-3 w-3 rounded-full ${
                            focus
                                ? 'bg-emerald-400 shadow-[0_0_12px_rgba(52,211,153,0.9)]'
                                : 'bg-rose-400 shadow-[0_0_12px_rgba(251,113,133,0.9)]'
                        }`}
                    />
                    <span className="font-mono text-xs tracking-[0.3em] text-white/70 uppercase">
                        {focus ? 'Focus Mode Enabled' : 'Focus Mode Disabled'}
                    </span>
                </div>
            </div>

            <div className="absolute inset-0 -z-10 overflow-hidden bg-[#050816]">
                <div
                    className="absolute inset-0 opacity-40"
                    style={{
                        background: `
                            radial-gradient(circle at 50% 35%, ${accent}40 0%, transparent 35%),
                            radial-gradient(circle at 15% 80%, ${accent}25 0%, transparent 28%),
                            linear-gradient(135deg, #050816 0%, #0f172a 45%, #020617 100%)
                        `,
                    }}
                />

                <div className="animate-grid absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.035)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.035)_1px,transparent_1px)] bg-[size:72px_72px]" />

                <div className="pointer-events-none absolute inset-0">
                    {Array.from({ length: 40 }).map((_, i) => (
                        <span
                            key={i}
                            className="absolute rounded-full bg-white/10 blur-[1px]"
                            style={{
                                width: `${2 + Math.random() * 4}px`,
                                height: `${2 + Math.random() * 4}px`,
                                top: `${Math.random() * 100}%`,
                                left: `${Math.random() * 100}%`,
                                animation: `particle-float ${10 + Math.random() * 20}s linear infinite`,
                                animationDelay: `${Math.random() * 10}s`,
                            }}
                        />
                    ))}
                </div>

                <div className="absolute inset-0">
                    {technologies.map((tech, index) => (
                        <span
                            key={tech}
                            className="absolute rounded-full border border-white/10 bg-white/[0.035] px-4 py-2 font-mono text-xs font-black tracking-[0.35em] text-white/20 uppercase backdrop-blur-sm"
                            style={
                                {
                                    top: `${12 + ((index * 17) % 76)}%`,
                                    left: `${4 + ((index * 23) % 88)}%`,
                                    '--rotation': `${index * 15}deg`,
                                    animation: `tech-float ${14 + (index % 4) * 6}s ease-in-out infinite`,
                                } as React.CSSProperties
                            }
                        >
                            {tech}
                        </span>
                    ))}
                </div>

                <div
                    className="animate-orbit absolute top-[-18rem] right-[-12rem] h-[38rem] w-[38rem] rounded-full opacity-30 blur-3xl"
                    style={{ backgroundColor: accent }}
                />
                <div className="animate-orbit-reverse absolute bottom-[-20rem] left-[-14rem] h-[42rem] w-[42rem] rounded-full bg-cyan-500/20 blur-3xl" />

                <div className="pointer-events-none absolute inset-0 opacity-[0.03] mix-blend-overlay">
                    <div className="h-full w-full bg-[url('/noise.png')]" />
                </div>
            </div>

            <main className="grid h-full grid-cols-[450px_1fr_450px] items-center px-20">
                <div className="space-y-8">
                    <div className="aspect-video rounded-[32px] border border-white/10 bg-slate-950/45 backdrop-blur-md" />

                    <div className="rounded-[28px] border border-white/10 bg-slate-950/45 backdrop-blur-md">
                        <SpotifyWidget {...spotify} />
                    </div>
                </div>

                <div className="text-center">
                    <div className="relative flex items-center justify-center">
                        <svg className="absolute" width="520" height="520">
                            <circle
                                cx="260"
                                cy="260"
                                r={radius}
                                stroke="rgba(255,255,255,0.08)"
                                strokeWidth="2"
                                fill="transparent"
                            />
                            <circle
                                cx="260"
                                cy="260"
                                r={radius}
                                stroke={accent}
                                strokeWidth="2"
                                fill="transparent"
                                strokeDasharray={circumference}
                                strokeDashoffset={offset}
                                strokeLinecap="round"
                                transform="rotate(-90 260 260)"
                                style={{
                                    transition: 'stroke-dashoffset 1s linear',
                                    filter: `drop-shadow(0 0 14px ${accent})`,
                                }}
                            />
                        </svg>

                        <div
                            className="relative z-10 bg-clip-text font-mono text-[96px] leading-none font-light tracking-tight text-transparent"
                            style={{
                                backgroundImage: `linear-gradient(180deg, #ffffff 0%, ${accent} 60%, #67e8f9 100%)`,
                            }}
                        >
                            {formatTime(seconds)}
                        </div>
                    </div>

                    <div className="mt-6 animate-pulse font-mono text-lg tracking-[0.7em] text-white/40 uppercase">
                        Starting ...
                    </div>
                </div>

                <div className="rounded-[32px] border border-white/10 bg-slate-950/45 backdrop-blur-md">
                    <UnifiedChat channel={channel} accent={accent} />
                </div>
            </main>
        </SceneTransitionLayout>
    );
}
