import React, { useState, useEffect, useRef } from 'react';
import { MessageSquare, Send, Sparkles, Zap } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

// --- Tipos ---
type ChatMessage = {
    id: string;
    user: string;
    text: string;
    platform?: 'twitch' | 'youtube';
};

// --- Componente de Balão de Chat ---
function ChatBubble({ message }: { message: ChatMessage }) {
    const isOwner = message.user.toLowerCase() === 'eduubessa';

    return (
        <motion.div
            initial={{ opacity: 0, x: isOwner ? 20 : -20, scale: 0.95 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            className={`flex ${isOwner ? 'justify-end' : 'justify-start'} mb-4`}
        >
            <div
                className={`relative max-w-[85%] rounded-2xl border px-4 py-3 shadow-2xl backdrop-blur-md transition-all ${
                    isOwner
                        ? 'border-fuchsia-500/40 bg-gradient-to-br from-fuchsia-600/20 to-purple-900/30 ring-1 ring-fuchsia-400/20'
                        : 'border-white/10 bg-white/5'
                }`}
            >
                {/* Header do Balão */}
                <div className="mb-1.5 flex items-center gap-2">
                    <span
                        className={`text-[9px] font-black tracking-[0.2em] uppercase ${
                            isOwner ? 'text-fuchsia-300' : 'text-slate-400'
                        }`}
                    >
                        {isOwner ? 'Creator' : message.platform || 'Guest'}
                    </span>

                    {isOwner && (
                        <div className="flex items-center gap-1 rounded-full bg-fuchsia-500/20 px-2 py-0.5 text-[8px] font-bold text-fuchsia-200 ring-1 ring-fuchsia-500/50">
                            <Sparkles size={8} className="animate-pulse" />
                            OFFICIAL
                        </div>
                    )}
                </div>

                {/* Nome de Utilizador */}
                <div className="flex items-center gap-2">
                    <span
                        className={`text-sm font-extrabold tracking-tight ${
                            isOwner ? 'text-white' : 'text-sky-300'
                        }`}
                    >
                        {message.user}
                    </span>
                    {!isOwner && (
                        <Zap
                            size={10}
                            className="fill-yellow-400/30 text-yellow-400"
                        />
                    )}
                </div>

                {/* Mensagem */}
                <p
                    className={`mt-1.5 text-sm leading-relaxed ${
                        isOwner ? 'text-fuchsia-50' : 'text-slate-200'
                    }`}
                >
                    {message.text}
                </p>

                {/* Reflexo de luz (Glow) para o Dono */}
                {isOwner && (
                    <div className="pointer-events-none absolute -inset-px rounded-2xl bg-gradient-to-tr from-fuchsia-500/10 to-transparent" />
                )}
            </div>
        </motion.div>
    );
}

// --- Componente Principal ---
export default function LiveChat({ messages }: { messages: ChatMessage[] }) {
    const scrollRef = useRef<HTMLDivElement>(null);

    // Auto-scroll suave quando chegam novas mensagens
    useEffect(() => {
        if (scrollRef.current) {
            scrollRef.current.scrollTo({
                top: scrollRef.current.scrollHeight,
                behavior: 'smooth',
            });
        }
    }, [messages]);

    return (
        <section className="flex h-full flex-col overflow-hidden rounded-[32px] border border-white/10 bg-[#05070a]/90 shadow-[0_20px_50px_rgba(0,0,0,0.5)] backdrop-blur-xl">
            {/* Header com efeito Neon */}
            <div className="relative flex items-center justify-between border-b border-white/5 bg-white/[0.02] p-6">
                <div className="absolute top-0 left-1/2 h-[1px] w-1/2 -translate-x-1/2 bg-gradient-to-r from-transparent via-sky-500/50 to-transparent" />

                <h2 className="flex items-center gap-3 text-xs font-black tracking-[0.3em] text-sky-400 uppercase">
                    <div className="relative">
                        <MessageSquare size={16} />
                        <div className="absolute -top-1 -right-1 h-2 w-2 animate-ping rounded-full bg-sky-500" />
                    </div>
                    Stream Chat
                </h2>

                <div className="flex items-center gap-3 rounded-full bg-emerald-500/10 px-3 py-1 ring-1 ring-emerald-500/20">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 shadow-[0_0_8px_#34d399]" />
                    <span className="text-[9px] font-bold tracking-widest text-emerald-400 uppercase">
                        Live
                    </span>
                </div>
            </div>

            {/* Lista de Mensagens */}
            <div
                ref={scrollRef}
                className="scrollbar-hide flex-1 overflow-y-auto p-6"
            >
                <AnimatePresence initial={false}>
                    {messages.map((msg) => (
                        <ChatBubble key={msg.id} message={msg} />
                    ))}
                </AnimatePresence>
            </div>

            <div className="bg-gradient-to-t from-black/40 to-transparent p-4">
                <div className="group relative rounded-2xl ring-sky-500/20 transition-all duration-300 focus-within:ring-2">
                    <input
                        type="text"
                        placeholder="Type a message..."
                        className="w-full rounded-2xl border border-white/5 bg-white/[0.03] px-5 py-4 pr-14 text-sm text-white transition-all outline-none placeholder:text-slate-600 focus:border-white/10 focus:bg-white/[0.06]"
                    />
                    <button className="absolute top-1/2 right-3 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-xl bg-sky-500 text-white shadow-lg shadow-sky-500/20 transition-all hover:scale-105 hover:bg-sky-400 active:scale-95">
                        <Send size={16} />
                    </button>
                </div>
            </div>
        </section>
    );
}
