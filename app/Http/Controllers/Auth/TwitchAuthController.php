<?php

declare(strict_types=1);

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use App\Services\TwitchService;
use Illuminate\Http\Request;

final class TwitchAuthController extends Controller
{
    public function __construct(TwitchService $twitch)
    {
        $this->twitch = $twitch;
    }

    public function redirect()
    {
        return redirect($this->twitch->getAuthUrl());
    }

    public function callback(Request $request)
    {
        if ($request->has('error') || ! $request->has('code')) {
            return redirect('/control/home')->with('error', 'Acesso negado.');
        }

        $success = $this->twitch->handleCallback($request->code);

        return $success
            ? redirect('/control/home')->with('success', 'Twitch conectado!')
            : redirect('/control/home')->with('error', 'Erro ao sincronizar tokens.');
    }
}
