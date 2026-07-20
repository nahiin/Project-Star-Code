<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\SubscriptionPlanResource;
use App\Models\Subscription\SubscriptionPlan;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Dedoc\Scramble\Attributes\Response as ScrambleResponse;

class SubscriptionPlanController extends Controller
{
    /**
     * List subscription plans
     *
     * Return all active subscription plans with their features, ordered by sequence.
     */
    #[ScrambleResponse(status: 200, description: 'List of active subscription plans with features')]
    public function index(): JsonResponse
    {
        $plans = SubscriptionPlan::where('is_active', true)
            ->with('features')
            ->orderBy('sequence')
            ->get();

        return response()->json([
            'plans' => SubscriptionPlanResource::collection($plans),
        ]);
    }

    /**
     * Get subscription plan details
     *
     * Return a single subscription plan with its features and associated subscriptions.
     */
    #[ScrambleResponse(status: 200, description: 'Subscription plan details with features and subscriptions')]
    public function show(SubscriptionPlan $plan): JsonResponse
    {
        $plan->load('features', 'subscriptions');

        return response()->json([
            'plan' => new SubscriptionPlanResource($plan),
        ]);
    }

    /**
     * Create a subscription plan
     *
     * Create a new subscription plan with optional features. Returns the created plan.
     */
    #[ScrambleResponse(status: 201, description: 'Subscription plan created successfully')]
    public function store(Request $request): JsonResponse
    {
        $request->validate([
            'name' => 'required|string|unique:subscription_plans',
            'slug' => 'required|string|unique:subscription_plans',
            'description' => 'sometimes|nullable|string',
            'price' => 'required|numeric|min:0',
            'currency' => 'sometimes|string',
            'billing_cycle' => 'sometimes|in:monthly,yearly',
            'duration_days' => 'sometimes|integer|min:1',
            'max_classes' => 'sometimes|integer|min:1',
            'max_sessions' => 'sometimes|integer|min:1',
            'max_subjects' => 'sometimes|integer|min:1',
            'max_users' => 'sometimes|integer|min:1',
            'sequence' => 'sometimes|integer',
            'is_popular' => 'sometimes|boolean',
            'is_active' => 'sometimes|boolean',
            'features' => 'sometimes|array',
            'features.*.feature_name' => 'required_with:features|string',
            'features.*.description' => 'sometimes|nullable|string',
            'features.*.is_available' => 'sometimes|boolean',
            'features.*.limit_type' => 'sometimes|in:unlimited,limited,none',
            'features.*.limit_value' => 'sometimes|integer',
        ]);

        $plan = SubscriptionPlan::create($request->only([
            'name', 'slug', 'description', 'price', 'currency',
            'billing_cycle', 'duration_days', 'max_classes', 'max_sessions',
            'max_subjects', 'max_users', 'sequence', 'is_popular', 'is_active'
        ]));

        if ($request->has('features')) {
            foreach ($request->features as $feature) {
                $plan->features()->create($feature);
            }
        }

        $plan->load('features');

        return response()->json([
            'message' => 'Subscription plan created successfully',
            'plan' => new SubscriptionPlanResource($plan),
        ], 201);
    }

    /**
     * Update a subscription plan
     *
     * Update an existing subscription plan's details including name, price, limits, and status.
     */
    #[ScrambleResponse(status: 200, description: 'Subscription plan updated successfully')]
    public function update(Request $request, SubscriptionPlan $plan): JsonResponse
    {
        $request->validate([
            'name' => 'sometimes|string|unique:subscription_plans,name,' . $plan->id,
            'slug' => 'sometimes|string|unique:subscription_plans,slug,' . $plan->id,
            'description' => 'sometimes|nullable|string',
            'price' => 'sometimes|numeric|min:0',
            'currency' => 'sometimes|string',
            'billing_cycle' => 'sometimes|in:monthly,yearly',
            'duration_days' => 'sometimes|integer|min:1',
            'max_classes' => 'sometimes|integer|min:1',
            'max_sessions' => 'sometimes|integer|min:1',
            'max_subjects' => 'sometimes|integer|min:1',
            'max_users' => 'sometimes|integer|min:1',
            'sequence' => 'sometimes|integer',
            'is_popular' => 'sometimes|boolean',
            'is_active' => 'sometimes|boolean',
        ]);

        $plan->update($request->only([
            'name', 'slug', 'description', 'price', 'currency',
            'billing_cycle', 'duration_days', 'max_classes', 'max_sessions',
            'max_subjects', 'max_users', 'sequence', 'is_popular', 'is_active'
        ]));

        return response()->json([
            'message' => 'Subscription plan updated successfully',
            'plan' => new SubscriptionPlanResource($plan),
        ]);
    }

    /**
     * Delete a subscription plan
     *
     * Permanently delete a subscription plan.
     */
    #[ScrambleResponse(status: 200, description: 'Subscription plan deleted successfully')]
    public function destroy(SubscriptionPlan $plan): JsonResponse
    {
        $plan->delete();

        return response()->json([
            'message' => 'Subscription plan deleted successfully',
        ]);
    }
}
