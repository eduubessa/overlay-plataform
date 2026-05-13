<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;

class DonationGoal extends Model
{
    /** @use HasFactory<\Database\Factories\DonationGoalFactory> */
    use HasFactory, HasUuids, SoftDeletes;

    protected $keyType = "string";
    public $incrementing = false;

    protected $fillable = [
        'streamer_id',
        'name',
        'target_amount',
        'current_amount',
        'currency',
        'is_active',
    ];

    protected $casts = [
        'target_amount' => 'float',
        'current_amount' => 'float',
        'is_active' => 'boolean',
    ];

    public function constributions(): HasMany
    {
        return $this->hasMany(DonationContribution::class);
    }

    public function getPercentageAttribute(): float
    {
        if ($this->target_amount <= 0) return 0;
        return ($this->current_amount / $this->target_amount) * 100;
    }
}
