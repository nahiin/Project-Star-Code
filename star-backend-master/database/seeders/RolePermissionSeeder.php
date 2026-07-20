<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\Permission\Permission;
use App\Models\Permission\Role;
use App\Models\User;
use Illuminate\Support\Facades\Hash;

class RolePermissionSeeder extends Seeder
{
    public function run(): void
{
        // Create permissions
        $permissions = [
            'class.index',
            'class.show',
            'class.store',
            'class.update',
            'class.destroy',
            'permission.manage',
        ];

        foreach ($permissions as $permission) {
            Permission::firstOrCreate(
                ['name' => $permission, 'guard_name' => 'api'],
                ['status' => true]
            );
        }

        // Create roles for api guard
        $adminRoleApi = Role::firstOrCreate(['name' => 'admin', 'guard_name' => 'api']);
        $teacherRoleApi = Role::firstOrCreate(['name' => 'teacher', 'guard_name' => 'api']);
        $userRoleApi = Role::firstOrCreate(['name' => 'user', 'guard_name' => 'api']);

        // Assign permissions to roles without package APIs
        $adminRoleApi->permissions()->sync(Permission::where('guard_name', 'api')->pluck('id'));
        $teacherRoleApi->permissions()->sync(
            Permission::where('guard_name', 'api')->whereIn('name', ['class.index', 'class.show', 'class.store', 'class.update'])->pluck('id')
        );
        $userRoleApi->permissions()->sync(
            Permission::where('guard_name', 'api')->whereIn('name', ['class.index', 'class.show'])->pluck('id')
        );

        // Create or update admin user
        $admin = User::firstOrCreate(
            ['email' => 'admin@gmail.com'],
            [
                'name' => 'Admin User',
                'password' => Hash::make('password'),
            ]
        );
        $admin->syncRoles([$adminRoleApi]);

        // Create or update teacher user
        $teacher = User::firstOrCreate(
            ['email' => 'teacher@gmail.com'],
            [
                'name' => 'Teacher User',
                'password' => Hash::make('password'),
            ]
        );
        $teacher->syncRoles([$teacherRoleApi]);

        // Create or update regular user
        $user = User::firstOrCreate(
            ['email' => 'user@gmail.com'],
            [
                'name' => 'Regular User',
                'password' => Hash::make('password'),
            ]
        );
        $user->syncRoles([$userRoleApi]);
    }
}
