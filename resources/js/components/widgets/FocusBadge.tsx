import React from 'react';
import { Focus } from 'lucide-react';

interface FocusBadgeProps {
    accent: string;
    visible: boolean;
}

export default function FocusBadge({ accent, visible }: FocusBadgeProps) {
    return (
        <div
            className={`pointer-events-none absolute top-10 left-1/2 z-50 -translate-x-1/2 transition-all duration-500 ${
                visible
                    ? 'translate-y-0 opacity-100'
                    : '-translate-y-3 opacity-0'
            }`}
        >
            <div
                className="flex items-center gap-2 rounded-full border bg-black/50 px-5 py-2 backdrop-blur-md"
                style={{ borderColor: `${accent}40` }}
            >
                <span className="relative flex h-1.5 w-1.5">
                    <span
                        className="absolute inline-flex h-full w-full animate-ping rounded-full opacity-60"
                        style={{ backgroundColor: accent }}
                    />
                    <span
                        className="relative inline-flex h-1.5 w-1.5 rounded-full"
                        style={{ backgroundColor: accent }}
                    />
                </span>

                <Focus size={11} strokeWidth={1.5} className="text-white/50" />

                <span className="font-mono text-[10px] tracking-[0.3em] text-white/60 uppercase">
                    Focus Mode
                </span>
            </div>
        </div>
    );
}
