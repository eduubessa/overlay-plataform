import React from 'react';
import { VideoOff } from 'lucide-react';
import { useWebcam } from '@/hooks/useWebcam';

interface WebcamWidgetProps {
    accent: string;
    size?: number;
}

const BASE_WIDTH = 384;
const ASPECT_RATIO = 9 / 16;

function clamp(value: number, min: number, max: number): number {
    return Math.min(Math.max(value, min), max);
}

function resolveScale(size: number): number {
    return clamp(size, 0, 100) / 100;
}

export default function WebcamWidget({ accent, size = 30 }: WebcamWidgetProps) {
    const { videoRef, isActive } = useWebcam();

    const scale = resolveScale(size);
    const width = Math.round(BASE_WIDTH * scale);
    const height = Math.round(width * ASPECT_RATIO);

    if (size === 0) return null;

    return (
        <div
            className="overflow-hidden rounded-2xl border border-white/10 bg-black/60 backdrop-blur-md"
            style={{ width, height }}
        >
            <video
                ref={videoRef}
                autoPlay
                muted
                playsInline
                className={`h-full w-full object-cover transition-opacity duration-500 ${
                    isActive ? 'opacity-100' : 'opacity-0'
                }`}
            />

            {!isActive && (
                <div className="absolute inset-0 flex items-center justify-center">
                    <div className="flex flex-col items-center gap-2">
                        <VideoOff
                            strokeWidth={1}
                            className="text-white/20"
                            style={{
                                width: Math.max(16, width * 0.08),
                                height: Math.max(16, width * 0.08),
                            }}
                        />
                        <span
                            className="font-mono tracking-widest text-white/25 uppercase"
                            style={{ fontSize: Math.max(8, width * 0.028) }}
                        >
                            No Camera
                        </span>
                    </div>
                </div>
            )}

            <div
                className="pointer-events-none absolute inset-0 rounded-2xl"
                style={{ boxShadow: `inset 0 0 0 1px ${accent}20` }}
            />
        </div>
    );
}
