import { useState } from 'react';
import { X } from 'lucide-react';
import type { Scene, SceneSchedule, ScheduleType } from '@/types/scene';

interface SceneSchedulerProps {
    scenes: Scene[];
    schedules: SceneSchedule[];
    onCreateSchedule: (payload: {
        scene_id: string;
        type: ScheduleType;
        trigger_at?: string;
        duration_seconds?: number;
    }) => Promise<void>;
    onDeleteSchedule: (id: string) => Promise<void>;
}

function formatCountdown(triggerAt: string): string {
    const diff = Math.max(
        0,
        Math.floor((new Date(triggerAt).getTime() - Date.now()) / 1000),
    );
    const h = Math.floor(diff / 3600);
    const m = Math.floor((diff % 3600) / 60);
    const s = diff % 60;
    if (h > 0)
        return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export default function SceneScheduler({
    scenes,
    schedules,
    onCreateSchedule,
    onDeleteSchedule,
}: SceneSchedulerProps) {
    const [sceneId, setSceneId] = useState(scenes[0]?.id ?? '');
    const [type, setType] = useState<ScheduleType>('countdown');
    const [datetime, setDatetime] = useState('');
    const [minutes, setMinutes] = useState('25');

    const pending = schedules.filter((s) => s.status === 'pending');

    const handleSubmit = async () => {
        if (!sceneId) return;
        if (type === 'datetime' && !datetime) return;
        if (type === 'countdown' && !minutes) return;

        await onCreateSchedule({
            scene_id: sceneId,
            type,
            trigger_at: type === 'datetime' ? datetime : undefined,
            duration_seconds:
                type === 'countdown' ? parseInt(minutes) * 60 : undefined,
        });

        setDatetime('');
        setMinutes('25');
    };

    return (
        <div className="flex flex-col gap-4">
            <div className="rounded-2xl border border-white/6 bg-white/3 p-4">
                <p className="mb-3 text-[9px] font-black tracking-[0.18em] text-slate-600 uppercase">
                    Novo agendamento
                </p>

                <div className="flex flex-col gap-2">
                    <select
                        value={sceneId}
                        onChange={(e) => setSceneId(e.target.value)}
                        className="w-full rounded-xl border border-white/8 bg-[#111114] px-3 py-2 text-xs text-slate-200 outline-none focus:border-violet-500/50"
                    >
                        {scenes.map((s) => (
                            <option key={s.id} value={s.id}>
                                {s.icon} {s.name}
                            </option>
                        ))}
                    </select>

                    <div className="grid grid-cols-2 gap-2">
                        <button
                            onClick={() => setType('countdown')}
                            className={[
                                'rounded-xl border py-2 text-[9px] font-black tracking-widest uppercase transition-all',
                                type === 'countdown'
                                    ? 'border-violet-500/30 bg-violet-500/10 text-violet-400'
                                    : 'border-white/8 bg-white/3 text-slate-600 hover:text-slate-400',
                            ].join(' ')}
                        >
                            Countdown
                        </button>
                        <button
                            onClick={() => setType('datetime')}
                            className={[
                                'rounded-xl border py-2 text-[9px] font-black tracking-widest uppercase transition-all',
                                type === 'datetime'
                                    ? 'border-violet-500/30 bg-violet-500/10 text-violet-400'
                                    : 'border-white/8 bg-white/3 text-slate-600 hover:text-slate-400',
                            ].join(' ')}
                        >
                            Data / hora
                        </button>
                    </div>

                    {type === 'countdown' ? (
                        <div className="flex items-center gap-2">
                            <input
                                type="number"
                                min="1"
                                max="480"
                                value={minutes}
                                onChange={(e) => setMinutes(e.target.value)}
                                className="w-full rounded-xl border border-white/8 bg-white/5 px-3 py-2 text-xs text-slate-200 outline-none focus:border-violet-500/50"
                                placeholder="Minutos..."
                            />
                            <span className="flex-shrink-0 text-[10px] text-slate-600">
                                min
                            </span>
                        </div>
                    ) : (
                        <input
                            type="datetime-local"
                            value={datetime}
                            onChange={(e) => setDatetime(e.target.value)}
                            className="w-full rounded-xl border border-white/8 bg-white/5 px-3 py-2 text-xs text-slate-200 outline-none focus:border-violet-500/50"
                        />
                    )}

                    <button
                        onClick={handleSubmit}
                        className="w-full rounded-xl border border-violet-500/30 bg-violet-500/10 py-2.5 text-[10px] font-black tracking-widest text-violet-400 uppercase transition-all hover:bg-violet-500/20"
                    >
                        Agendar scene
                    </button>
                </div>
            </div>

            {pending.length > 0 && (
                <div className="flex flex-col gap-2">
                    <p className="text-[9px] font-black tracking-[0.18em] text-slate-600 uppercase">
                        Agendamentos activos
                    </p>
                    {pending.map((sched) => (
                        <div
                            key={sched.id}
                            className="flex items-center gap-3 rounded-2xl border border-yellow-500/15 bg-yellow-500/3 px-4 py-3"
                        >
                            <span className="text-lg">{sched.scene?.icon}</span>
                            <div className="min-w-0 flex-1">
                                <p className="text-[11px] font-black tracking-wider text-slate-300 uppercase">
                                    {sched.scene?.name}
                                </p>
                                <p className="font-mono text-[10px] text-yellow-600">
                                    {formatCountdown(sched.trigger_at)}
                                </p>
                            </div>
                            <button
                                onClick={() => onDeleteSchedule(sched.id)}
                                className="flex h-7 w-7 items-center justify-center rounded-lg border border-white/6 text-slate-700 hover:border-red-500/20 hover:text-red-400"
                                aria-label="Cancelar agendamento"
                            >
                                <X size={12} />
                            </button>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}
