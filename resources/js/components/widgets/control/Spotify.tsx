import { Pause, Play, Radio, SkipBack, SkipForward } from 'lucide-react';
import { useSpotify } from '@/hooks/useSpotify';

interface Props {
    isSpotifyConnected: boolean;
}

const timeFormat = (ms: number): string => {
    if (!ms || ms < 0) return '00:00';
    const minutes = Math.floor(ms / 60000);
    const seconds = Math.floor((ms % 60000) / 1000);
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
};

export default function Spotify({ isSpotifyConnected }: Props) {
    const spotify = useSpotify();

    const progressPct =
        spotify.duration_ms > 0
            ? Math.min((spotify.progress_ms / spotify.duration_ms) * 100, 100)
            : 0;

    return (
        <section className="flex flex-col items-center rounded-[32px] border border-white/10 bg-white/5 p-8">
            <h2 className="mb-8 flex items-center gap-2 self-start text-sm font-black tracking-[0.2em] text-[#1DB954] uppercase">
                <Radio size={16} /> Spotify Sync
            </h2>

            {isSpotifyConnected ? (
                <div className="flex w-full flex-col items-center">
                    <div className="mb-6 text-center">
                        <h3 className="max-w-[260px] truncate text-lg font-black text-white">
                            {spotify.track ?? 'Nothing Playing'}
                        </h3>
                        <p className="mt-1 text-[10px] font-bold tracking-[0.2em] text-[#1DB954] uppercase">
                            {spotify.artist ?? 'Spotify Active'}
                        </p>
                    </div>

                    <div className="relative mb-8 shadow-2xl">
                        <img
                            src={
                                spotify.album_art ??
                                'https://placehold.co/300x300/111/333?text='
                            }
                            className="h-44 w-44 rounded-2xl border border-white/10 object-cover"
                            alt={spotify.track ?? 'Album cover'}
                        />
                        {!spotify.is_playing && spotify.track && (
                            <div className="absolute inset-0 flex items-center justify-center rounded-2xl bg-black/50">
                                <Pause size={32} className="text-white/60" />
                            </div>
                        )}
                    </div>

                    <div className="mb-8 w-full space-y-3 px-4">
                        <div className="h-1 w-full overflow-hidden rounded-full bg-white/5">
                            <div
                                className="h-full rounded-full bg-[#1DB954] shadow-[0_0_8px_rgba(29,185,84,0.4)] transition-all duration-1000"
                                style={{ width: `${progressPct.toFixed(2)}%` }}
                            />
                        </div>
                        <div className="flex justify-between font-mono text-[9px] tracking-widest text-slate-500 uppercase">
                            <span>{timeFormat(spotify.progress_ms)}</span>
                            <span>{timeFormat(spotify.duration_ms)}</span>
                        </div>
                    </div>

                    <div className="flex items-center gap-8">
                        <button
                            onClick={spotify.previous}
                            disabled={spotify.isActioning}
                            className="text-slate-500 transition-colors hover:text-white disabled:opacity-40"
                            aria-label="Previous track"
                        >
                            <SkipBack size={20} />
                        </button>

                        <button
                            onClick={spotify.togglePlay}
                            disabled={spotify.isActioning}
                            className="flex h-14 w-14 items-center justify-center rounded-full bg-white text-black shadow-lg transition-all hover:scale-105 active:scale-95 disabled:opacity-60"
                            aria-label={spotify.is_playing ? 'Pause' : 'Play'}
                        >
                            {spotify.is_playing ? (
                                <Pause size={24} fill="currentColor" />
                            ) : (
                                <Play
                                    size={24}
                                    fill="currentColor"
                                    className="translate-x-0.5"
                                />
                            )}
                        </button>

                        <button
                            onClick={spotify.next}
                            disabled={spotify.isActioning}
                            className="text-slate-500 transition-colors hover:text-white disabled:opacity-40"
                            aria-label="Next track"
                        >
                            <SkipForward size={20} />
                        </button>
                    </div>
                </div>
            ) : (
                <div className="flex flex-1 flex-col items-center justify-center opacity-20">
                    <Radio size={48} />
                </div>
            )}
        </section>
    );
}
