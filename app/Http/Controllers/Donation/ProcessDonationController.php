<?php

namespace App\Http\Controllers\Donation;

use App\Actions\Donation\ProcessDonationAction;
use App\Http\Controllers\Controller;
use App\Http\Requests\DonationContribution\StoreDonationContributionRequest;
use App\Http\Resources\DonationResource;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class ProcessDonationController extends Controller
{
    /**
     * Handle the incoming request.
     */
    public function __invoke(
        StoreDonationContributionRequest $request,
        int $goalId,
        ProcessDonationAction $action,
    ): DonationResource {

        $contribution = $action->handle(
            $request->input('twitch_id'),
            $request->input('username'),
            (float) $request->input('amount'),
            $goalId,
        );

        return new DonationResource(
            $contribution->load(['donor', 'goal'])
        );
    }
}
