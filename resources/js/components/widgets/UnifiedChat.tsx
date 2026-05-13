import { AnimatePresence } from 'framer-motion';
import React, { useEffect, useRef, useState } from 'react';
import ChatBubble from '@/components/ui/ChatBubble';

type ChatMessage = {
    id: string;
    user: string;
    text: string;
    avatar?: string;
    platform?: 'twitch' | 'youtube';
};

interface UnifiedChatProps {
    channel: string;
    accent: string;
}

export default function UnifiedChat({ channel, accent }: UnifiedChatProps) {
    const [messages, setMessages] = useState<ChatMessage[]>([]);
    const scrollRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const channel = window.Echo.channel('chat')
            .listen('.message.new', (payload: any) => {
                setMessages(prev => [...prev, payload.message].slice(-10));
            });

        return () => window.Echo.leaveChannel('chat');
    }, [messages]);

    useEffect(() => {
        if (scrollRef.current) {
            scrollRef.current.scrollTo({
                top: scrollRef.current.scrollHeight,
                behavior: 'smooth',
            });
        }
    }, [messages]);

    return (
        <section className="flex h-120 flex-col overflow-hidden rounded-[32px] border border-slate-200/60 bg-white/95 shadow-xl backdrop-blur-md">
            {/* Header com a cor accent dinâmica */}
            <header className="flex items-center justify-between border-b border-slate-100 bg-white/50 px-6 py-4">
                <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white shadow-sm ring-1 ring-slate-200">
                        <svg
                            width="20"
                            height="20"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke={accent} // Usa a prop accent aqui
                            strokeWidth="2.5"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                        >
                            <path d="m3 21 1.9-5.7a8.5 8.5 0 1 1 3.8 3.8z" />
                        </svg>
                    </div>
                    <div>
                        <h2 className="text-[11px] font-black tracking-[0.15em] text-slate-800 uppercase">
                            Live Chat
                        </h2>
                        <div className="mt-0.5 flex items-center gap-1.5">
                            <span className="relative flex h-1.5 w-1.5">
                                <span
                                    className="absolute inline-flex h-full w-full animate-ping rounded-full opacity-75"
                                    style={{ backgroundColor: accent }}
                                ></span>
                                <span
                                    className="relative inline-flex h-1.5 w-1.5 rounded-full"
                                    style={{ backgroundColor: accent }}
                                ></span>
                            </span>
                            <p className="text-[9px] font-bold tracking-tight text-slate-400 uppercase">
                                Canal: {channel}
                            </p>
                        </div>
                    </div>
                </div>
            </header>

            {/* Area de Mensagens */}
            <div
                ref={scrollRef}
                className="scrollbar-hide flex-1 space-y-1 overflow-y-auto p-5"
                style={{ scrollbarWidth: 'none' }}
            >
                <style>{`.scrollbar-hide::-webkit-scrollbar { display: none; }`}</style>

                <AnimatePresence initial={false}>
                    {messages.map((msg) => (
                        <ChatBubble key={msg.id} message={msg} />
                    ))}
                </AnimatePresence>

                {messages.length === 0 && (
                    <div className="flex h-full items-center justify-center opacity-20">
                        <p className="text-[10px] font-black tracking-[.2em] uppercase">
                            Sem mensagens
                        </p>
                    </div>
                )}
                <div className="h-2" />
            </div>
        </section>
    );
}
