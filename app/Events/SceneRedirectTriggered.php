<?php

declare(strict_types=1);

namespace App\Events;

use Illuminate\Broadcasting\Channel;
use Illuminate\Broadcasting\InteractsWithSockets;
use Illuminate\Foundation\Events\Dispatchable;
use Illuminate\Queue\SerializesModels;

final class SceneRedirectTriggered
{
    use Dispatchable, InteractsWithSockets, SerializesModels;

    /**
     * Create a new event instance.
     */
    public function __construct(
        public readonly string $target,
        public readonly string $sessionId
    ) {}

    /**
     * Get the channels the event should broadcast on.
     */
    public function broadcastOn(): Channel
    {
        return new Channel("scene.redirect.{$this->sessionId}");
    }

    public function broadcastAs(): string
    {
        return 'scene.redirect.triggered';
    }

    public function broadcastWith(): array
    {
        return [
            'target' => $this->target,
            'timestamp' => now()->toISOString(),
        ];
    }
}
