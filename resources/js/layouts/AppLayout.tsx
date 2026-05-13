import React from 'react';
import { Background } from '@/components/Background';
import { useOverlaySync } from '@/hooks/useOverlaySync';

interface Props {
    children: React.ReactNode;
}

export default function AppLayout({ children }: Props) {
    const { theme, accent } = useOverlaySync();

    return (
        <div
            className={`relative h-[1080px] w-[1920px] overflow-hidden transition-colors duration-1000`}
            style={
                {
                    '--primary-accent': accent,
                    minWidth: '1920px',
                    minHeight: '1080px',
                } as React.CSSProperties
            }
        >
            <Background />
            <div className="relative z-10 h-full w-full">{children}</div>
        </div>
    );
}
