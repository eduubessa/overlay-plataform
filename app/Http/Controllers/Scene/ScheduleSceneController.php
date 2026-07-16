<?php

declare(strict_types=1);

namespace App\Http\Controllers\Scene;

use App\Http\Controllers\Controller;
use App\Models\SceneSchedule;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

final class ScheduleSceneController extends Controller
{
    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'scene_id' => ['required', 'uuid', 'exists:scenes,id'],
            'type' => ['required', 'in:datetime,countdown'],
            'trigger_at' => ['required_if:type,datetime', 'nullable', 'date', 'after:now'],
            'duration_seconds' => ['required_if:type,countdown', 'nullable', 'integer', 'min:60', 'max:86400'],
        ]);

        $triggerAt = $validated['type'] === 'countdown'
            ? now()->addSeconds($validated['duration_seconds'])
            : $validated['trigger_at'];

        $schedule = SceneSchedule::create([
            'scene_id' => $validated['scene_id'],
            'type' => $validated['type'],
            'trigger_at' => $triggerAt,
            'duration_seconds' => $validated['duration_seconds'] ?? null,
            'status' => 'pending',
        ]);

        return response()->json($schedule->load('scene'), 201);
    }

    public function destroy(SceneSchedule $sceneSchedule): JsonResponse
    {
        $sceneSchedule->update(['status' => 'cancelled']);
        $sceneSchedule->delete();

        return response()->json(['deleted' => true]);
    }
}
