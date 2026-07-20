<?php

namespace Database\Seeders;

use App\Models\Permission\Role;
use App\Models\Subscription\Invoice;
use App\Models\Subscription\SubscriptionPlan;
use App\Models\Subscription\UserSubscription;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class UserSubscriptionSeeder extends Seeder
{
    public function run(): void
    {
        $plans = SubscriptionPlan::all();

        if ($plans->isEmpty()) {
            $this->command?->warn('No subscription plans found. Run SubscriptionPlanSeeder first.');
            return;
        }

        $existingUsers = User::count();

        if ($existingUsers === 0) {
            $this->createUsersWithRoles();
            $this->command?->info('Users created with proper roles.');
        }

        $users = User::all();
        $createdCount = 0;

        foreach ($users as $user) {
            if ($user->subscriptions()->exists()) {
                continue;
            }

            $plan = $this->pickPlanForUser($user, $plans);

            $startedAt = now()->subDays(rand(10, 90));
            $durationDays = $plan->duration_days ?? 30;
            $endsAt = (clone $startedAt)->addDays($durationDays);
            $isActive = $startedAt->lte(now()) && $endsAt->gte(now());

            $statuses = ['active', 'active', 'active', 'canceled', 'expired'];
            $status = $isActive ? 'active' : $statuses[array_rand($statuses)];
            $now = now();

            if ($status === 'canceled') {
                $endsAt = $startedAt->copy()->addDays(rand(5, $durationDays - 5));
            }

            if ($status === 'expired' && $isActive) {
                $status = 'active';
            }

            $subscription = UserSubscription::create([
                'user_id' => $user->id,
                'subscription_plan_id' => $plan->id,
                'started_at' => $startedAt,
                'ends_at' => $status === 'expired' ? $startedAt->copy()->subDay() : $endsAt,
                'status' => $status,
                'transaction_id' => 'TXN-' . strtoupper(bin2hex(random_bytes(8))),
                'amount_paid' => $plan->price,
                'payment_method' => collect(['credit_card', 'paypal', 'bank_transfer', 'bKash'])->random(),
                'renewed_at' => $status === 'active' ? $now : null,
                'auto_renew' => $status === 'active' ? (bool) rand(0, 1) : false,
            ]);

            $this->createInvoicesForSubscription($subscription, $plan, $status);

            $createdCount++;
        }

        $this->command?->info("{$createdCount} subscriptions with invoices created successfully.");
    }

    private function createUsersWithRoles(): void
    {
        $roleNames = ['admin', 'teacher', 'user'];
        $roles = [];

        foreach ($roleNames as $name) {
            $roles[$name] = Role::firstOrCreate(
                ['name' => $name, 'guard_name' => 'api'],
                ['name' => $name, 'guard_name' => 'api']
            );
        }

        $usersData = [
            [
                'name' => 'Admin User',
                'email' => 'admin@gmail.com',
                'role' => 'admin',
            ],
            [
                'name' => 'Teacher User',
                'email' => 'teacher@gmail.com',
                'role' => 'teacher',
            ],
            [
                'name' => 'Regular User',
                'email' => 'user@gmail.com',
                'role' => 'user',
            ],
            [
                'name' => 'Sarah Ahmed',
                'email' => 'sarah@example.com',
                'role' => 'teacher',
            ],
            [
                'name' => 'John Mentor',
                'email' => 'john@example.com',
                'role' => 'teacher',
            ],
            [
                'name' => 'Emily Chen',
                'email' => 'emily@example.com',
                'role' => 'user',
            ],
            [
                'name' => 'Michael Brown',
                'email' => 'michael@example.com',
                'role' => 'user',
            ],
        ];

        foreach ($usersData as $data) {
            $user = User::firstOrCreate(
                ['email' => $data['email']],
                [
                    'name' => $data['name'],
                    'email' => $data['email'],
                    'password' => Hash::make('password'),
                    'status' => 'active',
                ]
            );

            if (isset($roles[$data['role']])) {
                $user->syncRoles([$roles[$data['role']]->id]);
            }
        }
    }

    private function pickPlanForUser(User $user, $plans): SubscriptionPlan
    {
        $roleNames = $user->roles->pluck('name');

        if ($roleNames->contains('admin')) {
            return $plans->where('slug', 'enterprise')->first() ?? $plans->last();
        }

        if ($roleNames->contains('teacher')) {
            return $plans->where('slug', 'professional')->first() ?? $plans->random();
        }

        return $plans->random();
    }

    private function createInvoicesForSubscription(UserSubscription $subscription, SubscriptionPlan $plan, string $status): void
    {
        $now = now();

        $invoiceData = [
            'user_subscription_id' => $subscription->id,
            'invoice_number' => Invoice::generateInvoiceNumber(),
            'amount' => $plan->price,
            'tax' => round($plan->price * 0.05, 2),
            'total' => round($plan->price * 1.05, 2),
            'currency' => $plan->currency,
            'status' => 'paid',
            'issued_date' => $subscription->started_at,
            'paid_date' => $subscription->started_at,
        ];

        Invoice::create($invoiceData);

        if ($status === 'active' && $subscription->auto_renew && $plan->duration_days) {
            $renewalDate = (clone $subscription->started_at)->addDays($plan->duration_days);

            if ($renewalDate->lte($now)) {
                Invoice::create([
                    'user_subscription_id' => $subscription->id,
                    'invoice_number' => Invoice::generateInvoiceNumber(),
                    'amount' => $plan->price,
                    'tax' => round($plan->price * 0.05, 2),
                    'total' => round($plan->price * 1.05, 2),
                    'currency' => $plan->currency,
                    'status' => 'paid',
                    'issued_date' => $renewalDate,
                    'paid_date' => $renewalDate,
                ]);
            }
        }
    }
}
