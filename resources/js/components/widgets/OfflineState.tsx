import React from 'react';
import { MonitorOff } from 'lucide-react';

type ConnectionStatus = 'idle' | 'connected' | 'stopped';

interface OfflineStateProps {
    status: ConnectionStatus;
}

const STATUS_LABELS: Record<ConnectionStatus, string> = {
    idle: 'À espera da partilha de ecrã',
    stopped: 'Partilha de ecrã parada',
    connected: '',
};

export default function OfflineState({ status }: OfflineStateProps) {
    return (
        <div className="absolute inset-0 flex items-center justify-center">
            <div className="flex flex-col items-center gap-4 text-center">
                <MonitorOff
                    size={32}
                    strokeWidth={1}
                    className="text-white/20"
                />

                <div className="space-y-1">
                    <p className="font-mono text-[10px] font-black tracking-[0.5em] text-white/30 uppercase">
                        Screen Share
                    </p>
                    <p className="font-mono text-sm text-white/50">
                        {STATUS_LABELS[status]}
                    </p>
                    {status === 'idle' && (
                        <p className="text-xs text-white/25">
                            Vai à página Control e clica em Partilhar ecrã.
                        </p>
                    )}
                </div>
            </div>
        </div>
    );
}
