<?php

namespace App\Services;

use App\Models\Subscription\Invoice;
use App\Models\Subscription\SubscriptionPlan;
use App\Models\Subscription\UserSubscription;
use Illuminate\Http\Request;

class SubscriptionService
{
    public function listSubscriptions(Request $request)
    {
        $query = UserSubscription::with(['user', 'plan', 'invoices']);

        if ($request->filled('status')) {
            $query->where('status', $request->status);
        }

        if ($request->filled('user_id')) {
            $query->where('user_id', $request->user_id);
        }

        if ($request->filled('plan_id')) {
            $query->where('subscription_plan_id', $request->plan_id);
        }

        if ($request->filled('date_from')) {
            $query->whereDate('created_at', '>=', $request->date_from);
        }

        if ($request->filled('date_to')) {
            $query->whereDate('created_at', '<=', $request->date_to);
        }

        $sortField = $request->get('sort', 'created_at');
        $sortDir = $request->get('direction', 'desc');
        $query->orderBy($sortField, $sortDir);

        return $request->filled('per_page')
            ? $query->paginate($request->per_page)
            : $query->get();
    }

    public function bulkAction(array $subscriptionIds, string $action): int
    {
        $allowedActions = ['active', 'canceled', 'suspended'];
        if (!in_array($action, $allowedActions)) {
            throw new \InvalidArgumentException("Invalid action: {$action}");
        }

        $updates = ['status' => $action];

        if ($action === 'canceled') {
            $updates['ends_at'] = now();
        }

        return UserSubscription::whereIn('id', $subscriptionIds)->update($updates);
    }

    public function activeSubscriberCount(): int
    {
        return UserSubscription::where('status', 'active')
            ->where(fn ($q) => $q->whereNull('ends_at')->orWhere('ends_at', '>', now()))
            ->count();
    }

    public function subscribeUser(int $userId, int $planId, bool $autoRenew = true): UserSubscription
    {
        $plan = SubscriptionPlan::findOrFail($planId);

        $startedAt = now();
        $endsAt = $plan->duration_days ? $startedAt->clone()->addDays($plan->duration_days) : null;

        $subscription = UserSubscription::create([
            'user_id' => $userId,
            'subscription_plan_id' => $planId,
            'started_at' => $startedAt,
            'ends_at' => $endsAt,
            'status' => 'active',
            'amount_paid' => $plan->price,
            'auto_renew' => $autoRenew,
        ]);

        Invoice::create([
            'user_subscription_id' => $subscription->id,
            'invoice_number' => Invoice::generateInvoiceNumber(),
            'amount' => $plan->price,
            'tax' => 0,
            'total' => $plan->price,
            'currency' => $plan->currency,
            'status' => 'paid',
            'issued_date' => now(),
            'paid_date' => now(),
        ]);

        return $subscription->load(['user', 'plan']);
    }
}
