<?php

namespace Database\Seeders;

use App\Models\Permission\Module;
use App\Models\Permission\Page;
use App\Models\Permission\Permission;
use App\Models\Permission\Role;
use App\Models\Permission\SubModule;
use Illuminate\Database\Seeder;

class SubjectPermissionSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        // 3. Subjects Module
        $subjectsModule = Module::updateOrCreate(
            ['name' => 'subjects'],
            [
                'display_name' => 'Subjects',
                'icon' => 'book-open',
                'sequence' => 4,
                'status' => true,
            ]
        );

        // 3.1 Subject Management SubModule
        $subjectsSubModule = SubModule::updateOrCreate(
            [
                'module_id' => $subjectsModule->id,
                'name' => 'subject.management',
            ],
            [
                'display_name' => 'Subject Management',
                'controller_name' => 'SubjectController',
                'default_method' => 'index',
                'icon' => 'book-open',
                'sequence' => 1,
                'status' => true,
            ]
        );

        $adminRole = Role::where('name', 'admin')->first();
        $userRole = Role::where('name', 'teacher')->first();

        // Pages for Subjects
        $subjectPages = collect([
            $this->createPage($subjectsModule->id, $subjectsSubModule->id, 'List Subjects', 'index', Page::METHOD_GET),
            $this->createPage($subjectsModule->id, $subjectsSubModule->id, 'Subject Details', 'show', Page::METHOD_GET),
            $this->createPage($subjectsModule->id, $subjectsSubModule->id, 'Create Subject', 'store', Page::METHOD_POST),
            $this->createPage($subjectsModule->id, $subjectsSubModule->id, 'Update Subject', 'update', Page::METHOD_PUT),
            $this->createPage($subjectsModule->id, $subjectsSubModule->id, 'Delete Subject', 'destroy', Page::METHOD_DELETE),
        ]);

        // Frontend-managed permissions for the latest middleware flow.
        $subjectPermissions = collect([
            'subject.index',
            'subject.show',
            'subject.store',
            'subject.update',
            'subject.destroy',
        ])->map(fn (string $permission) => Permission::firstOrCreate(
            ['name' => $permission, 'guard_name' => 'api'],
            ['status' => true]
        ));

        if (! $adminRole || ! $userRole) {
            return;
        }

        // Assign all subject page permissions to Admin and Teacher for backward compatibility.
        $adminRole->pages()->syncWithoutDetaching($subjectPages->pluck('id'));
        $userRole->pages()->syncWithoutDetaching($subjectPages->pluck('id'));

        // Assign all subject dynamic permissions to Admin and Teacher.
        $adminRole->permissions()->syncWithoutDetaching($subjectPermissions->pluck('id'));
        $userRole->permissions()->syncWithoutDetaching($subjectPermissions->pluck('id'));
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
