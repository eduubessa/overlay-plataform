import { useCallback, useEffect, useRef, useState } from 'react';

interface OBSScene {
    sceneName: string;
    sceneIndex: number;
}

interface OBSAudioSource {
    inputName: string;
    inputVolumeMul: number;
    inputVolumeDb: number;
    inputMuted: boolean;
    inputLevelsMul: number[][];
}

interface OBSStreamStatus {
    outputActive: boolean;
    outputBytes: number;
    outputTotalBytes?: number;
}

interface OBSStats {
    cpuUsage: number;
    memoryUsage: number;
    availableDiskSpace: number;
    activeFps: number;
    averageFrameRenderTime: number;
    renderSkippedFrames: number;
    renderTotalFrames: number;
    outputSkippedFrames: number;
    outputTotalFrames: number;
}

export interface OBSState {
    connected: boolean;
    streaming: boolean;
    streamTimecode: string;
    currentScene: string;
    scenes: OBSScene[];
    audioSources: OBSAudioSource[];
    stats: OBSStats | null;
    bitrate: number;
}

const DEFAULT_STATE: OBSState = {
    connected: false,
    streaming: false,
    streamTimecode: '-',
    currentScene: '',
    scenes: [],
    audioSources: [],
    stats: null,
    bitrate: 0,
};

export function useOBSWebSocket(
    host = 'localhost',
    port = 3333,
    password = '',
) {
    const [state, setState] = useState<OBSState>(DEFAULT_STATE);

    const wsRef = useRef<WebSocket | null>(null);
    const pendingRef = useRef(new Map<string, (data: unknown) => void>());
    const reconnectRef = useRef<ReturnType<typeof setTimeout> | null>(null);

    // STREAM CONTROL
    const streamStartRef = useRef<number | null>(null);

    // BITRATE
    const lastBytesRef = useRef<{ bytes: number; time: number } | null>(null);

    const send = useCallback(
        (requestType: string, requestData: Record<string, unknown> = {}) => {
            return new Promise<unknown>((resolve, reject) => {
                const ws = wsRef.current;

                if (!ws || ws.readyState !== WebSocket.OPEN) {
                    reject('WebSocket not connected');
                    return;
                }

                const requestId = crypto.randomUUID();

                pendingRef.current.set(requestId, resolve);

                ws.send(
                    JSON.stringify({
                        op: 6,
                        d: { requestType, requestId, requestData },
                    }),
                );
            });
        },
        [],
    );

    const connect = useCallback(() => {
        wsRef.current?.close();

        const ws = new WebSocket(`ws://${host}:${port}`);
        wsRef.current = ws;

        ws.onmessage = (e) => handleMessage(e.data);

        ws.onclose = () => {
            setState(DEFAULT_STATE);
            reconnectRef.current = setTimeout(connect, 5000);
        };

        ws.onerror = () => ws.close();
    }, [host, port]);

    const handleMessage = useCallback(
        async (raw: string) => {
            const msg = JSON.parse(raw);

            // AUTH
            if (msg.op === 0) {
                const hello = msg.d;

                const authPayload: any = { rpcVersion: 1 };

                if (hello.authentication && password) {
                    const encoder = new TextEncoder();

                    const salted = password + hello.authentication.salt;
                    const hash1 = await crypto.subtle.digest(
                        'SHA-256',
                        encoder.encode(salted),
                    );

                    const b64 = btoa(
                        String.fromCharCode(...new Uint8Array(hash1)),
                    );

                    const combined = b64 + hello.authentication.challenge;

                    const hash2 = await crypto.subtle.digest(
                        'SHA-256',
                        encoder.encode(combined),
                    );

                    authPayload.authentication = btoa(
                        String.fromCharCode(...new Uint8Array(hash2)),
                    );
                }

                wsRef.current?.send(JSON.stringify({ op: 1, d: authPayload }));
                return;
            }

            // CONNECTED
            if (msg.op === 2) {
                setState((prev) => ({ ...prev, connected: true }));

                await Promise.all([
                    send('GetSceneList'),
                    send('GetStreamStatus'),
                    send('GetStats'),
                    send('GetInputList'),
                ]);

                return;
            }

            // RESPONSES
            if (msg.op === 7) {
                const res = msg.d;

                const resolver = pendingRef.current.get(res.requestId);
                resolver?.(res.responseData);
                pendingRef.current.delete(res.requestId);

                // SCENES
                if (res.requestType === 'GetSceneList') {
                    const data = res.responseData;

                    setState((prev) => ({
                        ...prev,
                        currentScene: data.currentProgramSceneName,
                        scenes: [...data.scenes].reverse(),
                    }));
                }

                // STATS
                if (res.requestType === 'GetStats') {
                    setState((prev) => ({
                        ...prev,
                        stats: res.responseData as OBSStats,
                    }));
                }

                // STREAM STATUS + BITRATE
                if (res.requestType === 'GetStreamStatus') {
                    const data = res.responseData as OBSStreamStatus;

                    const now = Date.now();

                    // START/STOP STREAM TIMER
                    if (data.outputActive && !streamStartRef.current) {
                        streamStartRef.current = now;
                    }

                    if (!data.outputActive) {
                        streamStartRef.current = null;
                        lastBytesRef.current = null;
                    }

                    // ✔️ BITRATE FIX
                    const bytes =
                        (data as any).outputTotalBytes ?? data.outputBytes ?? 0;

                    let bitrate = 0;

                    if (data.outputActive && lastBytesRef.current) {
                        const deltaBytes = bytes - lastBytesRef.current.bytes;

                        const deltaSeconds =
                            (now - lastBytesRef.current.time) / 1000;

                        if (deltaSeconds > 0 && deltaBytes > 0) {
                            bitrate = Math.round(
                                (deltaBytes * 8) / 1000 / deltaSeconds,
                            );
                        }
                    }

                    lastBytesRef.current = {
                        bytes,
                        time: now,
                    };

                    setState((prev) => ({
                        ...prev,
                        streaming: data.outputActive,
                        bitrate: data.outputActive ? bitrate : 0,
                    }));
                }

                return;
            }

            // EVENTS
            if (msg.op === 5) {
                const event = msg.d;

                // STREAM STATE
                if (event.eventType === 'StreamStateChanged') {
                    const active = event.eventData.outputActive;
                    const now = Date.now();

                    if (active) {
                        streamStartRef.current = now;
                    } else {
                        streamStartRef.current = null;
                        lastBytesRef.current = null;
                    }

                    setState((prev) => ({
                        ...prev,
                        streaming: active,
                        streamTimecode: active ? prev.streamTimecode : '-',
                    }));
                }

                // AUDIO VOLUME
                if (event.eventType === 'InputVolumeChanged') {
                    const data = event.eventData;

                    setState((prev) => ({
                        ...prev,
                        audioSources: prev.audioSources.map((s) =>
                            s.inputName === data.inputName
                                ? {
                                      ...s,
                                      inputVolumeMul: data.inputVolumeMul,
                                  }
                                : s,
                        ),
                    }));
                }

                // AUDIO MUTE
                if (event.eventType === 'InputMuteStateChanged') {
                    const data = event.eventData;

                    setState((prev) => ({
                        ...prev,
                        audioSources: prev.audioSources.map((s) =>
                            s.inputName === data.inputName
                                ? {
                                      ...s,
                                      inputMuted: data.inputMuted,
                                  }
                                : s,
                        ),
                    }));
                }

                // AUDIO METERS (REAL TIME LEVELS)
                if (event.eventType === 'InputVolumeMeters') {
                    const data = event.eventData;

                    setState((prev) => ({
                        ...prev,
                        audioSources: prev.audioSources.map((s) => {
                            const found = data.inputs.find(
                                (i: any) => i.inputName === s.inputName,
                            );

                            return found
                                ? {
                                      ...s,
                                      inputLevelsMul: found.inputLevelsMul,
                                  }
                                : s;
                        }),
                    }));
                }

                if (event.eventType === 'CurrentProgramSceneChanged') {
                    setState((prev) => ({
                        ...prev,
                        currentScene: event.eventData.sceneName,
                    }));
                }
            }
        },
        [send, password],
    );

    // CONNECT
    useEffect(() => {
        connect();

        return () => {
            reconnectRef.current && clearTimeout(reconnectRef.current);
            wsRef.current?.close();
        };
    }, [connect]);

    // ✔️ STREAM TIMER (LOCAL ACCURATE)
    useEffect(() => {
        if (!state.streaming) return;

        const interval = setInterval(() => {
            if (!streamStartRef.current) return;

            const diff = Math.floor(
                (Date.now() - streamStartRef.current) / 1000,
            );

            const h = String(Math.floor(diff / 3600)).padStart(2, '0');
            const m = String(Math.floor((diff % 3600) / 60)).padStart(2, '0');
            const s = String(diff % 60).padStart(2, '0');

            setState((prev) => ({
                ...prev,
                streamTimecode: `${h}:${m}:${s}`,
            }));
        }, 1000);

        return () => clearInterval(interval);
    }, [state.streaming]);

    // STATS POLLING
    useEffect(() => {
        if (!state.connected) return;

        const interval = setInterval(() => {
            send('GetStats').then((data) => {
                if (!data) return;

                setState((prev) => ({
                    ...prev,
                    stats: data as OBSStats,
                }));
            });
        }, 2000);

        return () => clearInterval(interval);
    }, [state.connected, send]);

    // ACTIONS
    const switchScene = useCallback(
        (sceneName: string) =>
            send('SetCurrentProgramScene', {
                sceneName,
            }),
        [send],
    );

    const setInputVolume = useCallback(
        (inputName: string, volumeMul: number) =>
            send('SetInputVolume', {
                inputName,
                inputVolumeMul: volumeMul,
            }),
        [send],
    );

    const toggleInputMute = useCallback(
        (inputName: string) =>
            send('ToggleInputMute', {
                inputName,
            }),
        [send],
    );

    return {
        ...state,
        switchScene,
        setInputVolume,
        toggleInputMute,
    };
}
