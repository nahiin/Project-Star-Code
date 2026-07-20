<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\UserSubscriptionCollection;
use App\Http\Resources\UserSubscriptionResource;
use App\Models\Subscription\SubscriptionPlan;
use App\Models\Subscription\UserSubscription;
use App\Models\User;
use App\Services\ExportService;
use App\Services\InvoiceService;
use App\Services\SubscriptionService;
use App\Services\UserService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\StreamedResponse;
use Dedoc\Scramble\Attributes\Response as ScrambleResponse;

class UserSubscriptionController extends Controller
{
    public function __construct(
        private readonly SubscriptionService $subscriptionService,
        private readonly InvoiceService $invoiceService,
        private readonly ExportService $exportService,
        private readonly UserService $userService,
    ) {}

    #[ScrambleResponse(status: 200, description: 'Paginated list of user subscriptions')]
    public function index(Request $request): UserSubscriptionCollection
    {
        $request->validate([
            'status' => 'sometimes|in:active,canceled,expired,pending,suspended',
            'user_id' => 'sometimes|exists:users,id',
            'plan_id' => 'sometimes|exists:subscription_plans,id',
            'date_from' => 'sometimes|date',
            'date_to' => 'sometimes|date',
            'per_page' => 'sometimes|integer|min:1|max:100',
            'sort' => 'sometimes|string',
            'direction' => 'sometimes|in:asc,desc',
        ]);

        return new UserSubscriptionCollection(
            $this->subscriptionService->listSubscriptions($request)
        );
    }

    #[ScrambleResponse(status: 200, description: "Current user's subscriptions")]
    public function userSubscriptions(): JsonResponse
    {
        $user = auth()->user();
        $subscriptions = $user->subscriptions()->with('plan', 'invoices')->get();

        return response()->json([
            'subscriptions' => UserSubscriptionResource::collection($subscriptions),
        ]);
    }

    #[ScrambleResponse(status: 200, description: "Current user's active subscription or null")]
    public function activeSubscription(): JsonResponse
    {
        $user = auth()->user();
        $subscription = $user->activeSubscription()->with('plan')->first();

        if (!$subscription) {
            return response()->json([
                'message' => 'No active subscription',
                'subscription' => null,
            ]);
        }

        return response()->json([
            'subscription' => new UserSubscriptionResource($subscription),
        ]);
    }

    #[ScrambleResponse(status: 201, description: 'User subscribed to plan successfully')]
    public function subscribe(Request $request): JsonResponse
    {
        $request->validate([
            'subscription_plan_id' => 'required|exists:subscription_plans,id',
            'user_id' => 'sometimes|exists:users,id',
            'auto_renew' => 'sometimes|boolean',
        ]);

        $userId = $request->user_id ?? auth()->user()->id;
        $planId = $request->subscription_plan_id;

        $plan = SubscriptionPlan::findOrFail($planId);
        $user = User::findOrFail($userId);

        $activeSubscription = $user->activeSubscription()->first();
        if ($activeSubscription) {
            return response()->json([
                'message' => 'User already has an active subscription',
                'subscription' => new UserSubscriptionResource($activeSubscription),
            ], 422);
        }

        $subscription = $this->subscriptionService->subscribeUser(
            $userId,
            $planId,
            $request->boolean('auto_renew', true)
        );

        $subscription->load('user');

        $this->userService->logActivity(
            $user,
            'subscription',
            "Subscribed to {$plan->name}",
            ['plan_id' => $planId, 'amount' => $plan->price]
        );

        return response()->json([
            'message' => 'User subscribed successfully',
            'subscription' => new UserSubscriptionResource($subscription),
        ], 201);
    }

    #[ScrambleResponse(status: 200, description: 'Subscription canceled successfully')]
    public function cancel(UserSubscription $subscription): JsonResponse
    {
        if ($subscription->status === 'canceled') {
            return response()->json([
                'message' => 'Subscription is already canceled',
            ], 422);
        }

        $subscription->update([
            'status' => 'canceled',
            'ends_at' => now(),
        ]);

        $subscription->load(['user', 'plan']);

        $this->userService->logActivity(
            $subscription->user,
            'subscription',
            'Subscription canceled',
            ['subscription_id' => $subscription->id]
        );

        return response()->json([
            'message' => 'Subscription canceled successfully',
            'subscription' => new UserSubscriptionResource($subscription),
        ]);
    }

    #[ScrambleResponse(status: 200, description: 'Subscription renewed successfully')]
    public function renew(UserSubscription $subscription): JsonResponse
    {
        if ($subscription->status !== 'expired' && $subscription->status !== 'canceled') {
            return response()->json([
                'message' => 'Only expired or canceled subscriptions can be renewed',
            ], 422);
        }

        $plan = $subscription->plan;
        $startedAt = now();
        $endsAt = $plan->duration_days ? $startedAt->clone()->addDays($plan->duration_days) : null;

        $subscription->update([
            'started_at' => $startedAt,
            'ends_at' => $endsAt,
            'status' => 'active',
            'renewed_at' => $startedAt,
        ]);

        $this->invoiceService->createInvoice($subscription, $plan);

        $subscription->load(['user', 'plan']);

        $this->userService->logActivity(
            $subscription->user,
            'subscription',
            'Subscription renewed',
            ['subscription_id' => $subscription->id, 'plan' => $plan->name]
        );

        return response()->json([
            'message' => 'Subscription renewed successfully',
            'subscription' => new UserSubscriptionResource($subscription),
        ]);
    }

    #[ScrambleResponse(status: 200, description: 'Subscription upgraded to new plan')]
    public function upgrade(Request $request, UserSubscription $subscription): JsonResponse
    {
        $request->validate([
            'subscription_plan_id' => 'required|exists:subscription_plans,id',
        ]);

        $newPlan = SubscriptionPlan::findOrFail($request->subscription_plan_id);

        if ($subscription->subscription_plan_id === $newPlan->id) {
            return response()->json([
                'message' => 'New plan is the same as current plan',
            ], 422);
        }

        $oldPlan = $subscription->plan;

        $subscription->update([
            'subscription_plan_id' => $newPlan->id,
            'amount_paid' => $newPlan->price,
        ]);

        $this->invoiceService->createInvoice($subscription, $newPlan, 'upgrade');

        $subscription->load(['user', 'plan']);

        $this->userService->logActivity(
            $subscription->user,
            'subscription',
            "Subscription upgraded from {$oldPlan->name} to {$newPlan->name}",
            ['old_plan_id' => $oldPlan->id, 'new_plan_id' => $newPlan->id]
        );

        return response()->json([
            'message' => 'Subscription upgraded successfully',
            'subscription' => new UserSubscriptionResource($subscription),
        ]);
    }

    #[ScrambleResponse(status: 200, description: 'Bulk subscription status update result')]
    public function bulkAction(Request $request): JsonResponse
    {
        $request->validate([
            'subscription_ids' => 'required|array',
            'subscription_ids.*' => 'exists:user_subscriptions,id',
            'action' => 'required|in:active,canceled,suspended',
        ]);

        $count = $this->subscriptionService->bulkAction(
            $request->subscription_ids,
            $request->action
        );

        return response()->json([
            'message' => "{$count} subscriptions updated to {$request->action}",
            'updated_count' => $count,
        ]);
    }

    #[ScrambleResponse(status: 200, description: 'CSV file download of subscriptions')]
    public function export(Request $request): StreamedResponse
    {
        $subscriptions = $this->subscriptionService->listSubscriptions($request);

        if ($subscriptions instanceof \Illuminate\Pagination\LengthAwarePaginator) {
            $subscriptions = $subscriptions->items();
        }

        return $this->exportService->exportSubscriptions(collect($subscriptions));
    }

    #[ScrambleResponse(status: 200, description: 'Active subscription count')]
    public function activeCount(): JsonResponse
    {
        return response()->json([
            'active_subscriptions' => $this->subscriptionService->activeSubscriberCount(),
        ]);
    }

    #[ScrambleResponse(status: 200, description: 'Users grouped with their active subscriptions')]
    public function activeSubscriptionsByUser(): JsonResponse
    {
        return response()->json(
            $this->userService->getActiveSubscriptionsByUser()
        );
    }
}
