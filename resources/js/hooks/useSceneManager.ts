import { useState, useCallback } from 'react';
import axios from 'axios';
import type {
    Scene,
    SceneCategory,
    SceneSchedule,
    ScheduleType,
} from '@/types/scene';

interface SchedulePayload {
    scene_id: string;
    type: ScheduleType;
    trigger_at?: string;
    duration_seconds?: number;
}

interface UseSceneManagerReturn {
    scenes: Scene[];
    categories: SceneCategory[];
    schedules: SceneSchedule[];
    createScene: (data: Partial<Scene>) => Promise<void>;
    deleteScene: (id: string) => Promise<void>;
    activateScene: (id: string, sessionId: string) => Promise<void>;
    createCategory: (name: string, color: string) => Promise<void>;
    deleteCategory: (id: string) => Promise<void>;
    createSchedule: (payload: SchedulePayload) => Promise<void>;
    deleteSchedule: (id: string) => Promise<void>;
}

export function useSceneManager(
    initialScenes: Scene[],
    initialCategories: SceneCategory[],
    initialSchedules: SceneSchedule[],
): UseSceneManagerReturn {
    const [scenes, setScenes] = useState(initialScenes);
    const [categories, setCategories] = useState(initialCategories);
    const [schedules, setSchedules] = useState(initialSchedules);

    const createScene = useCallback(async (data: Partial<Scene>) => {
        const { data: scene } = await axios.post<Scene>('/scenes', data);
        setScenes((prev) => [...prev, scene]);
    }, []);

    const deleteScene = useCallback(async (id: string) => {
        await axios.delete(`/scenes/${id}`);
        setScenes((prev) => prev.filter((s) => s.id !== id));
    }, []);

    const activateScene = useCallback(async (id: string, sessionId: string) => {
        setScenes((prev) => prev.map((s) => ({ ...s, is_live: s.id === id })));
        await axios.post(`/scenes/${id}/activate`, {
            overlay_session_id: sessionId,
        });
    }, []);

    const createCategory = useCallback(async (name: string, color: string) => {
        const { data: cat } = await axios.post<SceneCategory>(
            '/scene-categories',
            { name, color },
        );
        setCategories((prev) => [...prev, cat]);
    }, []);

    const deleteCategory = useCallback(async (id: string) => {
        await axios.delete(`/scene-categories/${id}`);
        setCategories((prev) => prev.filter((c) => c.id !== id));
    }, []);

    const createSchedule = useCallback(async (payload: SchedulePayload) => {
        const { data: schedule } = await axios.post<SceneSchedule>(
            `/scenes/${payload.scene_id}/schedules`,
            payload,
        );
        setSchedules((prev) => [...prev, schedule]);
        setScenes((prev) =>
            prev.map((s) => (s.id === payload.scene_id ? { ...s } : s)),
        );
    }, []);

    const deleteSchedule = useCallback(async (id: string) => {
        await axios.delete(`/scenes/schedules/${id}`);
        setSchedules((prev) => prev.filter((s) => s.id !== id));
    }, []);

    return {
        scenes,
        categories,
        schedules,
        createScene,
        deleteScene,
        activateScene,
        createCategory,
        deleteCategory,
        createSchedule,
        deleteSchedule,
    };
}
