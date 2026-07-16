<?php

declare(strict_types=1);

namespace App\Http\Controllers\Control;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

final class LiveControlController extends Controller
{
    //
    public function __invoke(): Response
    {
        return Inertia::render('control/live', [
            'obsHost'     => config('services.obs.host'),
            'obsPort'     => (int) config('services.obs.port'),
            'obsPassword' => config('services.obs.password'),
        ]);
    }
}
