<?php

declare(strict_types=1);

namespace App\Actions\Donation;

use App\Events\BossDamage;
use App\Events\DonationReceived;
use App\Models\DonationContribution;
use App\Models\DonationGoal;
use App\Models\Donor;
use Illuminate\Support\Facades\DB;
use Money\Money;
use Ramsey\Uuid\Math\RoundingMode;

final readonly class ProcessDonationAction
{

    /**
     * Execute the action.
     */
    public function handle(
        string $twitchId,
        string $username,
        float $amount,
        int $goalId,
    ): DonationContribution {
        return DB::transaction(function () use($twitchId, $username, $amount, $goalId): DonationContribution {
            $money = Money::of($amount, 'EUR', null, RoundingMode::HALF_UP);
            $decimalAmount = $money->getAmount()->toFloat();

            $donor = Donor::updateOrCreate(
                ['twitch_id' => $twitchId],
                ['username' => $username]
            );

            $goal = DonationGoal::find($goalId)
                ->lockForUpdate()
                ->firstOrFail();

            $donor->increment('total_contributed', $decimalAmount);
            $goal->increment('current_amount', $decimalAmount);

            $contribution = DonationContribution::create([
                'donor_id' => $donor->id,
                'donation_goal_id' => $goalId,
                'amount' => $decimalAmount,
            ]);

            $this->dispatchEvents($goal, $donor, $decimalAmount);

            return $contribution;
        });
    }

    private function dispatchEvents(
        DonationGoal $goal,
        Donor $donor,
        float $amount,
    ): void {
        event(new DonationReceived([
            'id' => $goal->id,
            'current_amount' => (float) $goal->current_amount,
            'target_amount' => (float) $goal->target_amount,
            'percentage' => $goal->percentage,
            'last_donor' => $donor->username,
            'streamer_id' => $goal->streamer_id,
        ]));

        event(new BossDamage([
            'streamer_id' => $goal->streamer_id,
            'damage' => $amount * 10,
            'donor' => $donor->username,
        ]));
    }
}
