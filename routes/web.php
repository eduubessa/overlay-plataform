<?php

declare(strict_types=1);

use App\Http\Controllers\Auth\SpotifyAuthController;
use App\Http\Controllers\Auth\TwitchAuthController;
use App\Http\Controllers\Auth\YoutubeAuthController;
use App\Http\Controllers\Control\HomeControlController;
use App\Http\Controllers\Scene\ShareScreenSceneController;
use App\Http\Controllers\Scenes\StartingSceneController;
use App\Http\Controllers\Widgets\SpotifyWidgetController;
use Illuminate\Support\Facades\Route;

Route::get('/widgets/spotify', SpotifyWidgetController::class);

Route::inertia('/', 'welcome')->name('home');

Route::prefix('scenes')->group(function () {
    Route::get('starting', StartingSceneController::class);
    Route::post('starting', StartingSceneController::class);
    Route::get('share-screen', ShareScreenSceneController::class);
});

Route::prefix('control')->group(function () {
    Route::get('/', function () {
        return redirect('home');
    });

    Route::get('/home', HomeControlController::class);
});

Route::prefix('auth')->group(function () {
    Route::prefix('spotify')->group(function () {
        Route::get('/', [SpotifyAuthController::class, 'redirect']);
        Route::get('/callback', [SpotifyAuthController::class, 'callback']);
    });

    Route::prefix('youtube')->group(function () {
        Route::get('/', [YoutubeAuthController::class, 'redirect']);
        Route::get('/callback', [YoutubeAuthController::class, 'callback']);
    });

    Route::prefix('twitch')->group(function () {
        Route::get('/', [TwitchAuthController::class, 'redirect']);
        Route::get('/callback', [TwitchAuthController::class, 'callback']);
    });
});
