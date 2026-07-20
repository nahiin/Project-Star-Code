<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Services\AnalyticsService;
use Illuminate\Http\JsonResponse;
use Dedoc\Scramble\Attributes\Response as ScrambleResponse;

class DashboardController extends Controller
{
    public function __construct(private readonly AnalyticsService $analyticsService) {}

    #[ScrambleResponse(status: 200, description: 'Dashboard overview with metrics, charts, and invoice stats')]
    public function index(): JsonResponse
    {
        $overview = $this->analyticsService->overview();
        $revenueChart = $this->analyticsService->revenueChart();
        $subscriptionDist = $this->analyticsService->subscriptionDistribution();
        $userGrowth = $this->analyticsService->userGrowth();
        $invoiceStats = $this->analyticsService->invoiceStats();

        $user = auth()->user();
        $hour = now()->hour;
        $greeting = $hour < 12 ? 'Good Morning' : ($hour < 18 ? 'Good Afternoon' : 'Good Evening');

        $lastLogin = $user->last_login_at
            ? $user->last_login_at->diffForHumans()
            : 'First login';

        $activeSubscriptions = $overview['active_subscriptions'];
        $totalSubscriptions = \App\Models\Subscription\UserSubscription::count();
        $subscriptionGrowth = $totalSubscriptions > 0
            ? round((($activeSubscriptions - ($totalSubscriptions - $activeSubscriptions)) / max($totalSubscriptions - $activeSubscriptions, 1)) * 100, 1)
            : 0;
        $subscriptionGrowthStr = ($subscriptionGrowth >= 0 ? '+' : '') . $subscriptionGrowth . '%';

        $totalUsers = $overview['total_users'];
        $activeUsers = $overview['active_users'];
        $engagementRate = $totalUsers > 0
            ? round(($activeUsers / $totalUsers) * 100, 1)
            : 0;
        $engagementGrowth = $overview['users_growth'];
        $engagementGrowthStr = ($engagementGrowth >= 0 ? '+' : '') . $engagementGrowth . '%';

        return response()->json([
            'greeting' => [
                'title' => $greeting . '!',
                'date' => now()->format('l, F j, Y'),
                'status_title' => 'Everything looks great!',
                'status_message' => 'You have full access to all premium features and settings.',
                'last_login' => $lastLogin,
            ],
            'metrics' => [
                [
                    'key' => 'users',
                    'label' => 'Total Users',
                    'value' => number_format($overview['total_users']),
                    'growth' => ($overview['users_growth'] >= 0 ? '+' : '') . $overview['users_growth'] . '%',
                    'icon' => 'user',
                    'color' => '#f0c36d',
                ],
                [
                    'key' => 'subscriptions',
                    'label' => 'Active Subscriptions',
                    'value' => number_format($overview['active_subscriptions']),
                    'growth' => $subscriptionGrowthStr,
                    'icon' => 'appstore',
                    'color' => '#e5d8a6',
                ],
                [
                    'key' => 'revenue',
                    'label' => 'Revenue This Month',
                    'value' => 'BDT ' . number_format($overview['monthly_revenue']),
                    'growth' => ($overview['revenue_growth'] >= 0 ? '+' : '') . $overview['revenue_growth'] . '%',
                    'icon' => 'line-chart',
                    'color' => '#f0a978',
                ],
                [
                    'key' => 'engagement',
                    'label' => 'Platform Engagement',
                    'value' => $engagementRate . '%',
                    'growth' => $engagementGrowthStr,
                    'icon' => 'bar-chart',
                    'color' => '#84c8f8',
                ],
            ],
            'charts' => [
                'revenue' => $revenueChart,
                'user_growth' => $userGrowth,
                'subscription_distribution' => $subscriptionDist,
            ],
            'invoice_stats' => $invoiceStats,
        ]);
    }
}
