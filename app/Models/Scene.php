<?php

declare(strict_types=1);

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

final class Scene extends Model
{
    use HasUuids;

    protected $fillable = [
        'category_id', 'name', 'slug', 'description',
        'icon', 'hotkey', 'is_live', 'is_system',
        'sort_order', 'activated_at',
    ];

    protected $casts = [
        'is_live' => 'boolean',
        'is_system' => 'boolean',
        'activated_at' => 'datetime',
    ];

    public function category(): BelongsTo
    {
        return $this->belongsTo(SceneCategory::class, 'category_id');
    }

    public function schedules(): HasMany
    {
        return $this->hasMany(SceneSchedule::class);
    }

    public function activate(): void
    {
        self::query()->update(['is_live' => false]);
        $this->update(['is_live' => true, 'activated_at' => now()]);
    }

    public function scopeOrdered($query): void
    {
        $query->orderBy('sort_order');
    }
}
