<?php

declare(strict_types=1);

namespace App\Http\Controllers\Scenes;

use App\Actions\SceneUpdateFocusModeAction;
use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

final class StartingSceneController extends Controller
{
    /**
     * Handle the incoming request.
     */
    public function __invoke(
        Request $request,
        SceneUpdateFocusModeAction $action,
    ): Response {
        $status = $request->boolean('is_focus');
        $action->handle($status);

        return Inertia::render('scenes/Starting', [
            'channel' => 'eduubessa',
            'initialTimer' => 600,
        ]);
    }
}
