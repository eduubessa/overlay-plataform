import { useState } from 'react';
import { X } from 'lucide-react';
import type { SceneCategory } from '@/types/scene';

interface SceneCategoryManagerProps {
    categories: SceneCategory[];
    onCreate: (name: string, color: string) => Promise<void>;
    onDelete: (id: string) => Promise<void>;
}

export default function SceneCategoryManager({
    categories,
    onCreate,
    onDelete,
}: SceneCategoryManagerProps) {
    const [name, setName] = useState('');
    const [color, setColor] = useState('#a78bfa');

    const handleCreate = async () => {
        if (!name.trim()) return;
        await onCreate(name.trim(), color);
        setName('');
    };

    return (
        <div className="flex flex-col gap-4">
            <div className="rounded-2xl border border-white/6 bg-white/3 p-4">
                <p className="mb-3 text-[9px] font-black tracking-[0.18em] text-slate-600 uppercase">
                    Nova categoria
                </p>
                <div className="flex gap-2">
                    <input
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && handleCreate()}
                        placeholder="Nome da categoria..."
                        className="flex-1 rounded-xl border border-white/8 bg-white/5 px-3 py-2 text-xs text-slate-200 outline-none placeholder:text-slate-600 focus:border-violet-500/50"
                    />
                    <input
                        type="color"
                        value={color}
                        onChange={(e) => setColor(e.target.value)}
                        className="h-9 w-10 flex-shrink-0 cursor-pointer rounded-xl border border-white/8 bg-white/5 p-1"
                    />
                    <button
                        onClick={handleCreate}
                        className="flex-shrink-0 rounded-xl border border-violet-500/30 bg-violet-500/10 px-4 text-[10px] font-black tracking-widest text-violet-400 uppercase hover:bg-violet-500/20"
                    >
                        Add
                    </button>
                </div>
            </div>

            <div className="flex flex-wrap gap-2">
                {categories.map((cat) => (
                    <div
                        key={cat.id}
                        className="flex items-center gap-2 rounded-xl border border-white/6 bg-white/3 px-3 py-1.5"
                    >
                        <span
                            className="h-2 w-2 flex-shrink-0 rounded-full"
                            style={{ background: cat.color }}
                        />
                        <span className="text-[11px] font-bold text-slate-300">
                            {cat.name}
                        </span>
                        <button
                            onClick={() => onDelete(cat.id)}
                            className="text-slate-700 transition-colors hover:text-red-400"
                            aria-label={`Eliminar ${cat.name}`}
                        >
                            <X size={11} />
                        </button>
                    </div>
                ))}
            </div>
        </div>
    );
}
