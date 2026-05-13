import { useEffect, useRef, useState } from 'react';

type SpotifyItem = {
    album: SpotifyAlbum;
    artists: SpotifyArtist[];
    disc_number: number;
    duration_ms: number;
    explicit: boolean;
    name: string;
    track_number: number;
    type: string;
};

type SpotifyAlbum = {
    album_type: string;
    artists: SpotifyArtist[];
    images: object[];
    name: string;
    release_date: string;
    release_date_precision: string;
    total_tracks?: number;
    type: string;
}

type SpotifyArtist = {
    name: string;
    type: string;
}


export type SpotifyData = {
    item: SpotifyItem | null;
    track: string | null;
    artist: string | null;
    album_art: string | null;
    progress_ms: number;
    duration_ms: number;
    is_playing: boolean;
};

const fallbackState: SpotifyData = {
    item: null,
    track: null,
    artist: null,
    album_art: null,
    progress_ms: 0,
    duration_ms: 0,
    is_playing: false,
};

const normalizeSpotifyData = (data: SpotifyData | null): SpotifyData => {
    const item = data?.item ?? null;

    return {
        item,
        track: item?.name ?? null,
        artist: item?.artists?.[0]?.name ?? null,
        album_art: item?.album?.images?.[0]?.url ?? null,
        progress_ms: data?.progress_ms ?? 0,
        duration_ms: item?.duration_ms ?? 0,
        is_playing: Boolean(data?.is_playing),
    };
};

export function useSpotify() {
    const [data, setData] = useState<SpotifyData>(fallbackState);

    const syncBaseRef = useRef({
        progressMs: 0,
        durationMs: 0,
        isPlaying: false,
        syncedAt: 0,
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
                    data?: SpotifyData;
                };

                const normalized = normalizeSpotifyData(json.data ?? null);

                syncBaseRef.current = {
                    progressMs: normalized.progress_ms,
                    durationMs: normalized.duration_ms,
                    isPlaying: normalized.is_playing,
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

        channel.listen('.track.updated', (event: { track: SpotifyData }) => {
            const normalized = normalizeSpotifyData(event.track);

            syncBaseRef.current = {
                progressMs: normalized.progress_ms,
                durationMs: normalized.duration_ms,
                isPlaying: normalized.is_playing,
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

                const elapsedMs = Date.now() - syncBaseRef.current.syncedAt;

                const nextProgress = Math.min(
                    syncBaseRef.current.progressMs + elapsedMs,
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
