import React, { useState, useEffect } from 'react';
import {
    Sun,
    Cloud,
    CloudRain,
    CloudDrizzle,
    CloudLightning,
    CloudSnow,
    CloudFog,
    Thermometer,
    Wifi,
    Battery,
    BatteryLow,
    BatteryMedium,
    BatteryFull,
    Eye,
    Clock,
    Tv2,
} from 'lucide-react';

interface WeatherData {
    temp: number;
    condition: string;
}

interface MenuBarProps {
    channel: string;
    accent: string;
    viewerCount?: number;
}

type WeatherCondition =
    | 'clear'
    | 'clouds'
    | 'rain'
    | 'drizzle'
    | 'thunderstorm'
    | 'snow'
    | 'fog'
    | 'default';

const WEATHER_CONDITION_MAP: Record<number, WeatherCondition> = {
    0: 'clear',
    1: 'clear',
    2: 'clouds',
    3: 'clouds',
    45: 'fog',
    48: 'fog',
    51: 'drizzle',
    53: 'drizzle',
    55: 'drizzle',
    61: 'rain',
    63: 'rain',
    65: 'rain',
    71: 'snow',
    73: 'snow',
    75: 'snow',
    80: 'rain',
    81: 'rain',
    82: 'rain',
    95: 'thunderstorm',
    96: 'thunderstorm',
    99: 'thunderstorm',
};

const ICON_PROPS = { size: 13, strokeWidth: 1.5, className: 'text-white/50' };

function WeatherIcon({ condition }: { condition: WeatherCondition }) {
    const icons: Record<WeatherCondition, React.ReactNode> = {
        clear: <Sun {...ICON_PROPS} />,
        clouds: <Cloud {...ICON_PROPS} />,
        rain: <CloudRain {...ICON_PROPS} />,
        drizzle: <CloudDrizzle {...ICON_PROPS} />,
        thunderstorm: <CloudLightning {...ICON_PROPS} />,
        snow: <CloudSnow {...ICON_PROPS} />,
        fog: <CloudFog {...ICON_PROPS} />,
        default: <Thermometer {...ICON_PROPS} />,
    };
    return <>{icons[condition]}</>;
}

function BatteryIcon({ level }: { level: number }) {
    if (level <= 20) return <BatteryLow {...ICON_PROPS} />;
    if (level <= 50) return <BatteryMedium {...ICON_PROPS} />;
    if (level <= 80) return <Battery {...ICON_PROPS} />;
    return <BatteryFull {...ICON_PROPS} />;
}

function LiveDot({ accent }: { accent: string }) {
    return (
        <div className="flex items-center gap-1.5">
            <span className="relative flex h-2 w-2">
                <span
                    className="absolute inline-flex h-full w-full animate-ping rounded-full opacity-75"
                    style={{ backgroundColor: accent }}
                />
                <span
                    className="relative inline-flex h-2 w-2 rounded-full"
                    style={{ backgroundColor: accent }}
                />
            </span>
            <span
                className="font-mono text-[10px] font-semibold tracking-[0.25em] uppercase"
                style={{ color: accent }}
            >
                Live
            </span>
        </div>
    );
}

export default function MenuBar({
    channel,
    accent,
    viewerCount = 0,
}: MenuBarProps) {
    const [time, setTime] = useState(new Date());
    const [weather, setWeather] = useState<WeatherData | null>(null);
    const [battery, setBattery] = useState(85);

    useEffect(() => {
        const tick = setInterval(() => setTime(new Date()), 1000);
        return () => clearInterval(tick);
    }, []);

    useEffect(() => {
        const fetchWeather = async () => {
            try {
                const geoRes = await fetch('https://ipapi.co/json/');
                const geo = await geoRes.json();
                const weatherRes = await fetch(
                    `https://api.open-meteo.com/v1/forecast?latitude=${geo.latitude}&longitude=${geo.longitude}&current_weather=true`,
                );
                const data = await weatherRes.json();
                const temp = Math.round(data.current_weather.temperature);
                const condition =
                    WEATHER_CONDITION_MAP[data.current_weather.weathercode] ??
                    'default';
                setWeather({ temp, condition });
            } catch {
                setWeather({ temp: 0, condition: 'default' });
            }
        };

        fetchWeather();
        const interval = setInterval(fetchWeather, 10 * 60 * 1000);
        return () => clearInterval(interval);
    }, []);

    useEffect(() => {
        const nav = navigator as Navigator & {
            getBattery?: () => Promise<{ level: number }>;
        };
        if (nav.getBattery) {
            nav.getBattery().then((b) => setBattery(Math.round(b.level * 100)));
        }
    }, []);

    const formattedTime = time.toLocaleTimeString('pt-PT', {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: false,
    });

    const formattedDate = time.toLocaleDateString('pt-PT', {
        weekday: 'short',
        day: 'numeric',
        month: 'short',
    });

    const formattedViewers =
        viewerCount >= 1000
            ? `${(viewerCount / 1000).toFixed(1)}k`
            : String(viewerCount);

    return (
        <div className="absolute right-0 bottom-0 left-0 z-40 flex h-9 items-center justify-between border-t border-white/[0.06] bg-black/30 px-5 backdrop-blur-xl">
            <div className="flex items-center gap-5">
                <LiveDot accent={accent} />

                <div className="h-3.5 w-px bg-white/10" />

                <div className="flex items-center gap-1.5">
                    <Tv2 {...ICON_PROPS} />
                    <span className="font-mono text-[11px] font-medium text-white/60">
                        {channel}
                    </span>
                </div>

                <div className="flex items-center gap-1.5">
                    <Eye {...ICON_PROPS} />
                    <span className="font-mono text-[11px] text-white/50">
                        {formattedViewers}
                    </span>
                </div>
            </div>

            <div className="flex items-center gap-5">
                {weather && (
                    <div className="flex items-center gap-1.5">
                        <WeatherIcon
                            condition={weather.condition as WeatherCondition}
                        />
                        <span className="font-mono text-[11px] text-white/50">
                            {weather.temp}°C
                        </span>
                    </div>
                )}

                <div className="h-3.5 w-px bg-white/10" />

                <Wifi {...ICON_PROPS} />

                <div className="flex items-center gap-1.5">
                    <BatteryIcon level={battery} />
                    <span className="font-mono text-[10px] text-white/40">
                        {battery}%
                    </span>
                </div>

                <div className="h-3.5 w-px bg-white/10" />

                <div className="flex items-center gap-2">
                    <Clock {...ICON_PROPS} />
                    <span className="font-mono text-[11px] text-white/40 capitalize">
                        {formattedDate}
                    </span>
                    <span className="font-mono text-[11px] font-medium text-white/70 tabular-nums">
                        {formattedTime}
                    </span>
                </div>
            </div>
        </div>
    );
}
