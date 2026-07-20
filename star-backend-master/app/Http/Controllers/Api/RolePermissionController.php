<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Permission\Module;
use App\Models\Permission\Permission;
use App\Models\Permission\Role;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;
use Dedoc\Scramble\Attributes\Response as ScrambleResponse;

class RolePermissionController extends Controller
{
    /**
     * List all permissions
     *
     * Return a paginated list of permissions with optional status and search filters.
     */
    #[ScrambleResponse(status: 200, description: 'Paginated list of permissions')]
    public function permissions(Request $request): JsonResponse
    {
        $permissions = Permission::query()
            ->when($request->filled('status'), fn ($query) => $query->where('status', $request->boolean('status')))
            ->when($request->filled('search'), function ($query) use ($request) {
                $query->where('name', 'like', '%'.$request->search.'%');
            })
            ->orderBy('name')
            ->paginate((int) $request->input('per_page', 25));

        return response()->json($permissions);
    }

    /**
     * Create a new permission
     *
     * Create a permission with name, guard, and status.
     */
    #[ScrambleResponse(status: 201, description: 'Permission created successfully')]
    public function storePermission(Request $request): JsonResponse
    {
        $data = $request->validate([
            'name' => [
                'required',
                'string',
                'max:255',
                Rule::unique('permissions', 'name')->where('guard_name', $request->input('guard_name', 'api')),
            ],
            'guard_name' => 'sometimes|string|max:255',
            'status' => 'sometimes|boolean',
        ]);

        $permission = Permission::create([
            'name' => strtolower(trim($data['name'])),
            'guard_name' => $data['guard_name'] ?? 'api',
            'status' => $data['status'] ?? true,
        ]);

        return response()->json([
            'message' => 'Permission created successfully',
            'permission' => $permission,
        ], 201);
    }

    /**
     * Get permission details
     *
     * Return a single permission with its assigned roles.
     */
    #[ScrambleResponse(status: 200, description: 'Permission details with roles')]
    public function showPermission(Permission $permission): JsonResponse
    {
        return response()->json([
            'permission' => $permission->load('roles:id,name'),
        ]);
    }

    /**
     * Update a permission
     *
     * Update a permission's name, guard, or status.
     */
    #[ScrambleResponse(status: 200, description: 'Permission updated successfully')]
    public function updatePermissionRecord(Request $request, Permission $permission): JsonResponse
    {
        $data = $request->validate([
            'name' => [
                'sometimes',
                'string',
                'max:255',
                Rule::unique('permissions', 'name')
                    ->where('guard_name', $request->input('guard_name', $permission->guard_name))
                    ->ignore($permission->id),
            ],
            'guard_name' => 'sometimes|string|max:255',
            'status' => 'sometimes|boolean',
        ]);

        if (array_key_exists('name', $data)) {
            $data['name'] = strtolower(trim($data['name']));
        }

        $permission->update($data);

        return response()->json([
            'message' => 'Permission updated successfully',
            'permission' => $permission->fresh(),
        ]);
    }

    /**
     * Delete a permission
     *
     * Permanently delete a permission and detach it from all roles.
     */
    #[ScrambleResponse(status: 200, description: 'Permission deleted successfully')]
    public function destroyPermission(Permission $permission): JsonResponse
    {
        DB::transaction(function () use ($permission) {
            $permission->roles()->detach();
            $permission->delete();
        });

        return response()->json(['message' => 'Permission deleted successfully']);
    }

    /**
     * List all roles
     *
     * Return a paginated list of roles with their permissions.
     */
    #[ScrambleResponse(status: 200, description: 'Paginated list of roles with permissions')]
    public function roles(Request $request): JsonResponse
    {
        $roles = Role::with('permissions:id,name,status')
            ->orderBy('name')
            ->paginate((int) $request->input('per_page', 25));

        return response()->json($roles);
    }

    /**
     * Update a role
     *
     * Update a role's name or guard.
     */
    #[ScrambleResponse(status: 200, description: 'Role updated successfully')]
    public function updateRole(Request $request, Role $role): JsonResponse
    {
        $data = $request->validate([
            'name' => [
                'sometimes',
                'string',
                'max:255',
                Rule::unique('roles', 'name')
                    ->where('guard_name', $request->input('guard_name', $role->guard_name))
                    ->ignore($role->id),
            ],
            'guard_name' => 'sometimes|string|max:255',
        ]);

        $role->update($data);

        return response()->json([
            'message' => 'Role updated successfully',
            'role' => $role->fresh('permissions:id,name,status'),
        ]);
    }

    /**
     * Delete a role
     *
     * Permanently delete a role and detach all permissions, pages, and users.
     */
    #[ScrambleResponse(status: 200, description: 'Role deleted successfully')]
    public function destroyRole(Role $role): JsonResponse
    {
        DB::transaction(function () use ($role) {
            $role->permissions()->detach();
            $role->pages()->detach();
            DB::table('model_has_roles')->where('role_id', $role->id)->delete();
            DB::table('usergroup_roles')->where('role_id', $role->id)->delete();
            $role->delete();
        });

        return response()->json(['message' => 'Role deleted successfully']);
    }

    /**
     * Sync permissions to a role
     *
     * Replace all permissions assigned to a role with the given permission IDs.
     */
    #[ScrambleResponse(status: 200, description: 'Role permissions synced successfully')]
    public function syncRolePermissions(Request $request, Role $role): JsonResponse
    {
        $data = $request->validate([
            'permission_ids' => 'required|array',
            'permission_ids.*' => 'integer|exists:permissions,id',
        ]);

        $role->permissions()->sync($data['permission_ids']);

        return response()->json([
            'message' => 'Role permissions synced successfully',
            'role' => $role->fresh('permissions:id,name,status'),
        ]);
    }

    /**
     * Sync roles to a user
     *
     * Replace all roles assigned to a user with the given role IDs.
     */
    #[ScrambleResponse(status: 200, description: 'User roles synced successfully')]
    public function syncUserRoles(Request $request, User $user): JsonResponse
    {
        $data = $request->validate([
            'role_ids' => 'required|array',
            'role_ids.*' => 'integer|exists:roles,id',
        ]);

        $user->syncRoles($data['role_ids']);

        return response()->json([
            'message' => 'User roles synced successfully',
            'user' => $user->fresh()->load('roles.permissions'),
        ]);
    }

    /**
     * Create role(s) with permissions
     *
     * Create one or more roles with optional page and permission assignments.
     */
    #[ScrambleResponse(status: 201, description: 'Role(s) created successfully')]
    public function store(Request $request): JsonResponse
    {
        $request->validate([
            'roles' => 'sometimes|array',
            'roles.*.name' => 'required_with:roles|string|unique:roles,name',
            'roles.*.guard_name' => 'sometimes|string',
            'roles.*.page_ids' => 'sometimes|array',
            'roles.*.page_ids.*' => 'exists:pages,id',
            'roles.*.permission_ids' => 'sometimes|array',
            'roles.*.permission_ids.*' => 'exists:permissions,id',
            'name' => 'sometimes|string|unique:roles,name',
            'guard_name' => 'sometimes|string',
            'page_ids' => 'sometimes|array',
            'page_ids.*' => 'exists:pages,id',
            'permission_ids' => 'sometimes|array',
            'permission_ids.*' => 'exists:permissions,id',
        ]);

        $createdRoles = [];

        if ($request->has('roles') && is_array($request->roles)) {
            foreach ($request->roles as $roleData) {
                $createdRoles[] = $this->createRoleWithPermissions($roleData);
            }
        }

        elseif ($request->has('name')) {
            $createdRoles[] = $this->createRoleWithPermissions($request->all());
        }
        else {
            return response()->json([
                'message' => 'Either provide roles array or name parameter'
            ], 422);
        }

        return response()->json([
            'message' => count($createdRoles) . ' role(s) created successfully',
            'roles' => $createdRoles
        ], 201);
    }

    /**
     * Helper method to create a role and assign permissions.
     */
    private function createRoleWithPermissions(array $roleData): array
    {
        $pageIds = $roleData['page_ids'] ?? [];
        $permissionIds = $roleData['permission_ids'] ?? [];
        $guardName = $roleData['guard_name'] ?? 'web';

        $role = Role::create([
            'name' => $roleData['name'],
            'guard_name' => $guardName
        ]);

        if (!empty($pageIds)) {
            $role->pages()->attach($pageIds);
        }

        if (!empty($permissionIds)) {
            $role->permissions()->attach($permissionIds);
        }

        return [
            'id' => $role->id,
            'name' => $role->name,
            'guard_name' => $role->guard_name,
            'page_ids' => $role->pages->pluck('id')->toArray(),
            'permission_ids' => $role->permissions->pluck('id')->toArray(),
        ];
    }

    /**
     * Get permission matrix
     *
     * Return the full permission matrix with roles, modules, submodules, and pages.
     */
    #[ScrambleResponse(status: 200, description: 'Permission matrix with roles and modules')]
    public function index(): JsonResponse
    {
        $roles = Role::get();

        $modules = Module::with(['submodules.pages'])
        ->orderBy('sequence')
        ->get();

        // We also need to know which pages each role currently has.
        // We can fetch role_pages pivot or just let the frontend check
        // role.pages.includes(page.id) if we load it.
        // Loading all pages for all roles might be heavy but for a matrix it's necessary.

        $rolesWithPermissions = Role::with('pages:id')->get();

        // Transform roles to just have a list of page_ids
        $rolesData = $rolesWithPermissions->map(function($role) {
            return [
                'id' => $role->id,
                'name' => $role->name,
                'page_ids' => $role->pages->pluck('id')->toArray()
            ];
        });

        return response()->json([
            'roles' => $rolesData,
            'modules' => $modules
        ]);
    }

    /**
     * Update a permission in the matrix
     *
     * Toggle a single permission for a role on a specific page.
     */
    #[ScrambleResponse(status: 200, description: 'Permission updated successfully')]
    public function update(Request $request): JsonResponse
    {
        $request->validate([
            'role_id' => 'required|exists:roles,id',
            'page_id' => 'required|exists:pages,id',
            'allowed' => 'required|boolean'
        ]);

        $this->updatePermission($request->role_id, $request->page_id, $request->allowed);

        return response()->json(['message' => 'Permission updated successfully']);
    }

    /**
     * Bulk update permissions
     *
     * Toggle permissions for a role on multiple pages at once.
     */
    #[ScrambleResponse(status: 200, description: 'Permissions updated successfully')]
    public function bulkUpdate(Request $request): JsonResponse
    {
        $request->validate([
            'role_id' => 'required|exists:roles,id',
            'page_ids' => 'required|array',
            'page_ids.*' => 'exists:pages,id',
            'allowed' => 'required|boolean'
        ]);

        foreach ($request->page_ids as $pageId) {
            $this->updatePermission($request->role_id, $pageId, $request->allowed);
        }

        return response()->json(['message' => 'Permissions updated successfully']);
    }

    private function updatePermission($roleId, $pageId, $allowed)
    {
        $role = Role::find($roleId);
        if ($allowed) {
            $role->pages()->syncWithoutDetaching([$pageId]);
        } else {
            $role->pages()->detach($pageId);
        }
    }
}
