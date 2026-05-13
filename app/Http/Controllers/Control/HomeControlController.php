<?php

declare(strict_types=1);

namespace App\Http\Controllers\Control;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cache;
use Inertia\Inertia;
use Inertia\Response;

final class HomeControlController extends Controller
{
    /**
     * Handle the incoming request.
     */
    public function __invoke(Request $request): Response
    {
        return Inertia::render('control/home', [
            'isSpotifyConnected' => (bool) Cache::get('spotify_access_token'),
            'isYoutubeConnected' => (bool) Cache::get('youtube_access_token'),
            'isTwitchConnected' =>  (bool) Cache::get('twitch_access_token'),
            'systemStatus' => [
                'uptime' => now()->diffInMinutes(Cache::get('stream_start_time', now())),
                'server' => 'Laravel 13 + Reverb',
            ],
        ]);
    }
}
