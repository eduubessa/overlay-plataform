<?php

declare(strict_types=1);

namespace App\Services;

use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Str;

final class TwitchService
{
    public function getAuthUrl(): string
    {
        $state = Str::random(16);

        $query = http_build_query([
            'response_type' => 'code',
            'client_id' => config('services.twitch.client_id'),
            'redirect_uri' => config('services.twitch.redirect_uri'),
            'scope' => implode(' ', [
                'user:read:email',
                'chat:read',
            ]),
            'state' => $state,
        ]);

        return 'https://id.twitch.tv/oauth2/authorize?'.$query;
    }

    public function handleCallback(string $code): bool
    {
        $response = Http::asForm()->post('https://id.twitch.tv/oauth2/token', [
            'client_id' => config('services.twitch.client_id'),
            'client_secret' => config('services.twitch.client_secret'),
            'code' => $code,
            'grant_type' => 'authorization_code',
            'redirect_uri' => config('services.twitch.redirect_uri'),
        ]);

        if (! $response->successful()) {
            return false;
        }

        $data = $response->json();

        dd($data);

        Cache::put('twitch_access_token', $data['access_token'], $data['expires_in'] ?? 3600);

        if (! empty($data['refresh_token'])) {
            Cache::forever('twitch_refresh_token', $data['refresh_token']);
        }

        return true;
    }

    public function getUser(): ?array
    {
        $accessToken = $this->getAccessToken();
        if (! $accessToken) {
            return null;
        }

        $response = Http::withHeaders([
            'Client-ID' => config('services.twitch.client_id'),
            'Authorization' => 'Bearer '.$accessToken,
        ])->get('https://api.twitch.tv/helix/users');

        if (! $response->successful()) {
            return null;
        }

        return $response->json('data.0');
    }

    public function getLiveStream(string $userId): ?array
    {
        $accessToken = $this->getAccessToken();
        if (! $accessToken) {
            return null;
        }

        $response = Http::withHeaders([
            'Client-ID' => config('services.twitch.client_id'),
            'Authorization' => 'Bearer '.$accessToken,
        ])->get('https://api.twitch.tv/helix/streams', [
            'user_id' => $userId,
        ]);

        if (! $response->successful()) {
            return null;
        }

        return $response->json('data.0');
    }

    private function getAccessToken(): ?string
    {
        $token = Cache::get('twitch_access_token');
        if ($token) {
            return $token;
        }

        $refreshToken = Cache::get('twitch_refresh_token');
        if (! $refreshToken) {
            return null;
        }

        $response = Http::asForm()->post('https://id.twitch.tv/oauth2/token', [
            'client_id' => config('services.twitch.client_id'),
            'client_secret' => config('services.twitch.client_secret'),
            'refresh_token' => $refreshToken,
            'grant_type' => 'refresh_token',
        ]);

        if (! $response->successful()) {
            return null;
        }

        $data = $response->json();

        Cache::put('twitch_access_token', $data['access_token'], $data['expires_in'] ?? 3600);

        if (! empty($data['refresh_token'])) {
            Cache::forever('twitch_refresh_token', $data['refresh_token']);
        }

        return $data['access_token'] ?? null;
    }
}
