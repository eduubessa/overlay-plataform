<?php

declare(strict_types=1);

namespace App\Events;

use Illuminate\Broadcasting\Channel;
use Illuminate\Broadcasting\InteractsWithSockets;
use Illuminate\Foundation\Events\Dispatchable;
use Illuminate\Queue\SerializesModels;

final class SpotifyTrackUpdated
{
    use Dispatchable, InteractsWithSockets, SerializesModels;

    public function __construct(
        public array $track
    ) {}

    public function broadcastOn(): array
    {
        return [
            new Channel('spotify'),
        ];
    }

    public function broadcastAs(): string
    {
        return 'track.updated';
    }
}
