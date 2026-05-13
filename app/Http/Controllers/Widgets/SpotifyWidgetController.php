<?php

declare(strict_types=1);

namespace App\Http\Controllers\Widgets;

use App\Http\Controllers\Controller;
use App\Services\SpotifyService;
use Illuminate\Http\JsonResponse;

final class SpotifyWidgetController extends Controller
{
    public function __construct(
        private readonly SpotifyService $spotify
    ) {}

    public function __invoke(): JsonResponse
    {
        $track = $this->spotify->getCurrentTrack();

        return response()->json([
            'data' => $track ?? [
                'track' => null,
                'artist' => null,
                'albumArt' => null,
                'progressMs' => 0,
                'durationMs' => 0,
                'isPlaying' => false,
            ],
        ]);
    }
}
