<?php

declare(strict_types=1);

namespace Database\Seeders;

use App\Models\Scene;
use App\Models\SceneCategory;
use Illuminate\Database\Seeder;

final class SceneSeeder extends Seeder
{
    public function run(): void
    {
        $transition = SceneCategory::updateOrCreate(
            ['name' => 'Transition'],
            ['color' => '#818cf8', 'sort_order' => 1]
        );

        $break = SceneCategory::updateOrCreate(
            ['name' => 'Break'],
            ['color' => '#fbbf24', 'sort_order' => 2]
        );

        $content = SceneCategory::updateOrCreate(
            ['name' => 'Content'],
            ['color' => '#4ade80', 'sort_order' => 3]
        );

        $error = SceneCategory::updateOrCreate(
            ['name' => 'Alert'],
            ['color' => '#f87171', 'sort_order' => 4]
        );

        $scenes = [
            [
                'category_id' => $transition->id,
                'name' => 'Starting soon',
                'slug' => 'starting-soon',
                'description' => 'Countdown de arranque do stream',
                'icon' => '🚀',
                'hotkey' => 'F1',
                'sort_order' => 1,
                'is_system' => true,
            ],
            [
                'category_id' => $break->id,
                'name' => 'Be right back',
                'slug' => 'be-right-back',
                'description' => 'Ausência breve, volto já',
                'icon' => '⏳',
                'hotkey' => 'F2',
                'sort_order' => 2,
                'is_system' => false,
            ],
            [
                'category_id' => $break->id,
                'name' => 'Lunch time',
                'slug' => 'lunch-time',
                'description' => 'Pausa para almoço',
                'icon' => '🍽',
                'hotkey' => 'F3',
                'sort_order' => 3,
                'is_system' => false,
            ],
            [
                'category_id' => $break->id,
                'name' => 'Meeting',
                'slug' => 'meeting',
                'description' => 'Reunião em curso',
                'icon' => '📋',
                'hotkey' => 'F4',
                'sort_order' => 4,
                'is_system' => false,
            ],
            [
                'category_id' => $content->id,
                'name' => 'Game play',
                'slug' => 'game-play',
                'description' => 'Sessão de gameplay activa',
                'icon' => '🎮',
                'hotkey' => 'F5',
                'sort_order' => 5,
                'is_system' => false,
            ],
            [
                'category_id' => $content->id,
                'name' => 'Programming',
                'slug' => 'programming',
                'description' => 'Sessão de live coding',
                'icon' => '💻',
                'hotkey' => 'F6',
                'sort_order' => 6,
                'is_system' => false,
            ],
            [
                'category_id' => $transition->id,
                'name' => 'A terminar',
                'slug' => 'a-terminar',
                'description' => 'Encerramento do stream',
                'icon' => '🌙',
                'hotkey' => 'F7',
                'sort_order' => 7,
                'is_system' => true,
            ],
            [
                'category_id' => $error->id,
                'name' => 'Ligação perdida',
                'slug' => 'ligacao-perdida',
                'description' => 'Falha de ligação detectada',
                'icon' => '⚡',
                'hotkey' => 'F8',
                'sort_order' => 8,
                'is_system' => true,
            ],
            [
                'category_id' => $error->id,
                'name' => 'Dificuldades técnicas',
                'slug' => 'dificuldades-tecnicas',
                'description' => 'Problemas técnicos em resolução',
                'icon' => '🔧',
                'hotkey' => 'F9',
                'sort_order' => 9,
                'is_system' => true,
            ],
        ];

        foreach ($scenes as $scene) {
            Scene::updateOrCreate(['slug' => $scene['slug']], $scene);
        }
    }
}
