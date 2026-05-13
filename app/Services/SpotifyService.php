<?php

declare(strict_types=1);

namespace App\Services;

use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Str;

final class SpotifyService
{
    /**
     * Gera o URL de autorização para o redirecionamento inicial.
     */
    public function getAuthUrl(): string
    {
        $state = Str::random(16);

        $queries = http_build_query([
            'response_type' => 'code',
            'client_id' => config('services.spotify.client_id'),
            'scope' => 'user-read-currently-playing user-read-playback-state',
            'redirect_uri' => config('services.spotify.redirect_uri'),
            'state' => $state,
            'show_dialog' => 'true',
        ]);

        return 'https://accounts.spotify.com/authorize?'.$queries;
    }

    /**
     * Troca o código de autorização pelo Access Token e Refresh Token.
     */
    public function handleCallback(string $code): bool
    {

        $response = Http::asForm()
            ->withBasicAuth(
                config('services.spotify.client_id'),
                config('services.spotify.client_secret')
            )
            ->post('https://accounts.spotify.com/api/token', [
                'grant_type' => 'authorization_code',
                'code' => $code,
                'redirect_uri' => config('services.spotify.redirect_uri'),
            ]);

        if (! $response->successful()) {
            return false;
        }

        $data = $response->json();

        Cache::put('spotify_access_token', $data['access_token'], $data['expires_in']);

        if (! empty($data['refresh_token'])) {
            Cache::forever('spotify_refresh_token', $data['refresh_token']);
        }

        return true;
    }

    public function getCurrentTrack()
    {
        $token = $this->getAccessToken();
        if (! $token) {
            return null;
        }

        $response = Http::withToken($token)->get('https://api.spotify.com/v1/me/player/currently-playing');

        return ($response->successful() && $response->status() !== 204) ? $response->json() : null;
    }

    private function getAccessToken()
    {
        // Tenta obter o token do cache
        $token = Cache::get('spotify_access_token');
        if ($token) {
            return $token;
        }

        // Se não houver, tenta renovar usando o refresh_token
        $refreshToken = Cache::get('spotify_refresh_token');
        if (! $refreshToken) {
            return null;
        }

        $response = Http::asForm()->post('https://accounts.spotify.com/api/token', [
            'grant_type' => 'refresh_token',
            'refresh_token' => $refreshToken,
            'client_id' => config('services.spotify.client_id'),
            'client_secret' => config('services.spotify.client_secret'),
        ]);

        if ($response->successful()) {
            $data = $response->json();
            Cache::put('spotify_access_token', $data['access_token'], $data['expires_in']);

            return $data['access_token'];
        }

        return null;
    }
}
