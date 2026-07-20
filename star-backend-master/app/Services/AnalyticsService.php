<?php

namespace App\Services;

use App\Models\Subscription\Invoice;
use App\Models\Subscription\UserSubscription;
use App\Models\User;
use Carbon\Carbon;
use Illuminate\Support\Facades\DB;

class AnalyticsService
{
    public function overview(): array
    {
        $now = now();
        $monthStart = $now->copy()->startOfMonth();

        $totalUsers = User::count();
        $activeUsers = User::where('status', 'active')->count();
        $activeSubscriptions = UserSubscription::where('status', 'active')
            ->where(fn ($q) => $q->whereNull('ends_at')->orWhere('ends_at', '>', $now))
            ->count();

        $monthlyRevenue = Invoice::where('status', 'paid')
            ->whereDate('paid_date', '>=', $monthStart)
            ->sum('total');

        $totalRevenue = Invoice::where('status', 'paid')->sum('total');

        $usersGrowth = $this->growthRate(User::class, 'created_at');
        $revenueGrowth = $this->invoiceGrowth();

        return [
            'total_users' => $totalUsers,
            'active_users' => $activeUsers,
            'active_subscriptions' => $activeSubscriptions,
            'monthly_revenue' => (float) $monthlyRevenue,
            'total_revenue' => (float) $totalRevenue,
            'users_growth' => $usersGrowth,
            'revenue_growth' => $revenueGrowth,
        ];
    }

    public function revenueChart(string $period = 'monthly'): array
    {
        $months = collect();
        $now = now();

        for ($i = 5; $i >= 0; $i--) {
            $date = $now->copy()->subMonths($i);
            $months->push([
                'label' => $date->format('M Y'),
                'month' => $date->month,
                'year' => $date->year,
            ]);
        }

        $revenue = $months->map(function ($m) {
            $total = Invoice::where('status', 'paid')
                ->whereMonth('paid_date', $m['month'])
                ->whereYear('paid_date', $m['year'])
                ->sum('total');

            return [
                'period' => $m['label'],
                'revenue' => (float) $total,
            ];
        });

        return [
            'title' => 'Revenue',
            'type' => 'bar',
            'unit' => 'BDT',
            'data' => $revenue,
        ];
    }

    public function subscriptionDistribution(): array
    {
        $statuses = ['active', 'canceled', 'expired', 'pending', 'suspended'];
        $distribution = collect($statuses)->map(fn ($s) => [
            'status' => $s,
            'count' => UserSubscription::where('status', $s)->count(),
        ]);

        return [
            'title' => 'Subscription Distribution',
            'type' => 'pie',
            'data' => $distribution,
        ];
    }

    public function userGrowth(): array
    {
        $months = collect();
        $now = now();

        for ($i = 5; $i >= 0; $i--) {
            $date = $now->copy()->subMonths($i);
            $start = $date->copy()->startOfMonth();
            $end = $date->copy()->endOfMonth();

            $months->push([
                'period' => $date->format('M Y'),
                'count' => User::whereBetween('created_at', [$start, $end])->count(),
            ]);
        }

        return [
            'title' => 'User Growth',
            'type' => 'line',
            'data' => $months,
        ];
    }

    public function invoiceStats(): array
    {
        return [
            'total_invoices' => Invoice::count(),
            'total_revenue' => (float) Invoice::where('status', 'paid')->sum('total'),
            'pending_amount' => (float) Invoice::where('status', 'pending')->sum('total'),
            'refunded_amount' => (float) Invoice::where('status', 'refunded')->sum('total'),
            'by_status' => Invoice::selectRaw('status, COUNT(*) as count, SUM(total) as amount')
                ->groupBy('status')
                ->get()
                ->keyBy('status'),
        ];
    }

    private function growthRate(string $modelClass, string $dateColumn): float
    {
        $currentPeriod = now()->subMonth();
        $previousPeriod = now()->subMonths(2);

        $current = $modelClass::where($dateColumn, '>=', $currentPeriod)->count();
        $previous = $modelClass::whereBetween($dateColumn, [$previousPeriod, $currentPeriod])->count();

        if ($previous === 0) {
            return $current > 0 ? 100 : 0;
        }

        return round((($current - $previous) / $previous) * 100, 1);
    }

    private function invoiceGrowth(): float
    {
        $currentPeriod = now()->subMonth();
        $previousPeriod = now()->subMonths(2);

        $current = Invoice::where('status', 'paid')
            ->where('paid_date', '>=', $currentPeriod)
            ->sum('total');

        $previous = Invoice::where('status', 'paid')
            ->whereBetween('paid_date', [$previousPeriod, $currentPeriod])
            ->sum('total');

        if ($previous == 0) {
            return $current > 0 ? 100 : 0;
        }

        return round((($current - $previous) / $previous) * 100, 1);
    }
}
