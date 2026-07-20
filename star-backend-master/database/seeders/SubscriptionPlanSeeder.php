<?php

namespace Database\Seeders;

use App\Models\Subscription\SubscriptionPlan;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class SubscriptionPlanSeeder extends Seeder
{
    public function run(): void
    {
        // Basic Plan
        DB::statement('SET FOREIGN_KEY_CHECKS=0;');
        SubscriptionPlan::truncate();
        DB::statement('SET FOREIGN_KEY_CHECKS=1;');
        $basicPlan = SubscriptionPlan::create([
            'name' => 'Basic',
            'slug' => 'basic',
            'description' => 'Perfect for getting started with class management',
            'price' => 9.99,
            'currency' => 'USD',
            'billing_cycle' => 'monthly',
            'duration_days' => 30,
            'max_classes' => 5,
            'max_sessions' => 50,
            'max_subjects' => 20,
            'max_users' => 50,
            'sequence' => 1,
            'is_popular' => false,
            'is_active' => true,
        ]);

        $basicPlan->features()->createMany([
            [
                'feature_name' => 'Class Management',
                'description' => 'Create and manage up to 5 classes',
                'is_available' => true,
                'limit_type' => 'limited',
                'limit_value' => 5,
            ],
            [
                'feature_name' => 'Session Scheduling',
                'description' => 'Schedule up to 50 sessions',
                'is_available' => true,
                'limit_type' => 'limited',
                'limit_value' => 50,
            ],
            [
                'feature_name' => 'Subject Management',
                'description' => 'Manage up to 20 subjects',
                'is_available' => true,
                'limit_type' => 'limited',
                'limit_value' => 20,
            ],
            [
                'feature_name' => 'Email Support',
                'description' => 'Community email support',
                'is_available' => true,
                'limit_type' => 'unlimited',
            ],
        ]);

        // Professional Plan
        $proPlan = SubscriptionPlan::create([
            'name' => 'Professional',
            'slug' => 'professional',
            'description' => 'For growing educational institutions',
            'price' => 29.99,
            'currency' => 'USD',
            'billing_cycle' => 'monthly',
            'duration_days' => 30,
            'max_classes' => 25,
            'max_sessions' => 500,
            'max_subjects' => 100,
            'max_users' => 200,
            'sequence' => 2,
            'is_popular' => true,
            'is_active' => true,
        ]);

        $proPlan->features()->createMany([
            [
                'feature_name' => 'Class Management',
                'description' => 'Create and manage up to 25 classes',
                'is_available' => true,
                'limit_type' => 'limited',
                'limit_value' => 25,
            ],
            [
                'feature_name' => 'Session Scheduling',
                'description' => 'Schedule up to 500 sessions',
                'is_available' => true,
                'limit_type' => 'limited',
                'limit_value' => 500,
            ],
            [
                'feature_name' => 'Subject Management',
                'description' => 'Manage up to 100 subjects',
                'is_available' => true,
                'limit_type' => 'limited',
                'limit_value' => 100,
            ],
            [
                'feature_name' => 'Priority Email Support',
                'description' => '24/7 priority email support',
                'is_available' => true,
                'limit_type' => 'unlimited',
            ],
            [
                'feature_name' => 'Advanced Analytics',
                'description' => 'Detailed reports and analytics',
                'is_available' => true,
                'limit_type' => 'unlimited',
            ],
            [
                'feature_name' => 'API Access',
                'description' => 'Full API access for integrations',
                'is_available' => true,
                'limit_type' => 'unlimited',
            ],
        ]);

        // Enterprise Plan
        $enterprisePlan = SubscriptionPlan::create([
            'name' => 'Enterprise',
            'slug' => 'enterprise',
            'description' => 'For large educational organizations',
            'price' => 99.99,
            'currency' => 'USD',
            'billing_cycle' => 'monthly',
            'duration_days' => 30,
            'max_classes' => null,
            'max_sessions' => null,
            'max_subjects' => null,
            'max_users' => null,
            'sequence' => 3,
            'is_popular' => false,
            'is_active' => true,
        ]);

        $enterprisePlan->features()->createMany([
            [
                'feature_name' => 'Unlimited Classes',
                'description' => 'Create and manage unlimited classes',
                'is_available' => true,
                'limit_type' => 'unlimited',
            ],
            [
                'feature_name' => 'Unlimited Sessions',
                'description' => 'Schedule unlimited sessions',
                'is_available' => true,
                'limit_type' => 'unlimited',
            ],
            [
                'feature_name' => 'Unlimited Subjects',
                'description' => 'Manage unlimited subjects',
                'is_available' => true,
                'limit_type' => 'unlimited',
            ],
            [
                'feature_name' => 'Unlimited Users',
                'description' => 'Add unlimited users',
                'is_available' => true,
                'limit_type' => 'unlimited',
            ],
            [
                'feature_name' => '24/7 Phone Support',
                'description' => 'Dedicated phone support',
                'is_available' => true,
                'limit_type' => 'unlimited',
            ],
            [
                'feature_name' => 'Advanced Analytics',
                'description' => 'Detailed reports and analytics',
                'is_available' => true,
                'limit_type' => 'unlimited',
            ],
            [
                'feature_name' => 'Full API Access',
                'description' => 'Full API access with priority support',
                'is_available' => true,
                'limit_type' => 'unlimited',
            ],
            [
                'feature_name' => 'Custom Integrations',
                'description' => 'Custom integrations available',
                'is_available' => true,
                'limit_type' => 'unlimited',
            ],
            [
                'feature_name' => 'Dedicated Account Manager',
                'description' => 'Personal account manager',
                'is_available' => true,
                'limit_type' => 'unlimited',
            ],
        ]);
    }
}
