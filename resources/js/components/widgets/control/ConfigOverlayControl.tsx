import { MonitorUp, MonitorX } from 'lucide-react';
import { useRef, useState } from 'react';

export default function ScreenShareConfigControl() {
    const streamRef = useRef<MediaStream | null>(null);
    const [isSharing, setIsSharing] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const startSharing = async () => {
        try {
            setError(null);

            if (!navigator.mediaDevices?.getDisplayMedia) {
                setError('O teu browser não suporta partilha de ecrã.');
                return;
            }

            const stream = await navigator.mediaDevices.getDisplayMedia({
                video: true,
                audio: true,
            });

            streamRef.current = stream;
            setIsSharing(true);

            stream.getVideoTracks()[0]?.addEventListener('ended', () => {
                stopSharing();
            });

            // Depois podemos ligar isto ao ShareScreen por WebRTC/BroadcastChannel.
            console.log('Screen share iniciado:', stream);
        } catch (error) {
            console.error(error);
            setError('Cancelaste ou não foi possível iniciar a partilha.');
            setIsSharing(false);
        }
    };

    const stopSharing = () => {
        streamRef.current?.getTracks().forEach((track) => {
            track.stop();
        });

        streamRef.current = null;
        setIsSharing(false);
    };

    return (
        <div className="space-y-3 rounded-2xl border border-white/5 bg-black/20 p-4">
            <div className="flex items-center justify-between gap-4">
                <span className="text-xs font-bold tracking-wider uppercase">
                    Screen Share
                </span>

                <button
                    type="button"
                    onClick={isSharing ? stopSharing : startSharing}
                    className={`rounded-full border px-4 py-2 text-xs font-black tracking-widest uppercase transition ${
                        isSharing
                            ? 'border-red-400/40 bg-red-500/10 text-red-400'
                            : 'border-green-400/40 bg-green-500/10 text-green-400'
                    }`}
                >
                    <span className="flex items-center gap-2">
                        {isSharing ? (
                            <MonitorX size={16} />
                        ) : (
                            <MonitorUp size={16} />
                        )}

                        {isSharing ? 'Parar' : 'Partilhar tela'}
                    </span>
                </button>
            </div>

            <div
                className={`text-[10px] font-black tracking-[0.3em] uppercase ${
                    isSharing ? 'text-green-400' : 'text-white/30'
                }`}
            >
                {isSharing ? 'Screen share ativo' : 'Screen share desligado'}
            </div>

            {error && <p className="text-xs font-bold text-red-400">{error}</p>}
        </div>
    );
}
