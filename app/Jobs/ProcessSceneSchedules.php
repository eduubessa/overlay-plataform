<?php

declare(strict_types=1);

namespace App\Jobs;

use App\Models\SceneSchedule;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Events\Dispatchable;

final class ProcessSceneSchedules implements ShouldQueue
{
    use Dispatchable, Queueable;

    public function __construct(
        private readonly string $overlaySessionId
    ) {}

    public function handle(): void
    {
        SceneSchedule::pending()
            ->with('scene')
            ->get()
            ->each(function (SceneSchedule $schedule) {
                $schedule->scene->activate();

                broadcast(new SceneActivated($schedule->scene, $this->overlaySessionId));

                $schedule->update(['status' => 'triggered']);
            });
    }
}
