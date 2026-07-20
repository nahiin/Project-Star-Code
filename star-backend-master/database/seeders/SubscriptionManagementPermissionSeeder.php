<?php

namespace Database\Seeders;

use App\Models\Permission\Module;
use App\Models\Permission\Page;
use App\Models\Permission\Permission;
use App\Models\Permission\Role;
use App\Models\Permission\SubModule;
use Illuminate\Database\Seeder;

class SubscriptionManagementPermissionSeeder extends Seeder
{
    public function run(): void
    {
        $adminRole = Role::where('name', 'admin')->first();
        $teacherRole = Role::where('name', 'teacher')->first();

        // Subscription Plans Module
        $plansModule = Module::updateOrCreate(
            ['name' => 'subscription_plans'],
            [
                'display_name' => 'Subscription Plans',
                'icon' => 'credit-card',
                'sequence' => 8,
                'status' => true,
            ]
        );

        $plansSubModule = SubModule::updateOrCreate(
            [
                'module_id' => $plansModule->id,
                'name' => 'subscription_plans.management',
            ],
            [
                'display_name' => 'Plan Management',
                'controller_name' => 'SubscriptionPlanController',
                'default_method' => 'index',
                'icon' => 'credit-card',
                'sequence' => 1,
                'status' => true,
            ]
        );

        $planPages = collect([
            $this->createPage($plansModule->id, $plansSubModule->id, 'List Plans', 'index', Page::METHOD_GET),
            $this->createPage($plansModule->id, $plansSubModule->id, 'Plan Details', 'show', Page::METHOD_GET),
            $this->createPage($plansModule->id, $plansSubModule->id, 'Create Plan', 'store', Page::METHOD_POST),
            $this->createPage($plansModule->id, $plansSubModule->id, 'Update Plan', 'update', Page::METHOD_PUT),
            $this->createPage($plansModule->id, $plansSubModule->id, 'Delete Plan', 'destroy', Page::METHOD_DELETE),
        ]);

        $planPermissions = collect([
            'subscription_plans.index',
            'subscription_plans.show',
            'subscription_plans.store',
            'subscription_plans.update',
            'subscription_plans.destroy',
        ])->map(fn (string $permission) => Permission::firstOrCreate(
            ['name' => $permission, 'guard_name' => 'api'],
            ['status' => true]
        ));

        // User Subscriptions Module
        $subscriptionsModule = Module::updateOrCreate(
            ['name' => 'user_subscriptions'],
            [
                'display_name' => 'Subscriptions',
                'icon' => 'calendar-check',
                'sequence' => 9,
                'status' => true,
            ]
        );

        $subscriptionsSubModule = SubModule::updateOrCreate(
            [
                'module_id' => $subscriptionsModule->id,
                'name' => 'user_subscriptions.management',
            ],
            [
                'display_name' => 'Subscription Management',
                'controller_name' => 'UserSubscriptionController',
                'default_method' => 'index',
                'icon' => 'calendar-check',
                'sequence' => 1,
                'status' => true,
            ]
        );

        $subscriptionPages = collect([
            $this->createPage($subscriptionsModule->id, $subscriptionsSubModule->id, 'List Subscriptions', 'index', Page::METHOD_GET),
            $this->createPage($subscriptionsModule->id, $subscriptionsSubModule->id, 'Subscribe User', 'subscribe', Page::METHOD_POST),
            $this->createPage($subscriptionsModule->id, $subscriptionsSubModule->id, 'Cancel Subscription', 'cancel', Page::METHOD_POST),
            $this->createPage($subscriptionsModule->id, $subscriptionsSubModule->id, 'Renew Subscription', 'renew', Page::METHOD_POST),
            $this->createPage($subscriptionsModule->id, $subscriptionsSubModule->id, 'Upgrade Subscription', 'upgrade', Page::METHOD_POST),
            $this->createPage($subscriptionsModule->id, $subscriptionsSubModule->id, 'Bulk Action', 'bulkAction', Page::METHOD_POST),
            $this->createPage($subscriptionsModule->id, $subscriptionsSubModule->id, 'Export Subscriptions', 'export', Page::METHOD_GET),
        ]);

        $subscriptionPermissions = collect([
            'user_subscriptions.index',
            'user_subscriptions.subscribe',
            'user_subscriptions.cancel',
            'user_subscriptions.renew',
            'user_subscriptions.upgrade',
            'user_subscriptions.bulkAction',
            'user_subscriptions.export',
        ])->map(fn (string $permission) => Permission::firstOrCreate(
            ['name' => $permission, 'guard_name' => 'api'],
            ['status' => true]
        ));

        // Invoices Module
        $invoicesModule = Module::updateOrCreate(
            ['name' => 'invoices'],
            [
                'display_name' => 'Invoices',
                'icon' => 'receipt',
                'sequence' => 10,
                'status' => true,
            ]
        );

        $invoicesSubModule = SubModule::updateOrCreate(
            [
                'module_id' => $invoicesModule->id,
                'name' => 'invoices.management',
            ],
            [
                'display_name' => 'Invoice Management',
                'controller_name' => 'InvoiceController',
                'default_method' => 'index',
                'icon' => 'receipt',
                'sequence' => 1,
                'status' => true,
            ]
        );

        $invoicePages = collect([
            $this->createPage($invoicesModule->id, $invoicesSubModule->id, 'List Invoices', 'index', Page::METHOD_GET),
            $this->createPage($invoicesModule->id, $invoicesSubModule->id, 'Invoice Details', 'show', Page::METHOD_GET),
            $this->createPage($invoicesModule->id, $invoicesSubModule->id, 'Mark Paid', 'markAsPaid', Page::METHOD_POST),
            $this->createPage($invoicesModule->id, $invoicesSubModule->id, 'Mark Failed', 'markAsFailed', Page::METHOD_POST),
            $this->createPage($invoicesModule->id, $invoicesSubModule->id, 'Refund', 'refund', Page::METHOD_POST),
            $this->createPage($invoicesModule->id, $invoicesSubModule->id, 'Export Invoices', 'export', Page::METHOD_GET),
            $this->createPage($invoicesModule->id, $invoicesSubModule->id, 'Invoice Statistics', 'statistics', Page::METHOD_GET),
        ]);

        $invoicePermissions = collect([
            'invoices.index',
            'invoices.show',
            'invoices.markAsPaid',
            'invoices.markAsFailed',
            'invoices.refund',
            'invoices.export',
            'invoices.statistics',
        ])->map(fn (string $permission) => Permission::firstOrCreate(
            ['name' => $permission, 'guard_name' => 'api'],
            ['status' => true]
        ));

        // User Management extended pages (profile, logs, email, bulk status, export)
        $userSubModule = SubModule::updateOrCreate(
            [
                'module_id' => Module::where('name', 'user_management')->value('id'),
                'name' => 'user.management',
            ],
            [
                'display_name' => 'User Management',
                'controller_name' => 'UserController',
                'default_method' => 'index',
                'icon' => 'users',
                'sequence' => 1,
                'status' => true,
            ]
        );

        $userPages = collect([
            $this->createPage($userSubModule->module_id, $userSubModule->id, 'User Profile', 'profile', Page::METHOD_GET),
            $this->createPage($userSubModule->module_id, $userSubModule->id, 'Update User', 'update', Page::METHOD_PUT),
            $this->createPage($userSubModule->module_id, $userSubModule->id, 'Toggle Status', 'toggleStatus', Page::METHOD_POST),
            $this->createPage($userSubModule->module_id, $userSubModule->id, 'Bulk Toggle Status', 'bulkToggleStatus', Page::METHOD_POST),
            $this->createPage($userSubModule->module_id, $userSubModule->id, 'Export Users', 'export', Page::METHOD_GET),
            $this->createPage($userSubModule->module_id, $userSubModule->id, 'Access Logs', 'accessLogs', Page::METHOD_GET),
            $this->createPage($userSubModule->module_id, $userSubModule->id, 'Activity Logs', 'activityLogs', Page::METHOD_GET),
            $this->createPage($userSubModule->module_id, $userSubModule->id, 'Send Email', 'sendEmail', Page::METHOD_POST),
        ]);

        $userPermissions = collect([
            'users.profile',
            'users.update',
            'users.toggleStatus',
            'users.bulkToggleStatus',
            'users.export',
            'users.accessLogs',
            'users.activityLogs',
            'users.sendEmail',
        ])->map(fn (string $permission) => Permission::firstOrCreate(
            ['name' => $permission, 'guard_name' => 'api'],
            ['status' => true]
        ));

        if ($adminRole) {
            $adminRole->pages()->syncWithoutDetaching(
                $planPages->merge($subscriptionPages)->merge($invoicePages)->merge($userPages)->pluck('id')
            );
            $adminRole->permissions()->syncWithoutDetaching(
                $planPermissions->merge($subscriptionPermissions)->merge($invoicePermissions)->merge($userPermissions)->pluck('id')
            );
        }

        if ($teacherRole) {
            // Teachers get read-only + limited subscription/invoice access
            $teacherPages = $planPages->filter(fn ($p) => in_array($p->method_name, ['index', 'show']))
                ->merge(
                    $invoicePages->filter(fn ($p) => in_array($p->method_name, ['index', 'show', 'statistics']))
                )
                ->merge(
                    $subscriptionPages->filter(fn ($p) => in_array($p->method_name, ['index', 'subscribe']))
                )
                ->merge(
                    $userPages->filter(fn ($p) => in_array($p->method_name, ['profile']))
                );

            $teacherRole->pages()->syncWithoutDetaching($teacherPages->pluck('id'));

            $teacherPerms = $planPermissions->filter(fn ($p) => in_array($p->name, ['subscription_plans.index', 'subscription_plans.show']))
                ->merge(
                    $invoicePermissions->filter(fn ($p) => in_array($p->name, ['invoices.index', 'invoices.show', 'invoices.statistics']))
                )
                ->merge(
                    $subscriptionPermissions->filter(fn ($p) => in_array($p->name, ['user_subscriptions.index']))
                );

            $teacherRole->permissions()->syncWithoutDetaching($teacherPerms->pluck('id'));
        }
    }

    private function createPage($moduleId, $subModuleId, $name, $method, $type)
    {
        return Page::updateOrCreate(
            [
                'module_id' => $moduleId,
                'sub_module_id' => $subModuleId,
                'method_name' => $method,
            ],
            [
                'name' => $name,
                'method_type' => $type,
                'status' => true,
            ]
        );
    }
}
