<?php

declare(strict_types=1);

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

final class SceneCategory extends Model
{
    use HasUuids;

    protected $fillable = ['name', 'color', 'sort_order'];

    public function scenes(): HasMany
    {
        return $this->hasMany(Scene::class, 'category_id');
    }
}
