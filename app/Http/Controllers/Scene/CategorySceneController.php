<?php

declare(strict_types=1);

namespace App\Http\Controllers\Scene;

use App\Http\Controllers\Controller;
use App\Models\SceneCategory;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

final class CategorySceneController extends Controller
{
    public function index(): JsonResponse
    {
        return response()->json(SceneCategory::orderBy('sort_order')->get());
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:60', 'unique:scene_categories'],
            'color' => ['required', 'string', 'regex:/^#[0-9A-Fa-f]{6}$/'],
        ]);

        $category = SceneCategory::create([
            ...$validated,
            'sort_order' => SceneCategory::max('sort_order') + 1,
        ]);

        return response()->json($category, 201);
    }

    public function destroy(SceneCategory $sceneCategory): JsonResponse
    {
        abort_if($sceneCategory->scenes()->exists(), 422, 'Category has scenes attached.');

        $sceneCategory->delete();

        return response()->json(['deleted' => true]);
    }
}
