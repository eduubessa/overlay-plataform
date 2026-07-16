import { useState } from 'react';
import { Plus } from 'lucide-react';
import type { Scene, SceneCategory } from '@/types/scene';

interface SceneCreateFormProps {
    categories: SceneCategory[];
    onCreate: (data: Partial<Scene>) => Promise<void>;
}

export default function SceneCreateForm({
    categories,
    onCreate,
}: SceneCreateFormProps) {
    const [name, setName] = useState('');
    const [icon, setIcon] = useState('');
    const [categoryId, setCategoryId] = useState(categories[0]?.id ?? '');
    const [description, setDescription] = useState('');
    const [hotkey, setHotkey] = useState('');
    const [open, setOpen] = useState(false);

    const handleSubmit = async () => {
        if (!name.trim() || !categoryId) return;
        await onCreate({
            name,
            icon: icon || '📺',
            category_id: categoryId,
            description: description || null,
            hotkey: hotkey || null,
        });
        setName('');
        setIcon('');
        setDescription('');
        setHotkey('');
        setOpen(false);
    };

    if (!open) {
        return (
            <button
                onClick={() => setOpen(true)}
                className="mb-4 flex items-center gap-2 rounded-2xl border border-white/8 bg-white/3 px-4 py-2.5 text-[10px] font-black tracking-widest text-slate-500 uppercase transition-all hover:border-white/15 hover:text-slate-300"
            >
                <Plus size={12} />
                Nova scene
            </button>
        );
    }

    return (
        <div className="mb-4 rounded-2xl border border-violet-500/20 bg-violet-500/5 p-4">
            <p className="mb-3 text-[10px] font-black tracking-widest text-violet-400 uppercase">
                Nova scene
            </p>
            <div className="grid grid-cols-2 gap-2">
                <input
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Nome..."
                    className="col-span-2 rounded-xl border border-white/8 bg-white/5 px-3 py-2 text-xs text-slate-200 outline-none placeholder:text-slate-600 focus:border-violet-500/50"
                />
                <input
                    value={icon}
                    onChange={(e) => setIcon(e.target.value)}
                    placeholder="Ícone 🎮"
                    className="rounded-xl border border-white/8 bg-white/5 px-3 py-2 text-xs text-slate-200 outline-none placeholder:text-slate-600 focus:border-violet-500/50"
                />
                <input
                    value={hotkey}
                    onChange={(e) => setHotkey(e.target.value)}
                    placeholder="Hotkey (F1...)"
                    className="rounded-xl border border-white/8 bg-white/5 px-3 py-2 text-xs text-slate-200 outline-none placeholder:text-slate-600 focus:border-violet-500/50"
                />
                <select
                    value={categoryId}
                    onChange={(e) => setCategoryId(e.target.value)}
                    className="col-span-2 rounded-xl border border-white/8 bg-[#111114] px-3 py-2 text-xs text-slate-200 outline-none focus:border-violet-500/50"
                >
                    {categories.map((c) => (
                        <option key={c.id} value={c.id}>
                            {c.name}
                        </option>
                    ))}
                </select>
                <input
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Descrição (opcional)"
                    className="col-span-2 rounded-xl border border-white/8 bg-white/5 px-3 py-2 text-xs text-slate-200 outline-none placeholder:text-slate-600 focus:border-violet-500/50"
                />
            </div>
            <div className="mt-3 flex gap-2">
                <button
                    onClick={() => setOpen(false)}
                    className="flex-1 rounded-xl border border-white/8 py-2 text-[10px] font-black tracking-widest text-slate-500 uppercase hover:text-slate-300"
                >
                    Cancelar
                </button>
                <button
                    onClick={handleSubmit}
                    className="flex-1 rounded-xl border border-violet-500/30 bg-violet-500/10 py-2 text-[10px] font-black tracking-widest text-violet-400 uppercase hover:bg-violet-500/20"
                >
                    Guardar
                </button>
            </div>
        </div>
    );
}
