<?php

declare(strict_types=1);

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\SoftDeletes;

final class DonationContribution extends Model
{
    /** @use HasFactory<\Database\Factories\DonationContributionFactory> */
    use HasFactory, HasUuids, SoftDeletes;

    public $incrementing = false;

    protected $keyType = 'string';

    protected $fillable = [
        'donor_id',
        'donation_goal_id',
        'amount',
    ];

    protected $casts = [
        'amount' => 'float',
    ];

    public function donor(): BelongsTo
    {
        return $this->belongsTo(Donor::class);
    }

    public function goal(): BelongsTo
    {
        return $this->belongsTo(DonationGoal::class, 'donation_goal_id');
    }
}
