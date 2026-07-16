export interface SceneCategory {
    id: string;
    name: string;
    color: string;
    sort_order: number;
}

export interface Scene {
    id: string;
    category_id: string;
    category: SceneCategory;
    name: string;
    slug: string;
    description: string | null;
    icon: string;
    hotkey: string | null;
    is_live: boolean;
    is_system: boolean;
    sort_order: number;
    activated_at: string | null;
}

export type ScheduleType = 'datetime' | 'countdown';

export interface SceneSchedule {
    id: string;
    scene_id: string;
    scene: Scene;
    type: ScheduleType;
    trigger_at: string;
    duration_seconds: number | null;
    status: 'pending' | 'triggered' | 'cancelled';
}
