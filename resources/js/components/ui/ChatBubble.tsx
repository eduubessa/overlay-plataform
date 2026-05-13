import React, { useEffect, useRef } from 'react';
import { AnimatePresence, motion } from 'framer-motion';

type ChatMessage = {
    id: string;
    user: string;
    text: string;
    avatar?: string;
    platform?: 'twitch' | 'youtube';
};

export default function ChatBubble({ message }: { message: ChatMessage }) {
    const isOwner = message.user.toLowerCase() === 'eduubessa';

    const avatarUrl =
        message.avatar ||
        `https://ui-avatars.com/api/?name=${message.user}&background=random&color=fff`;

    return (
        <motion.div
            initial={{ opacity: 0, y: 15, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ type: 'spring', stiffness: 260, damping: 20 }}
            className={`mb-6 flex items-start gap-3 ${isOwner ? 'flex-row-reverse' : 'flex-row'}`}
        >
            <div className="relative mt-0.5 flex-shrink-0">
                <img
                    src={avatarUrl}
                    alt={message.user}
                    className="h-9 w-9 rounded-full border border-white/10 object-cover shadow-md"
                />

                <div className="absolute -right-0.5 -bottom-0.5 h-3 w-3 rounded-full border-2 border-[#05070a] bg-emerald-500 shadow-[0_0_10px_#10b981]" />
            </div>

            <div
                className={`flex flex-col ${isOwner ? 'items-end' : 'items-start'} max-w-[70%]`}
            >
                <span className="mb-1.5 px-1 text-[11px] font-semibold tracking-tight text-slate-500">
                    {message.user}
                </span>

                <div className="group relative">
                    <div
                        className={`px-4 py-2.5 shadow-xl ${
                            isOwner
                                ?
                                'rounded-[20px] rounded-br-none border border-fuchsia-500/30 bg-fuchsia-600/20 text-fuchsia-50'
                                :
                                'rounded-[20px] rounded-bl-none border border-white/5 bg-white/10 text-slate-100'
                        }`}
                    >
                        <p className="text-sm leading-relaxed tracking-wide">
                            {message.text}
                        </p>

                        <div className="pointer-events-none absolute -inset-px rounded-[20px] bg-gradient-to-r from-transparent via-white/5 to-transparent opacity-0 transition-opacity duration-500 group-hover:opacity-100" />
                    </div>

                    <svg
                        width="12"
                        height="12"
                        viewBox="0 0 12 12"
                        className={`absolute bottom-0 ${isOwner ? '-right-2' : '-left-2'}`}
                    >
                        <path
                            d={
                                isOwner
                                    ? // Cauda Direita
                                    'M0,12 C4,12 8,8 12,0 L12,12 Z'
                                    : // Cauda Esquerda
                                    'M12,12 C8,12 4,8 0,0 L0,12 Z'
                            }
                            className={`${isOwner ? 'fill-fuchsia-600/20 stroke-fuchsia-500/30' : 'fill-white/10 stroke-white/5'}`}
                            strokeWidth="1"
                        />
                    </svg>
                </div>
            </div>
        </motion.div>
    );
}
