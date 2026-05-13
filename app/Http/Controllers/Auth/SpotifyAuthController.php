<?php

declare(strict_types=1);

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use App\Services\SpotifyService;
use Illuminate\Http\Request;

final class SpotifyAuthController extends Controller
{
    protected SpotifyService $spotify;

    public function __construct(SpotifyService $spotify)
    {
        $this->spotify = $spotify;
    }

    public function redirect()
    {
        return redirect($this->spotify->getAuthUrl());
    }

    public function callback(Request $request)
    {
        if ($request->has('error') || ! $request->has('code')) {
            return redirect('/control/home')->with('error', 'Acesso negado.');
        }

        $success = $this->spotify->handleCallback($request->code);

        return $success
            ? redirect('/control/home')->with('success', 'Spotify conectado!')
            : redirect('/control/home')->with('error', 'Erro ao sincronizar tokens.');
    }
}
