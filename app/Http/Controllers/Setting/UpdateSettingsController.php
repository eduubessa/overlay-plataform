<?php

declare(strict_types=1);

namespace App\Http\Controllers\Setting;

use App\Actions\Action\Setting\UpdateSettingsAction;
use App\Http\Controllers\Controller;
use App\Http\Requests\Setting\UpdateSettingRequest;
use Illuminate\Http\Request;

final class UpdateSettingsController extends Controller
{
    /**
     * Handle the incoming request.
     */
    public function __invoke(
        UpdateSettingRequest $request,
        UpdateSettingsAction $action
    ) {
        //
        $action->handle($request->validated());

        return response()->json([
            'success' => true,
            'message' => "Setting {$request->input('key')} updated successfully.",
            'data' => $request->validated(),
        ]);
    }
}
