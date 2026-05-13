import React, { useMemo } from 'react';
import { useOverlaySync } from '@/hooks/useOverlaySync';

/**
 * Symbols dictionary for the background particles.
 * Using common programming terms for the "Software Architect" aesthetic.
 */
const CODE_SYMBOLS = [
    'async',
    'function',
    'class',
    'interface',
    'enums',
    'git push',
    '=>',
    '{ }',
    '< >',
    'ptr',
    'void',
    'implements',
    'extends',
    'namespace',
    'await',
    'static',
];

export const Background: React.FC = () => {
    const { accent } = useOverlaySync();

    const particles = useMemo(() => {
        return Array.from({ length: 20 }).map((_, i) => ({
            id: i,
            text: CODE_SYMBOLS[Math.floor(Math.random() * CODE_SYMBOLS.length)],
            left: `${Math.random() * 100}%`,
            top: `${Math.random() * 100}%`,
            size: `${14 + Math.random() * 12}px`,
            duration: `${12 + Math.random() * 18}s`,
            delay: `${Math.random() * 5}s`,
            opacity: 0.1 + Math.random() * 0.15, // Opacidade reduzida para fundo claro
        }));
    }, []);

    return (
        <div className="absolute top-0 left-0 w-full h-full pointer-events-none absolute inset-0 -z-10 overflow-hidden bg-slate-50 select-none">
            <div
                className="animate-mesh-flow absolute inset-0 opacity-30 blur-[120px] will-change-contents"
                style={{
                    backgroundImage: `
                        radial-gradient(at 15% 15%, ${accent} 0, transparent 55%),
                        radial-gradient(at 85% 85%, #4DA6FF 0, transparent 55%),
                        radial-gradient(at 50% 50%, ${accent}1a 0, transparent 40%)
                    `,
                }}
            />

            <div className="absolute inset-0 bg-[linear-gradient(rgba(0,0,0,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(0,0,0,0.03)_1px,transparent_1px)] bg-[size:80px_80px]" />

            {particles.map((p) => (
                <div
                    key={p.id}
                    className="animate-float absolute font-mono will-change-transform"
                    style={
                        {
                            left: p.left,
                            top: p.top,
                            fontSize: p.size,
                            color: accent,
                            opacity: p.opacity,
                            transform: 'translateZ(0)',
                            animationDuration: p.duration,
                            animationDelay: p.delay,
                        } as React.CSSProperties
                    }
                >
                    {p.text}
                </div>
            ))}

            {/* 4. Overlay de Vinheta Suave (Branco para as bordas não ficarem escuras) */}
            <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_0%,rgba(255,255,255,0.2)_100%)]" />
        </div>
    );
};

export default Background;
