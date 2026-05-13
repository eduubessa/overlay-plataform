import { MonitorUp, MonitorX } from 'lucide-react';
import { useRef, useState } from 'react';

export function ScreenShareWidget() {
    const videoRef = useRef<HTMLVideoElement | null>(null);
    const [isSharing, setIsSharing] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const startSharing = async () => {
        try {
            setError(null);

            const stream = await navigator.mediaDevices.getDisplayMedia({
                video: true,
                audio: false,
            });

            if (videoRef.current) {
                videoRef.current.srcObject = stream;
            }

            setIsSharing(true);

            const videoTrack = stream.getVideoTracks()[0];

            videoTrack.addEventListener('ended', () => {
                stopSharing();
            });
        } catch {
            setError('Não foi possível iniciar a partilha de ecrã.');
            setIsSharing(false);
        }
    };

    const stopSharing = () => {
        const stream = videoRef.current?.srcObject as MediaStream | null;

        stream?.getTracks().forEach((track) => track.stop());

        if (videoRef.current) {
            videoRef.current.srcObject = null;
        }

        setIsSharing(false);
    };

    return (
        <div className="space-y-4 rounded-[32px] border border-white/10 bg-white/5 p-4 shadow-2xl backdrop-blur-sm">
            <div className="flex items-center justify-between">
                <span className="font-mono text-xs font-black tracking-[0.3em] uppercase opacity-50">
                    Screen Share
                </span>

                <button
                    type="button"
                    onClick={isSharing ? stopSharing : startSharing}
                    className={`flex items-center gap-2 rounded-full border px-4 py-2 text-xs font-bold uppercase transition ${
                        isSharing
                            ? 'border-red-400/40 bg-red-500/10 text-red-400'
                            : 'border-green-400/40 bg-green-500/10 text-green-400'
                    }`}
                >
                    {isSharing ? (
                        <MonitorX size={16} />
                    ) : (
                        <MonitorUp size={16} />
                    )}
                    {isSharing ? 'Parar' : 'Partilhar'}
                </button>
            </div>

            <div className="relative aspect-video overflow-hidden rounded-2xl bg-black/40">
                <video
                    ref={videoRef}
                    autoPlay
                    muted
                    playsInline
                    className={`h-full w-full object-contain ${
                        isSharing ? 'block' : 'hidden'
                    }`}
                />

                {!isSharing && (
                    <div className="flex h-full items-center justify-center text-[10px] font-black tracking-widest opacity-20">
                        NO SCREEN SOURCE
                    </div>
                )}
            </div>

            {error && <p className="text-xs font-bold text-red-400">{error}</p>}
        </div>
    );
}
