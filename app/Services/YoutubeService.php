<?php

declare(strict_types=1);

namespace App\Services;

use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Str;

final class YoutubeService
{
    public function getAuthUrl(): string
    {
        $state = Str::random(16);

        $query = http_build_query([
            'client_id' => config('services.google.client_id'),
            'redirect_uri' => config('services.google.redirect_uri'),
            'response_type' => 'code',
            'scope' => implode(' ', [
                'https://www.googleapis.com/auth/youtube.readonly',
            ]),
            'access_type' => 'offline',
            'prompt' => 'consent',
            'state' => $state,
        ]);

        return 'https://accounts.google.com/o/oauth2/v2/auth?'.$query;
    }

    public function handleCallback(string $code): bool
    {
        $response = Http::asForm()->post('https://oauth2.googleapis.com/token', [
            'code' => $code,
            'client_id' => config('services.google.client_id'),
            'client_secret' => config('services.google.client_secret'),
            'redirect_uri' => config('services.google.redirect_uri'),
            'grant_type' => 'authorization_code',
        ]);

        if (! $response->successful()) {
            return false;
        }

        $data = $response->json();

        Cache::put('youtube_access_token', $data['access_token'], $data['expires_in'] ?? 3600);

        if (! empty($data['refresh_token'])) {
            Cache::forever('youtube_refresh_token', $data['refresh_token']);
        }

        return true;
    }

    public function getCurrentLiveChatId(): ?string
    {
        $accessToken = $this->getAccessToken();
        if (! $accessToken) {
            return null;
        }

        $channelId = config('services.youtube.channel_id');
        if (! $channelId) {
            return null;
        }

        $response = Http::withToken($accessToken)->get('https://www.googleapis.com/youtube/v3/liveBroadcasts', [
            'part' => 'snippet',
            'broadcastStatus' => 'active',
            'broadcastType' => 'all',
            'mine' => 'true',
        ]);

        if (! $response->successful()) {
            return null;
        }

        $items = $response->json('items', []);

        return $items[0]['snippet']['liveChatId'] ?? null;
    }

    public function getLiveChatMessages(string $liveChatId): array
    {
        $accessToken = $this->getAccessToken();
        if (! $accessToken) {
            return [];
        }

        $response = Http::withToken($accessToken)->get('https://www.googleapis.com/youtube/v3/liveChat/messages', [
            'liveChatId' => $liveChatId,
            'part' => 'snippet,authorDetails',
        ]);

        if (! $response->successful()) {
            return [];
        }

        return $response->json('items', []);
    }

    private function getAccessToken(): ?string
    {
        $token = Cache::get('youtube_access_token');
        if ($token) {
            return $token;
        }

        $refreshToken = Cache::get('youtube_refresh_token');
        if (! $refreshToken) {
            return null;
        }

        $response = Http::asForm()->post('https://oauth2.googleapis.com/token', [
            'client_id' => config('services.google.client_id'),
            'client_secret' => config('services.google.client_secret'),
            'refresh_token' => $refreshToken,
            'grant_type' => 'refresh_token',
        ]);

        if (! $response->successful()) {
            return null;
        }

        $data = $response->json();

        Cache::put('youtube_access_token', $data['access_token'], $data['expires_in'] ?? 3600);

        return $data['access_token'] ?? null;
    }
}
