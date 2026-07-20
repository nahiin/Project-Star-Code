<?php

namespace App\Models\Permission;

use App\Models\User;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;

class Usergroup extends Model
{
    protected $fillable = [
        'group_name',
        'dashboard_url',
        'status',
    ];

    protected $casts = [
        'status' => 'boolean',
    ];

    /**
     * Get the users that belong to this usergroup.
     */
    public function users(): BelongsToMany
    {
        return $this->belongsToMany(User::class, 'user_usergroups', 'usergroup_id', 'user_id')
            ->withTimestamps();
    }

    /**
     * Get the roles assigned to this usergroup.
     */
    public function roles(): BelongsToMany
    {
        return $this->belongsToMany(Role::class, 'usergroup_roles', 'usergroup_id', 'role_id')
            ->withTimestamps();
    }

    /**
     * Scope to get only active usergroups.
     */
    public function scopeActive($query)
    {
        return $query->where('status', true);
    }

    /**
     * Get all page IDs this usergroup has access to through roles.
     */
    public function getPageIds(): array
    {
        return $this->roles()
            ->with('pages')
            ->get()
            ->pluck('pages')
            ->flatten()
            ->pluck('id')
            ->unique()
            ->toArray();
    }
}
