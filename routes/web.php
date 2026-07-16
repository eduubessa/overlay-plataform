<?php

declare(strict_types=1);

use App\Http\Controllers\Auth\SpotifyAuthController;
use App\Http\Controllers\Auth\TwitchAuthController;
use App\Http\Controllers\Auth\YoutubeAuthController;
use App\Http\Controllers\Control\HomeControlController;
use App\Http\Controllers\Control\LiveControlController;
use App\Http\Controllers\Scene\SceneController;
use App\Http\Controllers\Scene\ScheduleSceneController;
use App\Http\Controllers\SpotifyController;
use App\Http\Controllers\Widgets\SpotifyWidgetController;
use Illuminate\Support\Facades\Route;

Route::get('/widgets/spotify', SpotifyWidgetController::class);

Route::inertia('/', 'welcome')->name('home');

Route::prefix('scenes')->group(function () {
    Route::get('/', [SceneController::class, 'index']);
    Route::post('/', [SceneController::class, 'store']);
    Route::patch('/{scene}', [SceneController::class, 'update']);
    Route::delete('/{scene}', [SceneController::class, 'destroy']);
    Route::post('/{scene}/activate', [SceneController::class, 'activate']);
    Route::post('/{scene}/schedules', [ScheduleSceneController::class, 'store']);
    Route::delete('/schedules/{sceneSchedule}', [ScheduleSceneController::class, 'destroy']);
});

Route::prefix('widgets/spotify')->middleware(['web'])->group(function () {
    Route::get('/', [SpotifyController::class, 'nowPlaying']);
    Route::post('/play', [SpotifyController::class, 'play']);
    Route::post('/pause', [SpotifyController::class, 'pause']);
    Route::post('/next', [SpotifyController::class, 'next']);
    Route::post('/previous', [SpotifyController::class, 'previous']);
});

Route::prefix('control')->group(function () {
    Route::get('/', function () {
        return redirect('home');
    });

    Route::get('/home', HomeControlController::class);
    Route::get('/live', LiveControlController::class);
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
