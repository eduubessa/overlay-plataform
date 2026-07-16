import { Link } from '@inertiajs/react';
import { Head } from '@inertiajs/react';
import { useEffect, useRef } from 'react';
import { Chart, registerables } from 'chart.js';
import { ArrowLeft, Activity, Monitor, Volume2, Cpu } from 'lucide-react';
import { useOBSWebSocket } from '@/hooks/useOBSWebSocket';
import OBSAudioMixer from '@/components/AudioMixer';

Chart.register(...registerables);

interface Props {
    obsHost: string;
    obsPort: number;
    obsPassword: string;
}

const MAX_POINTS = 60;

function formatTimecode(tc: string): string {
    return tc.slice(0, 8);
}

function MeterBar({ level, muted }: { level: number; muted: boolean }) {
    const pct = muted ? 0 : Math.round(Math.min(level * 100, 100));
    const color = pct > 85 ? '#f87171' : pct > 65 ? '#fbbf24' : '#4ade80';

    return (
        <div className="h-5 flex-1 overflow-hidden rounded-md bg-white/5">
            <div
                className="h-full rounded-md transition-all duration-75"
                style={{ width: `${pct}%`, background: color }}
            />
        </div>
    );
}

function useRealtimeChart(
    canvasId: string,
    color: string,
    fill: string,
    yMin: number,
    yMax: number,
) {
    const chartRef = useRef<Chart | null>(null);

    useEffect(() => {
        const canvas = document.getElementById(canvasId) as HTMLCanvasElement;
        if (!canvas) return;

        chartRef.current = new Chart(canvas, {
            type: 'line',
            data: {
                labels: Array(MAX_POINTS).fill(''),
                datasets: [
                    {
                        data: Array(MAX_POINTS).fill(null),
                        borderColor: color,
                        borderWidth: 1.5,
                        pointRadius: 0,
                        tension: 0.4,
                        fill: true,
                        backgroundColor: fill,
                    },
                ],
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                animation: { duration: 300, easing: 'easeOutQuart' },
                plugins: {
                    legend: { display: false },
                    tooltip: {
                        backgroundColor: '#111114',
                        borderColor: 'rgba(255,255,255,0.1)',
                        borderWidth: 1,
                        titleColor: '#94a3b8',
                        bodyColor: '#e2e8f0',
                        padding: 8,
                    },
                },
                scales: {
                    x: { display: false },
                    y: {
                        min: yMin,
                        max: yMax,
                        grid: { color: 'rgba(255,255,255,0.04)' },
                        ticks: {
                            color: '#334155',
                            font: {
                                family: 'ui-monospace,monospace',
                                size: 10,
                            },
                            maxTicksLimit: 4,
                        },
                        border: { display: false },
                    },
                },
            },
        });

        return () => {
            chartRef.current?.destroy();
            chartRef.current = null;
        };
    }, []);

    const push = (value: number) => {
        if (!chartRef.current) return;
        const data = chartRef.current.data.datasets[0].data as number[];
        data.push(value);
        if (data.length > MAX_POINTS) data.shift();
        chartRef.current.update('none');
    };

    return { push };
}

export default function Live({ obsHost, obsPort, obsPassword }: Props) {
    const obs = useOBSWebSocket(
        obsHost ?? 'localhost',
        obsPort ?? 4455,
        obsPassword ?? '',
    );

    const bitrateChart = useRealtimeChart(
        'obs-chart-bitrate',
        '#38bdf8',
        'rgba(56,189,248,0.08)',
        0,
        9000,
    );
    const fpsChart = useRealtimeChart(
        'obs-chart-fps',
        '#4ade80',
        'rgba(74,222,128,0.08)',
        55,
        65,
    );
    const cpuChart = useRealtimeChart(
        'obs-chart-cpu',
        '#fbbf24',
        'rgba(251,191,36,0.08)',
        0,
        20,
    );
    const droppedChart = useRealtimeChart(
        'obs-chart-dropped',
        '#a78bfa',
        'rgba(167,139,250,0.08)',
        0,
        2,
    );

    const droppedPct =
        obs.stats != null && obs.stats.outputTotalFrames > 0
            ? parseFloat(
                (
                    (obs.stats.outputSkippedFrames /
                        obs.stats.outputTotalFrames) *
                    100
                ).toFixed(2),
            )
            : 0;

    useEffect(() => {
        if (!obs.stats) return;
        bitrateChart.push(obs.bitrate);
        fpsChart.push(obs.stats.activeFps);
        cpuChart.push(obs.stats.cpuUsage);
        droppedChart.push(droppedPct);
    }, [obs.stats, obs.bitrate]);

    const cpuColor =
        (obs.stats?.cpuUsage ?? 0) > 12
            ? '#f87171'
            : (obs.stats?.cpuUsage ?? 0) > 7
                ? '#fbbf24'
                : '#4ade80';

    const droppedColor =
        droppedPct > 0.1 ? '#f87171' : droppedPct > 0 ? '#fbbf24' : '#a78bfa';

    return (
        <div className="min-h-screen bg-[#0A0A0B] p-8 font-sans text-slate-200">
            <Head title="Stream Details" />

            <div className="mx-auto max-w-6xl">
                <header className="mb-10 flex items-start justify-between border-b border-white/5 pb-8">
                    <div>
                        <h1 className="text-3xl font-black tracking-tighter text-white uppercase">
                            Stream_Details
                        </h1>
                        <p className="mt-1 font-mono text-[10px] tracking-widest text-slate-500 uppercase">
                            OBS WebSocket // {obsHost}:{obsPort}
                        </p>
                    </div>

                    <div className="flex items-center gap-3">
                        <div
                            className={[
                                'flex items-center gap-2 rounded-xl border px-4 py-2 text-xs font-black tracking-widest uppercase',
                                obs.connected && obs.streaming
                                    ? 'animate-pulse border-white/10 bg-white/5 text-green-400'
                                    : obs.connected
                                      ? 'border-white/10 bg-white/5 text-yellow-400'
                                      : 'border-white/10 bg-white/5 text-slate-600',
                            ].join(' ')}
                        >
                            <span
                                className={[
                                    'h-1.5 w-1.5 rounded-full',
                                    obs.connected && obs.streaming
                                        ? 'bg-green-400'
                                        : obs.connected
                                          ? 'bg-yellow-400'
                                          : 'bg-slate-600',
                                ].join(' ')}
                            />
                            {obs.connected && obs.streaming
                                ? `Live ${formatTimecode(obs.streamTimecode)}`
                                : obs.connected
                                  ? 'OBS Connected'
                                  : 'OBS Offline'}
                        </div>

                        <Link
                            href="/control"
                            className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-4 py-2 text-[10px] font-black tracking-widest text-slate-400 uppercase transition-colors hover:bg-white/10 hover:text-slate-200"
                        >
                            <ArrowLeft size={14} />
                            Command Center
                        </Link>
                    </div>
                </header>

                <div className="mb-6 grid grid-cols-3 gap-4">
                    <div className="rounded-[28px] border border-white/10 bg-white/5 p-6">
                        <h2 className="mb-4 flex items-center gap-2 text-[10px] font-black tracking-[0.2em] text-green-400 uppercase">
                            <Activity size={13} />
                            Stream time
                        </h2>
                        <p className="font-mono text-3xl font-black text-green-400">
                            {formatTimecode(obs.streamTimecode)}
                        </p>
                        <p className="mt-1 text-[10px] tracking-widest text-slate-600 uppercase">
                            {obs.streaming ? 'Em directo' : 'Offline'}
                        </p>
                    </div>

                    <div className="rounded-[28px] border border-white/10 bg-white/5 p-6">
                        <h2 className="mb-4 flex items-center gap-2 text-[10px] font-black tracking-[0.2em] text-sky-400 uppercase">
                            <Activity size={13} />
                            Bitrate
                        </h2>
                        <p className="font-mono text-3xl font-black text-sky-400">
                            {obs.bitrate.toLocaleString()}
                        </p>
                        <p className="mt-1 text-[10px] tracking-widest text-slate-600 uppercase">
                            Kbps
                        </p>
                    </div>

                    <div className="rounded-[28px] border border-white/10 bg-white/5 p-6">
                        <h2 className="mb-4 flex items-center gap-2 text-[10px] font-black tracking-[0.2em] text-yellow-400 uppercase">
                            <Cpu size={13} />
                            Performance
                        </h2>
                        <div className="flex items-end gap-4">
                            <div>
                                <p className="font-mono text-xl font-black text-yellow-400">
                                    {obs.stats?.activeFps.toFixed(1) ?? '—'}
                                </p>
                                <p className="text-[9px] tracking-widest text-slate-600 uppercase">
                                    FPS
                                </p>
                            </div>
                            <div>
                                <p
                                    className="font-mono text-xl font-black"
                                    style={{ color: cpuColor }}
                                >
                                    {obs.stats?.cpuUsage.toFixed(1) ?? '—'}%
                                </p>
                                <p className="text-[9px] tracking-widest text-slate-600 uppercase">
                                    CPU
                                </p>
                            </div>
                            <div>
                                <p
                                    className="font-mono text-xl font-black"
                                    style={{ color: droppedColor }}
                                >
                                    {droppedPct.toFixed(2)}%
                                </p>
                                <p className="text-[9px] tracking-widest text-slate-600 uppercase">
                                    Dropped
                                </p>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="mb-6 rounded-[28px] border border-white/10 bg-white/5 p-6">
                    <div className="mb-4 grid grid-cols-4 gap-3">
                        {[
                            {
                                label: 'Bitrate',
                                value: obs.bitrate.toLocaleString(),
                                unit: 'kbps',
                                color: '#38bdf8',
                            },
                            {
                                label: 'FPS',
                                value: obs.stats?.activeFps.toFixed(1) ?? '—',
                                unit: 'frames/s',
                                color: '#4ade80',
                            },
                            {
                                label: 'CPU',
                                value: obs.stats?.cpuUsage.toFixed(1) ?? '—',
                                unit: '%',
                                color: cpuColor,
                            },
                            {
                                label: 'Dropped',
                                value: droppedPct.toFixed(2),
                                unit: '%',
                                color: droppedColor,
                            },
                        ].map((card) => (
                            <div
                                key={card.label}
                                className="rounded-2xl border border-white/7 bg-white/4 px-4 py-3"
                            >
                                <p className="mb-1 text-[10px] font-black tracking-[0.15em] text-slate-600 uppercase">
                                    {card.label}
                                </p>
                                <p
                                    className="font-mono text-2xl font-black"
                                    style={{ color: card.color }}
                                >
                                    {card.value}
                                </p>
                                <p className="mt-0.5 font-mono text-[9px] text-slate-600">
                                    {card.unit}
                                </p>
                            </div>
                        ))}
                    </div>

                    <div className="mb-3 flex gap-4">
                        {[
                            { color: '#38bdf8', label: 'Bitrate' },
                            { color: '#4ade80', label: 'FPS' },
                            { color: '#fbbf24', label: 'CPU %' },
                            { color: '#a78bfa', label: 'Dropped %' },
                        ].map((item) => (
                            <span
                                key={item.label}
                                className="flex items-center gap-1.5 text-[11px] text-slate-500"
                            >
                                <span
                                    className="inline-block h-px w-5 rounded-full"
                                    style={{ background: item.color }}
                                />
                                {item.label}
                            </span>
                        ))}
                    </div>

                    <div className="relative mb-4 h-44 w-full">
                        <canvas
                            id="obs-chart-bitrate"
                            role="img"
                            aria-label="Gráfico do bitrate OBS em tempo real"
                        >
                            Bitrate OBS em tempo real.
                        </canvas>
                    </div>

                    <div className="grid grid-cols-3 gap-3">
                        {[
                            { id: 'obs-chart-fps', label: 'FPS' },
                            { id: 'obs-chart-cpu', label: 'CPU %' },
                            { id: 'obs-chart-dropped', label: 'Dropped %' },
                        ].map((chart) => (
                            <div key={chart.id}>
                                <p className="mb-1 text-[9px] font-black tracking-[0.15em] text-slate-700 uppercase">
                                    {chart.label}
                                </p>
                                <div className="relative h-28 w-full">
                                    <canvas
                                        id={chart.id}
                                        role="img"
                                        aria-label={`Gráfico ${chart.label} OBS em tempo real`}
                                    >
                                        {chart.label} OBS em tempo real.
                                    </canvas>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                <div className="mb-6 grid grid-cols-2 gap-4">
                    <div className="rounded-[28px] border border-white/10 bg-white/5 p-6">
                        <h2 className="mb-5 flex items-center gap-2 text-[10px] font-black tracking-[0.2em] text-violet-400 uppercase">
                            <Monitor size={13} />
                            Scenes
                        </h2>

                        {obs.scenes.length === 0 ? (
                            <p className="py-4 text-center text-[10px] tracking-widest text-slate-700 uppercase">
                                {obs.connected
                                    ? 'A carregar scenes...'
                                    : 'OBS desligado'}
                            </p>
                        ) : (
                            <div className="flex flex-col gap-2">
                                {obs.scenes.map((scene) => {
                                    const isLive =
                                        scene.sceneName === obs.currentScene;
                                    return (
                                        <button
                                            key={scene.sceneName}
                                            onClick={() =>
                                                obs.switchScene(scene.sceneName)
                                            }
                                            className={[
                                                'flex items-center gap-3 rounded-2xl border px-4 py-2.5 text-left transition-all',
                                                isLive
                                                    ? 'border-violet-500/30 bg-violet-500/8 text-violet-300'
                                                    : 'border-white/5 bg-white/2 text-slate-400 hover:bg-white/6',
                                            ].join(' ')}
                                        >
                                            <span className="flex-1 text-[11px] font-black tracking-wider uppercase">
                                                {scene.sceneName}
                                            </span>
                                            {isLive && (
                                                <span className="rounded-md border border-green-500/20 bg-green-500/10 px-2 py-0.5 text-[8px] font-black tracking-wider text-green-400 uppercase">
                                                    ● Live
                                                </span>
                                            )}
                                        </button>
                                    );
                                })}
                            </div>
                        )}
                    </div>

                    <div className="rounded-[28px] border border-white/10 bg-white/5 p-6">
                        <h2 className="mb-5 flex items-center gap-2 text-[10px] font-black tracking-[0.2em] text-sky-400 uppercase">
                            <Volume2 size={13} />
                            Audio mixer
                        </h2>

                        {obs.audioSources.length === 0 ? (
                            <p className="py-4 text-center text-[10px] tracking-widest text-slate-700 uppercase">
                                {obs.connected
                                    ? 'A carregar fontes...'
                                    : 'OBS desligado'}
                            </p>
                        ) : (
                            <div className="flex flex-col">
                                <OBSAudioMixer
                                    audioSources={obs.audioSources}
                                    setInputVolume={obs.setInputVolume}
                                    toggleInputMute={obs.toggleInputMute}
                                />
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
