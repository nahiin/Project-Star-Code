<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class DatabaseSeeder extends Seeder
{
    use WithoutModelEvents;

    public function run(): void
    {
        $this->call([
            ModulePermissionSeeder::class,
            SubjectPermissionSeeder::class,
            ContentManagementPermissionSeeder::class,
            SubscriptionManagementPermissionSeeder::class,
            SubscriptionPlanSeeder::class,
            UserSubscriptionSeeder::class,
            TopicContentSeeder::class,
        ]);
    }
}
