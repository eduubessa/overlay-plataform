import { useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import React from 'react';

type SpotifyApiItem = {
    name: string;
    artists?: { name: string }[];
    album?: {
        name?: string;
        images?: { url: string }[];
    };
    duration_ms?: number;
};

type SpotifyApiData = {
    item?: SpotifyApiItem;
    progress_ms?: number;
    is_playing?: boolean;
};

export type SpotifyData = {
    item: SpotifyApiItem | null;
    track: string | null;
    artist: string | null;
    albumArt: string | null;
    progressMs: number;
    durationMs: number;
    isPlaying: boolean;
};

const fallbackState: SpotifyData = {
    item: null,
    track: null,
    artist: null,
    albumArt: null,
    progressMs: 0,
    durationMs: 0,
    isPlaying: false,
};

const normalizeSpotifyData = (apiData: SpotifyApiData | null): SpotifyData => {
    const item = apiData?.item ?? null;

    return {
        item,
        track: item?.name ?? null,
        artist: item?.artists?.[0]?.name ?? null,
        albumArt: item?.album?.images?.[0]?.url ?? null,
        progressMs: apiData?.progress_ms ?? 0,
        durationMs: item?.duration_ms ?? 0,
        isPlaying: Boolean(apiData?.is_playing),
    };
};

export function useSpotify() {
    const [data, setData] = useState<SpotifyData>(fallbackState);
    const syncBaseRef = useRef<{
        progressMs: number;
        durationMs: number;
        isPlaying: boolean;
        syncedAt: number;
    }>({
        progressMs: 0,
        durationMs: 0,
        isPlaying: false,
        syncedAt: Date.now(),
    });

    useEffect(() => {
        const fetchTrack = async () => {
            try {
                const response = await fetch('/widgets/spotify', {
                    headers: {
                        Accept: 'application/json',
                    },
                    credentials: 'same-origin',
                });

                if (!response.ok) {
                    return;
                }

                const json = (await response.json()) as {
                    data?: SpotifyApiData;
                };

                const normalized = normalizeSpotifyData(json.data ?? null);

                syncBaseRef.current = {
                    progressMs: normalized.progressMs,
                    durationMs: normalized.durationMs,
                    isPlaying: normalized.isPlaying,
                    syncedAt: Date.now(),
                };

                setData(normalized);
            } catch (error) {
                console.error('Failed to load Spotify track', error);
            }
        };

        fetchTrack();
        const interval = setInterval(fetchTrack, 15000);

        return () => clearInterval(interval);
    }, []);

    useEffect(() => {
        if (!window.Echo) {
            return;
        }

        const channel = window.Echo.channel('spotify');

        channel.listen('.track.updated', (event: { track: SpotifyApiData }) => {
            const normalized = normalizeSpotifyData(event.track);

            syncBaseRef.current = {
                progressMs: normalized.progressMs,
                durationMs: normalized.durationMs,
                isPlaying: normalized.isPlaying,
                syncedAt: Date.now(),
            };

            setData(normalized);
        });

        return () => {
            channel.stopListening('.track.updated');
        };
    }, []);

    useEffect(() => {
        const tick = setInterval(() => {
            setData((prev) => {
                if (!syncBaseRef.current.isPlaying) {
                    return prev;
                }

                const elapsedSeconds = Math.floor(
                    (Date.now() - syncBaseRef.current.syncedAt) / 1000,
                );

                const nextProgress = Math.min(
                    syncBaseRef.current.progressMs + elapsedSeconds * 1000,
                    syncBaseRef.current.durationMs,
                );

                return {
                    ...prev,
                    progressMs: nextProgress,
                    durationMs: syncBaseRef.current.durationMs,
                    isPlaying: syncBaseRef.current.isPlaying,
                };
            });
        }, 1000);

        return () => clearInterval(tick);
    }, []);

    return data;
}

import { useSpotify } from '@/hooks/useSpotify';

const formatMs = (ms: number): string => {
    if (!ms || ms < 0) {
        return '00:00';
    }

    const minutes = Math.floor(ms / 60000);
    const seconds = Math.floor((ms % 60000) / 1000);

    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
};

export const SpotifyWidget: React.FC = () => {
    const spotify = useSpotify();

    const track = spotify.track ?? 'Nothing Playing';
    const artist = spotify.artist ?? 'Spotify Active';
    const albumArt = spotify.albumArt ?? 'https://via.placeholder.com/300';
    const durationMs = spotify.durationMs || 1;
    const progressMs = spotify.progressMs || 0;
    const progressPercent = Math.min((progressMs / durationMs) * 100, 100);

    return (
        <div className="flex w-full max-w-[500px] items-center gap-4">
            <motion.div
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                className="h-24 w-24 flex-shrink-0 overflow-hidden rounded-xl border border-white/10 shadow-[0_20px_50px_rgba(0,0,0,0.5)]"
            >
                <img
                    src={albumArt}
                    alt="Cover"
                    className="h-full w-full object-cover"
                />
            </motion.div>

            <div className="relative flex-1 overflow-hidden rounded-2xl border border-white/10 bg-[#1a1a2e]/60 p-4 shadow-2xl backdrop-blur-xl">
                <div className="mb-4">
                    <h3 className="truncate text-lg leading-tight font-bold tracking-tight text-white">
                        {track}
                    </h3>
                    <p className="truncate text-sm font-medium text-white/60">
                        {artist}
                    </p>
                </div>

                <div className="relative">
                    <div className="mb-2 flex justify-between font-mono text-[11px] font-bold text-white tabular-nums">
                        <span>{formatMs(progressMs)}</span>
                        <span>-{formatMs(Math.max(durationMs - progressMs, 0))}</span>
                    </div>

                    <div className="h-[4px] w-full overflow-hidden rounded-full bg-white/10">
                        <div
                            className="h-full rounded-full bg-white/60 shadow-[0_0_8px_rgba(29,185,84,0.4)] transition-all duration-1000"
                            style={{
                                width: `${progressPercent}%`,
                            }}
                        />
                    </div>
                </div>

                <div className="absolute top-0 right-0 -mt-16 -mr-16 h-32 w-32 rounded-full bg-white/5 blur-[40px]" />
            </div>
        </div>
    );
};
