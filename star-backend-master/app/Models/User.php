<?php

namespace App\Models;

use App\Traits\HasModulePermissions;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Laravel\Passport\HasApiTokens;

class User extends Authenticatable
{
    use HasFactory, Notifiable, HasApiTokens, HasModulePermissions;

    protected $fillable = [
        'name',
        'email',
        'password',
        'permission_version',
        'status',
        'status_updated_at',
        'last_login_at',
    ];

    protected $hidden = [
        'password',
        'remember_token',
    ];

    protected function casts(): array
    {
        return [
            'email_verified_at' => 'datetime',
            'password' => 'hashed',
            'status_updated_at' => 'datetime',
            'last_login_at' => 'datetime',
        ];
    }

    public function subscriptions()
    {
        return $this->hasMany(\App\Models\Subscription\UserSubscription::class);
    }

    public function activeSubscription()
    {
        return $this->hasOne(\App\Models\Subscription\UserSubscription::class)
            ->where('status', 'active')
            ->where(function ($query) {
                $query->whereNull('ends_at')
                      ->orWhere('ends_at', '>', now());
            });
    }

    public function roles()
    {
        return $this->belongsToMany(\App\Models\Permission\Role::class, 'model_has_roles', 'model_id', 'role_id')
            ->wherePivot('model_type', self::class);
    }

    public function accessLogs(): HasMany
    {
        return $this->hasMany(UserAccessLog::class);
    }

    public function activityLogs(): HasMany
    {
        return $this->hasMany(UserActivityLog::class);
    }

    public function hasRole(string $roleName): bool
    {
        if ($this->relationLoaded('roles')) {
            return $this->roles->contains('name', $roleName);
        }

        return $this->roles()->where('name', $roleName)->exists();
    }

    public function assignRole(int|string|\App\Models\Permission\Role $role): void
    {
        $roleModel = $role instanceof \App\Models\Permission\Role
            ? $role
            : \App\Models\Permission\Role::query()
                ->when(is_int($role), fn ($query) => $query->whereKey($role))
                ->when(is_string($role), fn ($query) => $query->where('name', $role))
                ->firstOrFail();

        $this->roles()->syncWithoutDetaching([
            $roleModel->id => ['model_type' => self::class],
        ]);

        $this->invalidatePermissions();
    }

    public function syncRoles(array $roleIds): void
    {
        $syncData = collect($roleIds)->mapWithKeys(function ($role) {
            $roleId = $role instanceof \App\Models\Permission\Role ? $role->id : $role;

            return [$roleId => ['model_type' => self::class]];
        })->toArray();

        $this->roles()->sync($syncData);
        $this->invalidatePermissions();
    }

    public function isActive(): bool
    {
        return $this->status === 'active';
    }

    public function scopeActive($query)
    {
        return $query->where('status', 'active');
    }

    public function scopeInactive($query)
    {
        return $query->where('status', 'inactive');
    }

    public function scopeByRole($query, string $roleName)
    {
        return $query->whereHas('roles', fn ($q) => $q->where('name', $roleName));
    }

    public function scopeByStatus($query, string $status)
    {
        return $query->where('status', $status);
    }
}
