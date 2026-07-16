<?php

declare(strict_types=1);

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

final class SceneSchedule extends Model
{
    use HasUuids;

    protected $fillable = [
        'scene_id', 'type', 'trigger_at',
        'duration_seconds', 'status',
    ];

    protected $casts = [
        'trigger_at' => 'datetime',
    ];

    public function scene(): BelongsTo
    {
        return $this->belongsTo(Scene::class);
    }

    public function scopePending($query): void
    {
        $query->where('status', 'pending')->where('trigger_at', '<=', now());
    }
}
