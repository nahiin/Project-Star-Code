<?php

namespace Database\Seeders;

use App\Models\Permission\Module;
use App\Models\Permission\Page;
use App\Models\Permission\Permission;
use App\Models\Permission\Role;
use App\Models\Permission\SubModule;
use App\Models\Permission\Usergroup;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\DB;

class ModulePermissionSeeder extends Seeder
{
    public function run(): void
    {
        // Truncate tables to start fresh
        DB::statement('SET FOREIGN_KEY_CHECKS=0;');
        Page::truncate();
        SubModule::truncate();
        Module::truncate();
        Role::truncate();
        Usergroup::truncate();
        DB::table('role_has_permissions')->truncate();
        DB::table('role_pages')->truncate();
        DB::table('usergroup_roles')->truncate();
        DB::table('user_usergroups')->truncate();
        DB::statement('SET FOREIGN_KEY_CHECKS=1;');

        // Create Roles
        $adminRole = Role::create(['name' => 'admin', 'guard_name' => 'web']);
        $userRole = Role::create(['name' => 'teacher', 'guard_name' => 'web']);
        $managePermissions = Permission::firstOrCreate(
            ['name' => 'permission.manage', 'guard_name' => 'api'],
            ['status' => true]
        );

        $adminRole->permissions()->syncWithoutDetaching([$managePermissions->id]);

        // 1. System Module
        $systemModule = Module::create([
            'name' => 'system',
            'display_name' => 'System',
            'icon' => 'cog',
            'sequence' => 1,
            'status' => true,
        ]);

        // 1.1 Role & Permissions SubModule
        $roleSubModule = SubModule::create([
            'module_id' => $systemModule->id,
            'name' => 'role.permissions',
            'display_name' => 'Roles & Permissions',
            'controller_name' => 'RolePermissionController',
            'default_method' => 'index',
            'icon' => 'shield',
            'sequence' => 1,
            'status' => true,
        ]);

        // Pages for Roles
        $this->createPage($systemModule->id, $roleSubModule->id, 'List Roles', 'index', Page::METHOD_GET);
        $this->createPage($systemModule->id, $roleSubModule->id, 'Create Role', 'store', Page::METHOD_POST);
        $this->createPage($systemModule->id, $roleSubModule->id, 'Update Permissions', 'update', Page::METHOD_POST);
        $this->createPage($systemModule->id, $roleSubModule->id, 'Role Permission Association', 'role-page-assosiations', Page::METHOD_GET);

        // 2. Education Module
        $sessionModule = Module::create([
            'name' => 'session',
            'display_name' => 'Session',
            'icon' => 'book',
            'sequence' => 2,
            'status' => true,
        ]);

        $sessionSubModule = SubModule::create([
            'module_id' => $sessionModule->id,
            'name' => 'session.management',
            'display_name' => 'Session Management',
            'controller_name' => 'SessionController',
            'default_method' => 'index',
            'icon' => 'book',
            'sequence' => 1,
            'status' => true,
        ]);

        $this->createPage($sessionModule->id, $sessionSubModule->id, 'List Sessions', 'index', Page::METHOD_GET);
        $this->createPage($sessionModule->id, $sessionSubModule->id, 'Session Details', 'show', Page::METHOD_GET);
        $this->createPage($sessionModule->id, $sessionSubModule->id, 'Create Session', 'store', Page::METHOD_POST);
        $this->createPage($sessionModule->id, $sessionSubModule->id, 'Update Session', 'update', Page::METHOD_PUT);
        $this->createPage($sessionModule->id, $sessionSubModule->id, 'Delete Session', 'destroy', Page::METHOD_DELETE);

        $classModule = Module::create([
            'name' => 'class',
            'display_name' => 'Class management',
            'icon' => 'chalkboard',
            'sequence' => 3,
            'status' => true,
        ]);

        // 2.1 Class Management
        $classSubModule = SubModule::create([
            'module_id' => $classModule->id,
            'name' => 'class.management',
            'display_name' => 'Class Management',
            'controller_name' => 'ClassController',
            'default_method' => 'index',
            'icon' => 'chalkboard',
            'sequence' => 1,
            'status' => true,
        ]);

        $this->createPage($classModule->id, $classSubModule->id, 'List Classes', 'index', Page::METHOD_GET);
        $this->createPage($classModule->id, $classSubModule->id, 'Class Details', 'show', Page::METHOD_GET);
        $this->createPage($classModule->id, $classSubModule->id, 'Create Class', 'store', Page::METHOD_POST);
        $this->createPage($classModule->id, $classSubModule->id, 'Update Class', 'update', Page::METHOD_PUT);
        $this->createPage($classModule->id, $classSubModule->id, 'Delete Class', 'destroy', Page::METHOD_DELETE);
        $this->createPage($classModule->id, $classSubModule->id, 'Assign Subjects', 'assignSubjects', Page::METHOD_POST);

        // 3. User Management Module
        $userManagementModule = Module::create([
            'name' => 'user_management',
            'display_name' => 'User management',
            'icon' => 'users',
            'sequence' => 4,
            'status' => true,
        ]);

        $userSubModule = SubModule::create([
            'module_id' => $userManagementModule->id,
            'name' => 'user.management',
            'display_name' => 'User Management',
            'controller_name' => 'UserController',
            'default_method' => 'index',
            'icon' => 'users',
            'sequence' => 1,
            'status' => true,
        ]);

        $this->createPage($userManagementModule->id, $userSubModule->id, 'List Users', 'index', Page::METHOD_GET);
        $this->createPage($userManagementModule->id, $userSubModule->id, 'Create User', 'store', Page::METHOD_POST);


        // Assign all to Admin
        $allPages = Page::all();
        $adminRole->pages()->sync($allPages->pluck('id'));

        // Assign read-only to User
        $readPages = Page::where('module_id', $classModule->id)
        ->whereNot('module_id', $systemModule->id)
        ->get();
        $userRole->pages()->sync($readPages->pluck('id'));

        // Create Usergroups
        $adminGroup = Usergroup::create(['group_name' => 'Administrators', 'status' => true]);
        $adminGroup->roles()->attach($adminRole->id);

        $userGroup = Usergroup::create(['group_name' => 'Teachers', 'status' => true]);
        $userGroup->roles()->attach($userRole->id);

        // Create Users
        $adminUser = User::firstOrCreate(
            ['email' => 'admin@gmail.com'],
            ['name' => 'Admin', 'password' => Hash::make('password')]
        );

        DB::table('user_usergroups')->insertOrIgnore([
            'user_id' => $adminUser->id,
            'usergroup_id' => $adminGroup->id
        ]);

         $normalUser = User::firstOrCreate(
            ['email' => 'teacher@gmail.com'],
            ['name' => 'Teacher', 'password' => Hash::make('password')]
        );
         DB::table('user_usergroups')->insertOrIgnore([
            'user_id' => $normalUser->id,
            'usergroup_id' => $userGroup->id
        ]);
    }

    private function createPage($moduleId, $subModuleId, $name, $method, $type)
    {
        return Page::create([
            'module_id' => $moduleId,
            'sub_module_id' => $subModuleId,
            'name' => $name,
            'method_name' => $method,
            'method_type' => $type,
            'status' => true
        ]);
    }
}
