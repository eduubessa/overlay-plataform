import { useEffect, useState } from 'react';

type OverlaySettings = {
    theme: string;
    focus: boolean;
    accent: string;
    timer: number;
};

const defaultSettings: OverlaySettings = {
    theme: 'dark',
    focus: false,
    accent: '#6E5BFF',
    timer: 600,
};

export function useOverlaySync() {
    const [settings, setSettings] = useState<OverlaySettings>(defaultSettings);

    useEffect(() => {
        if (typeof window === 'undefined' || typeof localStorage === 'undefined') {
            return;
        }

        const syncFromStorage = () => {
            setSettings({
                theme: localStorage.getItem('overlay_theme') || 'dark',
                focus: localStorage.getItem('overlay_focus') === 'true',
                accent: localStorage.getItem('overlay_accent') || '#6E5BFF',
                timer: parseInt(localStorage.getItem('overlay_timer') || '600', 10),
            });
        };

        syncFromStorage();

        if (!window.Echo) {
            return;
        }

        const channel = window.Echo.channel('scenes');

        channel.listen('.focus.updated', (data: { isFocusMode: boolean }) => {
            setSettings((prev) => {
                const newSettings = { ...prev, focus: data.isFocusMode };
                localStorage.setItem('overlay_focus', String(newSettings.focus));
                window.dispatchEvent(new Event('storage'));

                return newSettings;
            });
        });

        channel.listen('.theme.updated', (data: { theme: string }) => {
            setSettings((prev) => {
                const newSettings = { ...prev, theme: data.theme };
                localStorage.setItem('overlay_theme', newSettings.theme);
                window.dispatchEvent(new Event('storage'));

                return newSettings;
            });
        });

        channel.listen('.accent.updated', (data: { accent: string }) => {
            setSettings((prev) => {
                const newSettings = { ...prev, accent: data.accent };
                localStorage.setItem('overlay_accent', newSettings.accent);
                window.dispatchEvent(new Event('storage'));

                return newSettings;
            });
        });

        channel.listen('.timer.updated', (data: { timer: number }) => {
            setSettings((prev) => {
                const newSettings = { ...prev, timer: data.timer };
                localStorage.setItem('overlay_timer', String(newSettings.timer));
                window.dispatchEvent(new Event('storage'));

                return newSettings;
            });
        });

        const handleStorage = () => syncFromStorage();

        window.addEventListener('storage', handleStorage);

        return () => {
            channel.stopListening('.focus.updated');
            channel.stopListening('.theme.updated');
            channel.stopListening('.accent.updated');
            channel.stopListening('.timer.updated');
            window.removeEventListener('storage', handleStorage);
        };
    }, []);

    return settings;
}
