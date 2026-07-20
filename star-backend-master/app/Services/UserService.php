<?php

namespace App\Services;

use App\Models\Permission\Role;
use App\Models\Subscription\UserSubscription;
use App\Models\User;
use App\Models\UserAccessLog;
use App\Models\UserActivityLog;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;

class UserService
{
    public function listUsers(Request $request)
    {
        $query = User::with('roles');

        if ($request->filled('role')) {
            $query->byRole($request->role);
        }

        if ($request->filled('status')) {
            $query->byStatus($request->status);
        }

        if ($request->filled('subscription_status')) {
            $query->whereHas('subscriptions', fn ($q) => $q->where('status', $request->subscription_status));
        }

        if ($request->filled('search')) {
            $search = $request->search;
            $query->where(function ($q) use ($search) {
                $q->where('name', 'like', "%{$search}%")
                  ->orWhere('email', 'like', "%{$search}%");
            });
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

    public function createUser(array $data): User
    {
        $user = User::create([
            'name' => $data['name'],
            'email' => $data['email'],
            'password' => Hash::make($data['password']),
            'status' => $data['status'] ?? 'active',
        ]);

        if (!empty($data['role_id'])) {
            $role = Role::find($data['role_id']);
            if ($role) {
                $user->assignRole($role);
            }
        }

        return $user->load('roles');
    }

    public function createUserWithSubscription(array $data): User
    {
        $user = $this->createUser($data);

        if (!empty($data['subscription_plan_id'])) {
            $plan = \App\Models\Subscription\SubscriptionPlan::find($data['subscription_plan_id']);
            if ($plan) {
                $startedAt = now();
                $endsAt = $plan->duration_days ? $startedAt->clone()->addDays($plan->duration_days) : null;

                $user->subscriptions()->create([
                    'subscription_plan_id' => $plan->id,
                    'started_at' => $startedAt,
                    'ends_at' => $endsAt,
                    'status' => 'active',
                    'amount_paid' => $plan->price,
                    'auto_renew' => filter_var($data['auto_renew'] ?? true, FILTER_VALIDATE_BOOLEAN),
                ]);
            }
        }

        return $user->load('roles', 'subscriptions.plan');
    }

    public function toggleStatus(User $user, string $status): User
    {
        $user->update([
            'status' => $status,
            'status_updated_at' => now(),
        ]);

        return $user;
    }

    public function bulkToggleStatus(array $userIds, string $status): int
    {
        return User::whereIn('id', $userIds)->update([
            'status' => $status,
            'status_updated_at' => now(),
        ]);
    }

    public function logAccess(User $user, string $action, ?string $description = null): void
    {
        UserAccessLog::create([
            'user_id' => $user->id,
            'ip_address' => request()->ip(),
            'user_agent' => request()->userAgent(),
            'action' => $action,
            'description' => $description,
            'accessed_at' => now(),
        ]);
    }

    public function logActivity(User $user, string $type, string $description, ?array $metadata = null): void
    {
        UserActivityLog::create([
            'user_id' => $user->id,
            'type' => $type,
            'description' => $description,
            'metadata' => $metadata,
        ]);
    }

    public function getProfile(User $user): User
    {
        return $user->load([
            'roles',
            'subscriptions.plan',
            'subscriptions.invoices',
            'accessLogs' => fn ($q) => $q->latest('accessed_at')->limit(20),
            'activityLogs' => fn ($q) => $q->latest()->limit(20),
        ]);
    }

    public function getActiveSubscriptionsByUser(): \Illuminate\Support\Collection
    {
        return User::with([
            'subscriptions' => fn ($q) => $q->where('status', 'active')
                ->where(fn ($q) => $q->whereNull('ends_at')->orWhere('ends_at', '>', now()))
                ->with(['plan.features', 'invoices']),
            'roles',
        ])->whereHas('subscriptions', fn ($q) => $q->where('status', 'active')
            ->where(fn ($q) => $q->whereNull('ends_at')->orWhere('ends_at', '>', now())))
        ->get()
        ->map(fn ($user) => [
            'user' => [
                'id' => $user->id,
                'name' => $user->name,
                'email' => $user->email,
                'status' => $user->status,
                'last_login_at' => $user->last_login_at?->toISOString(),
                'roles' => $user->roles->pluck('name'),
                'created_at' => $user->created_at?->toISOString(),
            ],
            'subscriptions' => $user->subscriptions->map(fn ($sub) => [
                'id' => $sub->id,
                'status' => $sub->status,
                'started_at' => $sub->started_at?->toISOString(),
                'ends_at' => $sub->ends_at?->toISOString(),
                'amount_paid' => $sub->amount_paid,
                'auto_renew' => $sub->auto_renew,
                'payment_method' => $sub->payment_method,
                'transaction_id' => $sub->transaction_id,
                'renewed_at' => $sub->renewed_at?->toISOString(),
                'created_at' => $sub->created_at?->toISOString(),
                'plan' => $sub->plan ? [
                    'id' => $sub->plan->id,
                    'name' => $sub->plan->name,
                    'slug' => $sub->plan->slug,
                    'description' => $sub->plan->description,
                    'price' => $sub->plan->price,
                    'currency' => $sub->plan->currency,
                    'billing_cycle' => $sub->plan->billing_cycle,
                    'duration_days' => $sub->plan->duration_days,
                    'max_classes' => $sub->plan->max_classes,
                    'max_sessions' => $sub->plan->max_sessions,
                    'max_subjects' => $sub->plan->max_subjects,
                    'max_users' => $sub->plan->max_users,
                    'is_popular' => $sub->plan->is_popular,
                    'features' => $sub->plan->features->map(fn ($f) => [
                        'id' => $f->id,
                        'feature_name' => $f->feature_name,
                        'description' => $f->description,
                        'is_available' => $f->is_available,
                        'limit_type' => $f->limit_type,
                        'limit_value' => $f->limit_value,
                    ]),
                ] : null,
                'invoices' => $sub->invoices->map(fn ($inv) => [
                    'id' => $inv->id,
                    'invoice_number' => $inv->invoice_number,
                    'amount' => $inv->amount,
                    'tax' => $inv->tax,
                    'total' => $inv->total,
                    'currency' => $inv->currency,
                    'status' => $inv->status,
                    'issued_date' => $inv->issued_date?->toISOString(),
                    'paid_date' => $inv->paid_date?->toISOString(),
                ]),
            ]),
        ]);
    }

    public function activeSubscriberCount(): array
    {
        $active = UserSubscription::where('status', 'active')
            ->where(fn ($q) => $q->whereNull('ends_at')->orWhere('ends_at', '>', now()))
            ->count();

        $total = User::count();

        return [
            'active_subscribers' => $active,
            'total_users' => $total,
            'inactive_users' => User::where('status', 'inactive')->count(),
        ];
    }
}
