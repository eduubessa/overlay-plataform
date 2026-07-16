import { useEffect, useState } from 'react';

interface AudioSource {
    inputName: string;
    inputVolumeMul: number;
    inputVolumeDb: number;
    inputMuted: boolean;
    inputLevelsMul: number[][];
}

interface Props {
    audioSources: AudioSource[];
    setInputVolume: (inputName: string, volumeMul: number) => void;
    toggleInputMute: (inputName: string) => void;
}

export default function OBSAudioMixer({
    audioSources,
    setInputVolume,
    toggleInputMute,
}: Props) {
    const [localSources, setLocalSources] = useState(audioSources);

    useEffect(() => {
        setLocalSources(audioSources);
    }, [audioSources]);

    const formatDb = (db: number) => {
        if (db <= -60) return '-∞ dB';
        return `${db.toFixed(1)} dB`;
    };

    const getPeakLevel = (levels: number[][]) => {
        if (!levels || levels.length === 0) return 0;

        let peak = 0;

        for (const channel of levels) {
            for (const value of channel) {
                if (value > peak) peak = value;
            }
        }

        return Math.min(1, peak);
    };

    return (
        <div className="w-full rounded-xl bg-zinc-900 p-4 text-white">
            <h2 className="mb-4 text-lg font-semibold">Audio Mixer</h2>

            <div className="space-y-4">
                {localSources.map((source) => {
                    const peak = getPeakLevel(source.inputLevelsMul);

                    return (
                        <div
                            key={source.inputName}
                            className="flex items-center justify-between gap-4 rounded-lg bg-zinc-800 p-3"
                        >
                            {/* NAME */}
                            <div className="w-40 truncate">
                                {source.inputName}
                            </div>

                            {/* VOLUME BAR */}
                            <div className="flex flex-1 items-center gap-2">
                                <div className="h-2 w-full rounded bg-zinc-700">
                                    <div
                                        className="h-2 rounded bg-green-500 transition-all"
                                        style={{ width: `${peak * 100}%` }}
                                    />
                                </div>

                                <span className="w-20 text-right text-xs">
                                    {formatDb(source.inputVolumeDb)}
                                </span>
                            </div>

                            {/* SLIDER */}
                            <input
                                type="range"
                                min={0}
                                max={1}
                                step={0.01}
                                value={source.inputVolumeMul}
                                onChange={(e) =>
                                    setInputVolume(
                                        source.inputName,
                                        parseFloat(e.target.value),
                                    )
                                }
                                className="w-32"
                            />

                            {/* MUTE */}
                            <button
                                onClick={() =>
                                    toggleInputMute(source.inputName)
                                }
                                className={`rounded px-3 py-1 text-sm ${
                                    source.inputMuted
                                        ? 'bg-red-600'
                                        : 'bg-green-600'
                                }`}
                            >
                                {source.inputMuted ? 'Muted' : 'Live'}
                            </button>
                        </div>
                    );
                })}
            </div>
        </div>
    );
}
