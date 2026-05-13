<?php

declare(strict_types=1);

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use App\Services\YoutubeService;
use Illuminate\Http\Request;

final class YoutubeAuthController extends Controller
{
    public function __construct(YoutubeService $youtube)
    {
        $this->youtube = $youtube;
    }

    /**
     * Handle the incoming request.
     */
    public function redirect()
    {
        //
        return redirect($this->youtube->getAuthUrl());
    }

    public function callback(Request $request)
    {
        if ($request->has('error') || ! $request->has('code')) {
            return redirect('/control/home')->with('error', 'Acesso negado.');
        }

        $success = $this->youtube->handleCallback($request->code);

        return $success
            ? redirect('/control/home')->with('success', 'Youtube conectado!')
            : redirect('/control/home')->with('error', 'Erro ao sincronizar tokens.');
    }
}
