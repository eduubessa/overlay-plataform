import { Trash2, Play } from 'lucide-react';
import type { Scene, SceneSchedule } from '@/types/scene';

interface SceneListProps {
    scenes: Scene[];
    schedules: SceneSchedule[];
    activeSeconds: number;
    isDispatching: boolean;
    overlaySessionId: string;
    onActivate: (id: string, sessionId: string) => Promise<void>;
    onDelete: (id: string) => Promise<void>;
}

function formatTime(seconds: number): string {
    const m = String(Math.floor(seconds / 60)).padStart(2, '0');
    const s = String(seconds % 60).padStart(2, '0');
    return `${m}:${s}`;
}

export default function SceneList({
    scenes,
    schedules,
    activeSeconds,
    isDispatching,
    overlaySessionId,
    onActivate,
    onDelete,
}: SceneListProps) {
    if (!scenes.length) {
        return (
            <p className="py-6 text-center text-[10px] font-black tracking-widest text-slate-700 uppercase">
                Sem scenes — cria uma acima
            </p>
        );
    }

    const groupedByCategory = scenes.reduce<Record<string, Scene[]>>(
        (acc, scene) => {
            const key = scene.category?.name ?? 'Sem categoria';
            if (!acc[key]) acc[key] = [];
            acc[key].push(scene);
            return acc;
        },
        {},
    );

    return (
        <div className="flex flex-col gap-5">
            {Object.entries(groupedByCategory).map(([catName, catScenes]) => {
                const color = catScenes[0]?.category?.color ?? '#475569';
                return (
                    <div key={catName}>
                        <div className="mb-2 flex items-center gap-2">
                            <span
                                className="h-1.5 w-1.5 rounded-full"
                                style={{ background: color }}
                            />
                            <span className="text-[9px] font-black tracking-[0.18em] text-slate-600 uppercase">
                                {catName}
                            </span>
                        </div>

                        <div className="flex flex-col gap-2">
                            {catScenes.map((scene) => {
                                const isLive = scene.is_live;
                                const isScheduled = schedules.some(
                                    (s) =>
                                        s.scene_id === scene.id &&
                                        s.status === 'pending',
                                );

                                return (
                                    <div
                                        key={scene.id}
                                        className={[
                                            'flex items-center gap-3 rounded-2xl border px-4 py-3 transition-all',
                                            isLive
                                                ? 'border-violet-500/30 bg-violet-500/6'
                                                : isScheduled
                                                  ? 'border-yellow-500/20 bg-yellow-500/3'
                                                  : 'border-white/5 bg-white/2 hover:bg-white/5',
                                        ].join(' ')}
                                    >
                                        <span className="text-xl leading-none">
                                            {scene.icon}
                                        </span>

                                        <div className="min-w-0 flex-1">
                                            <div className="flex items-center gap-2">
                                                <p
                                                    className={[
                                                        'text-[11px] font-black tracking-wider uppercase',
                                                        isLive
                                                            ? 'text-violet-300'
                                                            : 'text-slate-200',
                                                    ].join(' ')}
                                                >
                                                    {scene.name}
                                                </p>
                                                {scene.hotkey && (
                                                    <code className="rounded border border-white/6 bg-white/4 px-1.5 py-px font-mono text-[8px] text-slate-600">
                                                        {scene.hotkey}
                                                    </code>
                                                )}
                                            </div>
                                            {isLive && (
                                                <p className="mt-0.5 font-mono text-[10px] text-violet-500">
                                                    {formatTime(activeSeconds)}{' '}
                                                    activa
                                                </p>
                                            )}
                                            {isScheduled && !isLive && (
                                                <p className="mt-0.5 font-mono text-[10px] text-yellow-600">
                                                    ⏰ Agendada
                                                </p>
                                            )}
                                            {scene.description &&
                                                !isLive &&
                                                !isScheduled && (
                                                    <p className="mt-0.5 text-[10px] text-slate-600">
                                                        {scene.description}
                                                    </p>
                                                )}
                                        </div>

                                        <div className="flex flex-shrink-0 items-center gap-1.5">
                                            {isLive ? (
                                                <span className="rounded-lg border border-green-500/20 bg-green-500/8 px-2.5 py-1 text-[9px] font-black tracking-wider text-green-400 uppercase">
                                                    ● Live
                                                </span>
                                            ) : (
                                                <>
                                                    {!scene.is_system && (
                                                        <button
                                                            onClick={() =>
                                                                onDelete(
                                                                    scene.id,
                                                                )
                                                            }
                                                            className="flex h-7 w-7 items-center justify-center rounded-lg border border-white/6 text-slate-700 transition-all hover:border-red-500/20 hover:text-red-400"
                                                            aria-label="Eliminar scene"
                                                        >
                                                            <Trash2 size={11} />
                                                        </button>
                                                    )}
                                                    <button
                                                        disabled={isDispatching}
                                                        onClick={() =>
                                                            onActivate(
                                                                scene.id,
                                                                overlaySessionId,
                                                            )
                                                        }
                                                        className="flex h-7 items-center gap-1.5 rounded-lg border border-violet-500/20 bg-violet-500/8 px-3 text-[9px] font-black tracking-wider text-violet-400 uppercase transition-all hover:bg-violet-500/18 disabled:opacity-40"
                                                    >
                                                        <Play size={9} />
                                                        Go live
                                                    </button>
                                                </>
                                            )}
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                );
            })}
        </div>
    );
}
