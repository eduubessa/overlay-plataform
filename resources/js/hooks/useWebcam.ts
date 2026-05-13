import { useEffect, useRef, useState } from 'react';

type WebcamStatus = 'idle' | 'active' | 'denied' | 'error';

interface UseWebcamReturn {
    videoRef: React.RefObject<HTMLVideoElement>;
    isActive: boolean;
    status: WebcamStatus;
}

export function useWebcam(): UseWebcamReturn {
    const videoRef = useRef<HTMLVideoElement>(null);
    const streamRef = useRef<MediaStream | null>(null);

    const [isActive, setIsActive] = useState(false);
    const [status, setStatus] = useState<WebcamStatus>('idle');

    useEffect(() => {
        const acquire = async () => {
            try {
                const stream = await navigator.mediaDevices.getUserMedia({
                    video: { width: 1920, height: 1080, facingMode: 'user' },
                    audio: false,
                });

                streamRef.current = stream;

                if (videoRef.current) {
                    videoRef.current.srcObject = stream;
                }

                setIsActive(true);
                setStatus('active');
            } catch (error) {
                const isDenied =
                    error instanceof DOMException &&
                    (error.name === 'NotAllowedError' ||
                        error.name === 'PermissionDeniedError');

                setStatus(isDenied ? 'denied' : 'error');
            }
        };

        acquire();

        return () => {
            streamRef.current?.getTracks().forEach((track) => track.stop());
            streamRef.current = null;

            if (videoRef.current) {
                videoRef.current.srcObject = null;
            }

            setIsActive(false);
        };
    }, []);

    return { videoRef, isActive, status };
}
