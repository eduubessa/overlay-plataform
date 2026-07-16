<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Services\SpotifyService;
use Illuminate\Http\JsonResponse;

final class SpotifyController extends Controller
{
    public function __construct(
        private readonly SpotifyService $spotify,
    ) {}

    public function nowPlaying(): JsonResponse
    {
        $track = $this->spotify->getCurrentTrack();

        return response()->json(['data' => $track]);
    }

    public function play(): JsonResponse
    {
        $success = $this->spotify->play();

        return response()->json(['success' => $success], $success ? 200 : 401);
    }

    public function pause(): JsonResponse
    {
        $success = $this->spotify->pause();

        return response()->json(['success' => $success], $success ? 200 : 401);
    }

    public function next(): JsonResponse
    {
        $success = $this->spotify->next();

        return response()->json(['success' => $success], $success ? 200 : 401);
    }

    public function previous(): JsonResponse
    {
        $success = $this->spotify->previous();

        return response()->json(['success' => $success], $success ? 200 : 401);
    }
}
