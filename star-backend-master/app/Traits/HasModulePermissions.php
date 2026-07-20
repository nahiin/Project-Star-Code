<?php

namespace App\Traits;

use App\Models\Permission\Usergroup;
use App\Services\Permission\PermissionService;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;

trait HasModulePermissions
{
    /**
     * Get the usergroups that the user belongs to.
     */
    public function usergroups(): BelongsToMany
    {
        return $this->belongsToMany(Usergroup::class, 'user_usergroups', 'user_id', 'usergroup_id')
            ->withTimestamps();
    }

    /**
     * Get the permission service instance.
     */
    protected function getPermissionService(): PermissionService
    {
        return app(PermissionService::class);
    }

    /**
     * Load user permissions into session.
     */
    public function loadPermissions(): void
    {
        $this->getPermissionService()->loadPermissions($this);
    }

    /**
     * Check if user has access to a specific controller and method.
     */
    public function hasPageAccess(string $controller, string $method): bool
    {
        return $this->getPermissionService()->hasAccess($this, $controller, $method);
    }

    /**
     * Get permitted modules for building menu.
     */
    public function getPermittedModules(): array
    {
        $this->loadPermissions();
        return $this->getPermissionService()->getModules();
    }

    /**
     * Get all permitted route names.
     */
    public function getPermittedRouteNames(): array
    {
        $this->loadPermissions();
        return $this->getPermissionService()->getPermittedRouteNames();
    }

    /**
     * Get page permissions for a specific controller.
     */
    public function getPagesForController(string $controllerName): array
    {
        $this->loadPermissions();
        return $this->getPermissionService()->getPagesForController($controllerName)->toArray();
    }

    /**
     * Clear permission cache.
     */
    public function clearPermissionCache(): void
    {
        $this->getPermissionService()->clearCache();
    }

    /**
     * Invalidate permission cache by incrementing version.
     */
    public function invalidatePermissions(): void
    {
        $this->getPermissionService()->invalidateUserPermissions($this);
    }

    /**
     * Check if user is a super admin.
     */
    public function isSuperAdmin(): bool
    {
        return $this->hasRole('super-admin');
    }

    /**
     * Assign user to a usergroup.
     */
    public function assignToUsergroup(int|Usergroup $usergroup): void
    {
        $usergroupId = $usergroup instanceof Usergroup ? $usergroup->id : $usergroup;
        $this->usergroups()->syncWithoutDetaching([$usergroupId]);
        $this->invalidatePermissions();
    }

    /**
     * Remove user from a usergroup.
     */
    public function removeFromUsergroup(int|Usergroup $usergroup): void
    {
        $usergroupId = $usergroup instanceof Usergroup ? $usergroup->id : $usergroup;
        $this->usergroups()->detach($usergroupId);
        $this->invalidatePermissions();
    }
}
