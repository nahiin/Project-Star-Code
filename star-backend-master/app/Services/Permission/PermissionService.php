<?php

namespace App\Services\Permission;

use App\Models\Permission\Module;
use App\Models\Permission\Page;
use App\Models\User;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Session;
use Illuminate\Support\Str;

class PermissionService
{
    protected const SESSION_KEY_PERMISSIONS = 'user_permissions';

    protected const SESSION_KEY_MODULES = 'user_modules';

    protected const SESSION_KEY_PERMISSION_VERSION = 'permission_version';

    protected const SESSION_KEY_PERMITTED_ROUTES = 'permitted_route_names';

    /**
     * Load permissions for a user.
     */
    public function loadPermissions(User $user): Collection
    {
        // Check if permissions are already cached and version matches
        $cachedVersion = Session::get(self::SESSION_KEY_PERMISSION_VERSION);
        if ($cachedVersion !== null && $cachedVersion === $user->permission_version) {
            $cached = Session::get(self::SESSION_KEY_PERMISSIONS);
            if ($cached !== null) {
                return collect($cached);
            }
        }

        // Fetch permissions from database
        $permissions = $this->fetchUserPermissions($user->id);

        if ($permissions->isEmpty()) {
            return collect();
        }

        // Cache permissions in session
        Session::put(self::SESSION_KEY_PERMISSIONS, $permissions->toArray());
        Session::put(self::SESSION_KEY_PERMISSION_VERSION, $user->permission_version);

        // Build and cache modules for menu
        $modules = $this->buildModulesFromPermissions($permissions);
        Session::put(self::SESSION_KEY_MODULES, $modules);

        // Build and cache permitted route names
        $routeNames = $this->buildPermittedRouteNames($permissions);
        Session::put(self::SESSION_KEY_PERMITTED_ROUTES, $routeNames);

        return $permissions;
    }

    /**
     * Fetch user permissions via raw SQL for performance.
     */
    protected function fetchUserPermissions(int $userId): Collection
    {
        $sql = '
            SELECT
                pages.id AS page_id,
                pages.name AS page_name,
                pages.method_name,
                pages.method_type,
                sub_modules.id AS submodule_id,
                sub_modules.name AS submodule_name,
                sub_modules.controller_name,
                sub_modules.default_method,
                sub_modules.sequence AS submodule_sequence,
                modules.id AS module_id,
                modules.name AS module_name,
                modules.display_name AS module_display_name,
                modules.sequence AS module_sequence
            FROM users
            INNER JOIN user_usergroups ON users.id = user_usergroups.user_id
            INNER JOIN usergroups ON user_usergroups.usergroup_id = usergroups.id
            INNER JOIN usergroup_roles ON usergroups.id = usergroup_roles.usergroup_id
            INNER JOIN roles ON usergroup_roles.role_id = roles.id
            INNER JOIN role_pages ON roles.id = role_pages.role_id
            INNER JOIN pages ON role_pages.page_id = pages.id
            INNER JOIN sub_modules ON pages.sub_module_id = sub_modules.id
            INNER JOIN modules ON sub_modules.module_id = modules.id
            WHERE users.id = ?
                AND usergroups.status = 1
                AND pages.status = 1
                AND sub_modules.status = 1
                AND modules.status = 1
            GROUP BY pages.id, pages.name, pages.method_name, pages.method_type,
                     sub_modules.id, sub_modules.name, sub_modules.controller_name,
                     sub_modules.default_method, sub_modules.sequence,
                     modules.id, modules.name, modules.display_name, modules.sequence
            ORDER BY modules.sequence, sub_modules.sequence
        ';

        return collect(DB::select($sql, [$userId]));
    }

    public function getUserMenu(int $userId): array
    {
        // 1. Get all permitted page IDs for the user
        $permittedPageIds = DB::table('users')
            ->join('user_usergroups', 'users.id', '=', 'user_usergroups.user_id')
            ->join('usergroups', 'user_usergroups.usergroup_id', '=', 'usergroups.id')
            ->join('usergroup_roles', 'usergroups.id', '=', 'usergroup_roles.usergroup_id')
            ->join('roles', 'usergroup_roles.role_id', '=', 'roles.id')
            ->join('role_pages', 'roles.id', '=', 'role_pages.role_id')
            ->where('users.id', $userId)
            ->distinct()
            ->pluck('role_pages.page_id')
            ->toArray();

        // 2. Fetch Modules with SubModules and Pages, filtering by permitted pages
        // We want to show:
        // - Modules that have at least one permitted submodule (or maybe just show all modules?)
        // - SubModules that have at least one permitted page
        // - Pages that are permitted

        // Ideally we fetch the structure and filter it.
        $modules = Module::with(['submodules.pages' => function ($query) use ($permittedPageIds) {
            $query->whereIn('id', $permittedPageIds);
        }])
        ->orderBy('sequence')
        ->get();

        $menu = [];

        foreach ($modules as $module) {
            // Filter submodules to only include those with permitted pages
            $validSubmodules = $module->submodules->filter(function ($submodule) {
                return $submodule->pages->isNotEmpty();
            })->values();

            // Check if module has only one valid submodule
            if ($validSubmodules->count() === 1) {
                // Flatten structure: move pages directly to module level
                $submodule = $validSubmodules->first();
                $moduleData = [
                    'id' => $module->id,
                    'name' => $module->name,
                    'icon' => $module->icon,
                    'pages' => []
                ];

                foreach ($submodule->pages as $page) {
                    $showIntMenu = in_array($page->method_name, ['show', 'store', 'update', 'destroy']) ? false : true;
                    $moduleData['pages'][] = [
                        'id' => $page->id,
                        'name' => $page->name,
                        'route_name' => strtolower($module->name) . '.' . strtolower($submodule->name) . '.' . $page->method_name,
                        'method' => $page->method_name,
                        'show_in_menu' => $showIntMenu
                    ];
                }

                $menu[] = $moduleData;
            } else {
                // Keep original structure with submodules
                $moduleData = [
                    'id' => $module->id,
                    'name' => $module->name,
                    'icon' => $module->icon,
                    'submodules' => []
                ];

                foreach ($validSubmodules as $submodule) {
                    $submoduleData = [
                        'id' => $submodule->id,
                        'name' => $submodule->name,
                        'icon' => $submodule->icon,
                        'pages' => []
                    ];

                    foreach ($submodule->pages as $page) {
                        $showIntMenu = in_array($page->method_name, ['show', 'store', 'update', 'destroy']) ? false : true;
                        $submoduleData['pages'][] = [
                            'id' => $page->id,
                            'name' => $page->name,
                            'route_name' => strtolower($module->name) . '.' . strtolower($submodule->name) . '.' . $page->method_name,
                            'method' => $page->method_name,
                            'show_in_menu' => $showIntMenu
                        ];
                    }

                    $moduleData['submodules'][] = $submoduleData;
                }

                $menu[] = $moduleData;
            }
        }

        return $menu;
    }

    /**
     * Build module structure for menu from permissions.
     */
    protected function buildModulesFromPermissions(Collection $permissions): array
    {
        $moduleIds = $permissions->pluck('module_id')->unique()->toArray();

        $modules = Module::with(['subModules' => function ($query) use ($permissions) {
            $subModuleIds = $permissions->pluck('submodule_id')->unique()->toArray();
            $query->whereIn('id', $subModuleIds)->where('status', true)->orderBy('sequence');
        }, 'subModules.pages' => function ($query) use ($permissions) {
            $pageIds = $permissions->pluck('page_id')->unique()->toArray();
            $query->whereIn('id', $pageIds)->where('status', true);
        }])
            ->whereIn('id', $moduleIds)
            ->where('status', true)
            ->orderBy('sequence')
            ->get();

        return $modules->toArray();
    }

    /**
     * Build permitted route names for quick lookup.
     */
    protected function buildPermittedRouteNames(Collection $permissions): array
    {
        return $permissions->map(function ($permission) {
            return strtolower(str_replace(' ', '', $permission->submodule_name))
                .'.'.strtolower($permission->method_name);
        })->toArray();
    }

    /**
     * Check if user has access to a specific controller and method.
     */
    public function hasAccess(User $user, string $controller, string $method, array $permissionKeys = []): bool
    {
        // Super admin bypass (optional)
        if ($user->hasRole('super-admin')) {
            return true;
        }

        $dynamicAccess = $this->resolveDynamicAccess($user, $controller, $method, $permissionKeys);

        if ($dynamicAccess !== null) {
            return $dynamicAccess;
        }

        // Load permissions if not cached
        $permissions = $this->loadPermissions($user);

        if ($permissions->isEmpty()) {
            return false;
        }

        // Normalize controller name
        $controller = str_replace('Controller', '', class_basename($controller));

        // Check for permission match
        return $permissions->contains(function ($permission) use ($controller, $method) {
            return strcasecmp($permission->controller_name, $controller.'Controller') === 0
                && strcasecmp($permission->method_name, $method) === 0;
        });
    }

    /**
     * Check frontend-managed permissions without relying on any package APIs.
     *
     * Return values:
     * - true: assigned active permission matched
     * - false: assigned permission matched, but it is inactive
     * - null: no dynamic permission matched; caller may use legacy page fallback
     */
    protected function resolveDynamicAccess(User $user, string $controller, string $method, array $permissionKeys = []): ?bool
    {
        $permissionKeys = $this->buildDynamicPermissionKeys($controller, $method, $permissionKeys);

        if ($permissionKeys === []) {
            return null;
        }

        $directRolePermissions = DB::table('permissions')
            ->join('role_has_permissions', 'permissions.id', '=', 'role_has_permissions.permission_id')
            ->join('model_has_roles', 'role_has_permissions.role_id', '=', 'model_has_roles.role_id')
            ->where('model_has_roles.model_id', $user->id)
            ->where('model_has_roles.model_type', User::class)
            ->whereIn('permissions.name', $permissionKeys)
            ->select('permissions.status')
            ->get();

        $usergroupRolePermissions = DB::table('permissions')
            ->join('role_has_permissions', 'permissions.id', '=', 'role_has_permissions.permission_id')
            ->join('usergroup_roles', 'role_has_permissions.role_id', '=', 'usergroup_roles.role_id')
            ->join('user_usergroups', 'usergroup_roles.usergroup_id', '=', 'user_usergroups.usergroup_id')
            ->join('usergroups', 'user_usergroups.usergroup_id', '=', 'usergroups.id')
            ->where('user_usergroups.user_id', $user->id)
            ->where('usergroups.status', true)
            ->whereIn('permissions.name', $permissionKeys)
            ->select('permissions.status')
            ->get();

        $matchedPermissions = $directRolePermissions->merge($usergroupRolePermissions);

        if ($matchedPermissions->isEmpty()) {
            return null;
        }

        return $matchedPermissions->contains(fn ($permission) => (bool) $permission->status);
    }

    public function buildDynamicPermissionKeys(string $controller, string $method, array $permissionKeys = []): array
    {
        $controllerBase = str_replace('Controller', '', class_basename($controller));
        $resource = Str::of($controllerBase)->snake()->replace('_', '-')->lower()->toString();
        $legacyResource = Str::of($controllerBase)->snake()->lower()->toString();

        $keys = array_merge($permissionKeys, [
            "{$resource}.{$method}",
            "{$legacyResource}.{$method}",
            strtolower($controllerBase.'.'.$method),
            strtolower(class_basename($controller).'.'.$method),
        ]);

        return collect($keys)
            ->filter()
            ->map(fn ($key) => strtolower(trim((string) $key)))
            ->unique()
            ->values()
            ->all();
    }

    /**
     * Get cached modules for menu building.
     */
    public function getModules(): array
    {
        return Session::get(self::SESSION_KEY_MODULES, []);
    }

    /**
     * Get cached permissions.
     */
    public function getPermissions(): Collection
    {
        return collect(Session::get(self::SESSION_KEY_PERMISSIONS, []));
    }

    /**
     * Get permitted route names.
     */
    public function getPermittedRouteNames(): array
    {
        return Session::get(self::SESSION_KEY_PERMITTED_ROUTES, []);
    }

    /**
     * Clear permission cache for a user.
     */
    public function clearCache(): void
    {
        Session::forget([
            self::SESSION_KEY_PERMISSIONS,
            self::SESSION_KEY_MODULES,
            self::SESSION_KEY_PERMISSION_VERSION,
            self::SESSION_KEY_PERMITTED_ROUTES,
        ]);
    }

    /**
     * Increment user permission version to invalidate cache.
     */
    public function invalidateUserPermissions(User $user): void
    {
        $user->increment('permission_version');
    }

    /**
     * Get all pages for a specific controller.
     */
    public function getPagesForController(string $controllerName): Collection
    {
        $permissions = $this->getPermissions();

        return $permissions->filter(function ($permission) use ($controllerName) {
            return strcasecmp($permission->controller_name, $controllerName) === 0;
        })->pluck('method_name');
    }

    /**
     * Check if user has access to specific page by controller and method names.
     */
    public function canAccessPage(string $controller, string $method): bool
    {
        $user = auth()->user();
        if (! $user) {
            return false;
        }

        return $this->hasAccess($user, $controller, $method);
    }

    public function hasAccessPageOnly($user): bool
    {
        // 1. Try In-Memory check if relations are eager loaded
        if ($user->relationLoaded('usergroups')) {
            $shouldUseInMemory = false;
            if ($user->usergroups->isEmpty()) {
                $shouldUseInMemory = true;
            } else {
                $firstGroup = $user->usergroups->first();
                if ($firstGroup && $firstGroup->relationLoaded('roles')) {
                    $shouldUseInMemory = true;
                }
            }

            if ($shouldUseInMemory) {
                return $this->checkInMemory($user);
            }
        }

        // 2. Fallback: Query Database
        return $this->checkDatabase($user);
    }

    protected function checkInMemory($user): bool
    {
        // Check Usergroups only
        foreach ($user->usergroups as $group) {
            if ($group->roles) {
                foreach ($group->roles as $role) {
                    if ($role->pages->isNotEmpty()) {
                        return true;
                    }
                }
            }
        }

        return false;
    }

    protected function checkDatabase($user): bool
    {
        // Only check User -> UserGroup -> Role -> Page path
        // Check if user has ANY page permission
        return DB::table('users')
            ->join('user_usergroups', 'users.id', '=', 'user_usergroups.user_id')
            ->join('usergroups', 'user_usergroups.usergroup_id', '=', 'usergroups.id')
            ->join('usergroup_roles', 'usergroups.id', '=', 'usergroup_roles.usergroup_id')
            ->join('roles', 'usergroup_roles.role_id', '=', 'roles.id')
            ->join('role_pages', 'roles.id', '=', 'role_pages.role_id')
            ->where('users.id', $user->id)
            ->exists();
    }

    /**
     * Check if a role has access to the controller method.
     */
    protected function roleHasAccess($role, string $controller, string $method): bool
    {
        foreach ($role->pages as $page) {
            if ($page->subModule &&
                $page->subModule->controller_name === $controller &&
                $page->method_name === $method) {
                return true;
            }
        }
        return false;
    }
}
