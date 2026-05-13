<?php

declare(strict_types=1);

namespace App\Actions;

use App\Events\FocusModeUpdated;
use Illuminate\Support\Facades\Cache;

final readonly class SceneUpdateFocusModeAction
{
    /**
     * Execute the action.
     */
    public function handle(bool $isFocus): void
    {
        Cache::forever('focus_mode_active', $isFocus);

        broadcast(new FocusModeUpdated($isFocus));
    }
}
