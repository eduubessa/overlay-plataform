import React, { useEffect, useRef, useState } from 'react';

type ConnectionStatus = 'idle' | 'connected' | 'stopped';

interface UseScreenShareReturn {
    videoRef: React.RefObject<HTMLVideoElement>;
    isConnected: boolean;
    status: ConnectionStatus;
}

const ICE_SERVERS: RTCIceServer[] = [{ urls: 'stun:stun.l.google.com:19302' }];

const BROADCAST_CHANNEL_ID = 'screen-share-channel';

export function useScreenShare(): UseScreenShareReturn {
    const videoRef = useRef<HTMLVideoElement>(null);
    const peerRef = useRef<RTCPeerConnection | null>(null);
    const channelRef = useRef<BroadcastChannel | null>(null);

    const [isConnected, setIsConnected] = useState(false);
    const [status, setStatus] = useState<ConnectionStatus>('idle');

    useEffect(() => {
        const channel = new BroadcastChannel(BROADCAST_CHANNEL_ID);
        const peer = new RTCPeerConnection({ iceServers: ICE_SERVERS });

        channelRef.current = channel;
        peerRef.current = peer;

        const attachStream = (stream: MediaStream) => {
            if (videoRef.current) {
                videoRef.current.srcObject = stream;
            }
            setIsConnected(true);
            setStatus('connected');
        };

        const detachStream = () => {
            if (videoRef.current) {
                videoRef.current.srcObject = null;
            }
            setIsConnected(false);
            setStatus('stopped');
        };

        peer.ontrack = (event) => attachStream(event.streams[0]);

        peer.onicecandidate = ({ candidate }) => {
            if (candidate) {
                channel.postMessage({
                    type: 'candidate-from-screen',
                    candidate,
                });
            }
        };

        channel.onmessage = async ({ data: message }) => {
            if (message.type === 'control-ready') {
                channel.postMessage({ type: 'screen-ready' });
            }

            if (message.type === 'offer-from-control') {
                await peer.setRemoteDescription(message.offer);
                const answer = await peer.createAnswer();
                await peer.setLocalDescription(answer);
                channel.postMessage({ type: 'answer-from-screen', answer });
            }

            if (message.type === 'candidate-from-control') {
                await peer.addIceCandidate(message.candidate);
            }

            if (message.type === 'screen-share-stopped') {
                detachStream();
            }
        };

        channel.postMessage({ type: 'screen-ready' });

        return () => {
            detachStream();
            peer.close();
            channel.close();
        };
    }, []);

    // @ts-ignore
    return { videoRef, isConnected, status };
}
