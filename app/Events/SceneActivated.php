<?php

declare(strict_types=1);

namespace App\Events;

use App\Models\Scene;
use Illuminate\Broadcasting\Channel;
use Illuminate\Contracts\Broadcasting\ShouldBroadcastNow;

final readonly class SceneActivated implements ShouldBroadcastNow
{
    public function __construct(
        public Scene $scene,
        public string $overlaySessionId,
    ) {}

    public function broadcastOn(): Channel
    {
        return new Channel("overlay.{$this->overlaySessionId}");
    }

    public function broadcastAs(): string
    {
        return 'scene.activated';
    }

    public function broadcastWith(): array
    {
        return [
            'scene_id' => $this->scene->id,
            'slug' => $this->scene->slug,
            'name' => $this->scene->name,
            'category' => $this->scene->category,
            'activated_at' => $this->scene->activated_at->toISOString(),
        ];
    }
}
