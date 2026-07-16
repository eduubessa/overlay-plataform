<?php

declare(strict_types=1);

namespace App\Http\Controllers\Scene;

use App\Http\Controllers\Controller;
use App\Models\Scene;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

final class SceneController extends Controller
{
    public function index(): JsonResponse
    {
        return response()->json(
            Scene::with('category')->ordered()->get()
        );
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'category_id' => ['required', 'uuid', 'exists:scene_categories,id'],
            'name' => ['required', 'string', 'max:80'],
            'description' => ['nullable', 'string', 'max:200'],
            'icon' => ['required', 'string', 'max:10'],
            'hotkey' => ['nullable', 'string', 'max:8'],
        ]);

        $scene = Scene::create([
            ...$validated,
            'slug' => str($validated['name'])->slug(),
            'sort_order' => Scene::max('sort_order') + 1,
        ]);

        return response()->json($scene->load('category'), 201);
    }

    public function update(Request $request, Scene $scene): JsonResponse
    {
        abort_if($scene->is_system, 403, 'System scenes cannot be edited.');

        $validated = $request->validate([
            'category_id' => ['sometimes', 'uuid', 'exists:scene_categories,id'],
            'name' => ['sometimes', 'string', 'max:80'],
            'description' => ['nullable', 'string', 'max:200'],
            'icon' => ['sometimes', 'string', 'max:10'],
            'hotkey' => ['nullable', 'string', 'max:8'],
        ]);

        $scene->update($validated);

        return response()->json($scene->load('category'));
    }

    public function destroy(Scene $scene): JsonResponse
    {
        abort_if($scene->is_system, 403, 'System scenes cannot be deleted.');

        $scene->delete();

        return response()->json(['deleted' => true]);
    }

    public function activate(Scene $scene, Request $request): JsonResponse
    {
        $overlaySessionId = $request->validate([
            'overlay_session_id' => ['required', 'string'],
        ])['overlay_session_id'];

        $scene->activate();

        broadcast(new SceneActivated($scene, $overlaySessionId));

        return response()->json(['activated' => true]);
    }
}
