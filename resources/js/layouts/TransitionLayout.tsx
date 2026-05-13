import { motion } from 'motion/react';
import type { ReactNode } from 'react';

type SceneTransitionLayoutProps = {
    children: ReactNode;
};

export default function SceneTransitionLayout({
    children,
}: SceneTransitionLayoutProps) {
    return (
        <div className="relative h-screen w-screen overflow-hidden bg-black">
            <motion.div
                initial={{
                    opacity: 0,
                    scale: 1.03,
                    filter: 'blur(14px)',
                }}
                animate={{
                    opacity: 1,
                    scale: 1,
                    filter: 'blur(0px)',
                }}
                exit={{
                    opacity: 0,
                    scale: 0.97,
                    filter: 'blur(14px)',
                }}
                transition={{
                    duration: 0.6,
                    ease: [0.22, 1, 0.36, 1],
                }}
                className="h-full w-full"
            >
                {children}
            </motion.div>

            <motion.div
                initial={{
                    x: '-120%',
                    opacity: 0,
                }}
                animate={{
                    x: '120%',
                    opacity: [0, 1, 0],
                }}
                exit={{
                    x: '120%',
                    opacity: 0,
                }}
                transition={{
                    duration: 0.85,
                    ease: [0.83, 0, 0.17, 1],
                }}
                className="pointer-events-none absolute inset-y-0 z-50 w-1/2 bg-gradient-to-r from-transparent via-indigo-500/40 to-transparent blur-2xl"
            />
        </div>
    );
}
