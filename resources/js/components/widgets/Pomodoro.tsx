import React from 'react';
import { Timer, Coffee } from 'lucide-react';
import { usePomodoroTimer } from '@/hooks/usePomodoroTimer';

interface PomodoroProps {
    accent: string;
}

const RADIUS = 36;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

export default function Pomodoro({ accent }: PomodoroProps) {
    const { formattedTime, phase, progress, cycle } = usePomodoroTimer();

    const strokeOffset = CIRCUMFERENCE * (1 - progress);
    const PhaseIcon = phase === 'focus' ? Timer : Coffee;

    return (
        <div className="flex items-center gap-3 rounded-2xl border border-white/10 bg-black/40 px-4 py-3 backdrop-blur-md">
            <div className="relative flex items-center justify-center">
                <svg width="88" height="88">
                    <circle
                        cx="44"
                        cy="44"
                        r={RADIUS}
                        stroke="rgba(255,255,255,0.06)"
                        strokeWidth="2"
                        fill="transparent"
                    />
                    <circle
                        cx="44"
                        cy="44"
                        r={RADIUS}
                        stroke={accent}
                        strokeWidth="2"
                        fill="transparent"
                        strokeDasharray={CIRCUMFERENCE}
                        strokeDashoffset={strokeOffset}
                        strokeLinecap="round"
                        transform="rotate(-90 44 44)"
                        style={{
                            transition: 'stroke-dashoffset 1s linear',
                            filter: `drop-shadow(0 0 6px ${accent})`,
                        }}
                    />
                </svg>

                <div className="absolute flex flex-col items-center justify-center">
                    <span
                        className="font-mono text-[15px] leading-none font-light tabular-nums"
                        style={{ color: accent }}
                    >
                        {formattedTime}
                    </span>
                </div>
            </div>

            <div className="flex flex-col gap-1">
                <div className="flex items-center gap-1.5">
                    <PhaseIcon
                        size={11}
                        strokeWidth={1.5}
                        className="text-white/40"
                    />
                    <span className="font-mono text-[10px] tracking-[0.2em] text-white/40 uppercase">
                        {phase === 'focus' ? 'Focus' : 'Break'}
                    </span>
                </div>

                <span className="font-mono text-[10px] text-white/25">
                    Cycle {cycle}
                </span>
            </div>
        </div>
    );
}
