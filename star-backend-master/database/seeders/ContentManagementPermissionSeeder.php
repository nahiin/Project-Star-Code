<?php

namespace Database\Seeders;

use App\Models\Permission\Module;
use App\Models\Permission\Page;
use App\Models\Permission\Permission;
use App\Models\Permission\Role;
use App\Models\Permission\SubModule;
use Illuminate\Database\Seeder;

class ContentManagementPermissionSeeder extends Seeder
{
    public function run(): void
    {
        $adminRole = Role::where('name', 'admin')->first();
        $teacherRole = Role::where('name', 'teacher')->first();

        // Topics Module
        $topicsModule = Module::updateOrCreate(
            ['name' => 'topics'],
            [
                'display_name' => 'Topics',
                'icon' => 'layer-group',
                'sequence' => 6,
                'status' => true,
            ]
        );

        $topicsSubModule = SubModule::updateOrCreate(
            [
                'module_id' => $topicsModule->id,
                'name' => 'topic.management',
            ],
            [
                'display_name' => 'Topic Management',
                'controller_name' => 'TopicController',
                'default_method' => 'index',
                'icon' => 'layer-group',
                'sequence' => 1,
                'status' => true,
            ]
        );

        $topicPages = collect([
            $this->createPage($topicsModule->id, $topicsSubModule->id, 'List Topics', 'index', Page::METHOD_GET),
            $this->createPage($topicsModule->id, $topicsSubModule->id, 'Topic Details', 'show', Page::METHOD_GET),
            $this->createPage($topicsModule->id, $topicsSubModule->id, 'Create Topic', 'store', Page::METHOD_POST),
            $this->createPage($topicsModule->id, $topicsSubModule->id, 'Update Topic', 'update', Page::METHOD_PUT),
            $this->createPage($topicsModule->id, $topicsSubModule->id, 'Delete Topic', 'destroy', Page::METHOD_DELETE),
        ]);

        $topicPermissions = collect([
            'topic.index',
            'topic.show',
            'topic.store',
            'topic.update',
            'topic.destroy',
        ])->map(fn (string $permission) => Permission::firstOrCreate(
            ['name' => $permission, 'guard_name' => 'api'],
            ['status' => true]
        ));

        // Content Items Module
        $contentModule = Module::updateOrCreate(
            ['name' => 'content'],
            [
                'display_name' => 'Content',
                'icon' => 'file',
                'sequence' => 7,
                'status' => true,
            ]
        );

        $contentSubModule = SubModule::updateOrCreate(
            [
                'module_id' => $contentModule->id,
                'name' => 'content.management',
            ],
            [
                'display_name' => 'Content Management',
                'controller_name' => 'ContentItemController',
                'default_method' => 'index',
                'icon' => 'file',
                'sequence' => 1,
                'status' => true,
            ]
        );

        $contentPages = collect([
            $this->createPage($contentModule->id, $contentSubModule->id, 'List Content', 'index', Page::METHOD_GET),
            $this->createPage($contentModule->id, $contentSubModule->id, 'Content Details', 'show', Page::METHOD_GET),
            $this->createPage($contentModule->id, $contentSubModule->id, 'Upload Content', 'store', Page::METHOD_POST),
            $this->createPage($contentModule->id, $contentSubModule->id, 'Update Content', 'update', Page::METHOD_POST),
            $this->createPage($contentModule->id, $contentSubModule->id, 'Delete Content', 'destroy', Page::METHOD_DELETE),
        ]);

        $contentPermissions = collect([
            'content.index',
            'content.show',
            'content.store',
            'content.update',
            'content.destroy',
        ])->map(fn (string $permission) => Permission::firstOrCreate(
            ['name' => $permission, 'guard_name' => 'api'],
            ['status' => true]
        ));

        if ($adminRole) {
            $adminRole->pages()->syncWithoutDetaching(
                $topicPages->merge($contentPages)->pluck('id')
            );
            $adminRole->permissions()->syncWithoutDetaching(
                $topicPermissions->merge($contentPermissions)->pluck('id')
            );
        }

        if ($teacherRole) {
            $teacherRole->pages()->syncWithoutDetaching(
                $topicPages->merge($contentPages)->pluck('id')
            );
            $teacherRole->permissions()->syncWithoutDetaching(
                $topicPermissions->merge($contentPermissions)->pluck('id')
            );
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
