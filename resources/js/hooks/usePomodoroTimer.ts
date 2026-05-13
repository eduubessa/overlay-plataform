import { useEffect, useRef, useState } from 'react';

type PomodoroPhase = 'focus' | 'break';

interface PomodoroState {
    seconds: number;
    phase: PomodoroPhase;
    isRunning: boolean;
    cycle: number;
}

interface UsePomodoroTimerReturn extends PomodoroState {
    formattedTime: string;
    progress: number;
    toggle: () => void;
    reset: () => void;
}

const PHASE_DURATIONS: Record<PomodoroPhase, number> = {
    focus: 25 * 60,
    break: 5 * 60,
};

function formatSeconds(totalSeconds: number): string {
    const m = Math.floor(totalSeconds / 60);
    const s = totalSeconds % 60;

    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export function usePomodoroTimer(): UsePomodoroTimerReturn {
    const [phase, setPhase] = useState<PomodoroPhase>('focus');
    const [seconds, setSeconds] = useState(PHASE_DURATIONS.focus);
    const [isRunning, setIsRunning] = useState(false);
    const [cycle, setCycle] = useState(1);

    const phaseRef = useRef(phase);
    phaseRef.current = phase;

    useEffect(() => {
        if (!isRunning) return;

        const tick = setInterval(() => {
            setSeconds((prev) => {
                if (prev <= 1) {
                    const nextPhase: PomodoroPhase =
                        phaseRef.current === 'focus' ? 'break' : 'focus';

                    setPhase(nextPhase);

                    if (nextPhase === 'focus') {
                        setCycle((c) => c + 1);
                    }

                    return PHASE_DURATIONS[nextPhase];
                }

                return prev - 1;
            });
        }, 1000);

        return () => clearInterval(tick);
    }, [isRunning]);

    const toggle = () => setIsRunning((r) => !r);

    const reset = () => {
        setIsRunning(false);
        setPhase('focus');
        setSeconds(PHASE_DURATIONS.focus);
        setCycle(1);
    };

    const total = PHASE_DURATIONS[phase];
    const progress = seconds / total;

    return {
        seconds,
        phase,
        isRunning,
        cycle,
        formattedTime: formatSeconds(seconds),
        progress,
        toggle,
        reset,
    };
}
