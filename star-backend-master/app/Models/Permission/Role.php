<?php

namespace App\Models\Permission;

use App\Models\User;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;

class Role extends Model
{
    protected $fillable = [
        'name',
        'guard_name',
    ];

    /**
     * The pages that belong to the role.
     */
    public function pages(): BelongsToMany
    {
        return $this->belongsToMany(Page::class, 'role_pages', 'role_id', 'page_id');
    }

    /**
     * Frontend-managed permissions assigned to the role.
     */
    public function permissions(): BelongsToMany
    {
        return $this->belongsToMany(Permission::class, 'role_has_permissions', 'role_id', 'permission_id');
    }

    /**
     * Users assigned to the role.
     */
    public function users(): BelongsToMany
    {
        return $this->belongsToMany(User::class, 'model_has_roles', 'role_id', 'model_id')
            ->wherePivot('model_type', User::class);
    }
}
