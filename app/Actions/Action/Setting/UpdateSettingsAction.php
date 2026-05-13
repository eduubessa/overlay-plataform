<?php

declare(strict_types=1);

namespace App\Actions\Action\Setting;

use Illuminate\Support\Facades\Cache;

final readonly class UpdateSettingsAction
{
    /**
     * Execute the action.
     */
    public function handle(array $data): void
    {
        Cache::forever("overlay_{$data['key']}", $data['value']);
    }
}
