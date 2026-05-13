import { Head } from '@inertiajs/react';
import SceneTransitionLayout from '@/layouts/TransitionLayout';
import MenuBar from '@/components/widgets/Menubar';
import PomodoroWidget from '@/components/widgets/Pomodoro';
import FocusBadge from '@/components/widgets/FocusBadge';
import OfflineState from '@/components/widgets/OfflineState';
import WebcamWidget from '@/components/widgets/Webcam';
import { useScreenShare } from '@/hooks/useScreenShare';
import { useOverlaySync } from '@/hooks/useOverlaySync';

interface ShareScreenProps {
    channel: string;
}

export default function ShareScreen({ channel }: ShareScreenProps) {
    const { videoRef, isConnected, status } = useScreenShare();
    const { focus, accent } = useOverlaySync();

    return (
        <SceneTransitionLayout>
            <Head title="Screen Share" />

            <div className="relative h-screen w-screen overflow-hidden bg-black text-white">
                <video
                    ref={videoRef}
                    autoPlay
                    muted
                    playsInline
                    className={`absolute inset-0 h-full w-full object-contain transition-opacity duration-500 ${
                        isConnected
                            ? 'opacity-100'
                            : 'pointer-events-none opacity-0'
                    }`}
                />

                {!isConnected && <OfflineState status={status} />}

                <div className="pointer-events-none absolute inset-0 z-10 bg-gradient-to-t from-black/40 via-transparent to-black/10" />

                <FocusBadge accent={accent} visible={focus} />

                <div className="pointer-events-none absolute top-6 right-6 z-20">
                    <WebcamWidget accent={accent} size={60} />
                </div>

                <div className="pointer-events-none absolute right-6 bottom-9 z-20">
                    <PomodoroWidget accent={accent} />
                </div>

                <MenuBar channel={channel} accent={accent} />
            </div>
        </SceneTransitionLayout>
    );
}
