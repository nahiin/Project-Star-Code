<?php

namespace App\Models\Permission;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;

class Page extends Model
{
    public const METHOD_POST = 1;
    public const METHOD_GET = 2;
    public const METHOD_PUT = 3;
    public const METHOD_DELETE = 4;

    protected $fillable = [
        'module_id',
        'sub_module_id',
        'name',
        'method_name',
        'method_type',
        'status',
    ];

    protected $casts = [
        'status' => 'boolean',
        'method_type' => 'integer',
    ];

    /**
     * Get the module that owns the page.
     */
    public function module(): BelongsTo
    {
        return $this->belongsTo(Module::class);
    }

    /**
     * Get the submodule that owns the page.
     */
    public function subModule(): BelongsTo
    {
        return $this->belongsTo(SubModule::class);
    }

    /**
     * Get the roles that have this page permission.
     */
    public function roles(): BelongsToMany
    {
        return $this->belongsToMany(Role::class, 'role_pages', 'page_id', 'role_id')
            ->withTimestamps();
    }

    /**
     * Scope to get only active pages.
     */
    public function scopeActive($query)
    {
        return $query->where('status', true);
    }

    /**
     * Get the method type label.
     */
    public function getMethodTypeLabelAttribute(): string
    {
        return match ($this->method_type) {
            self::METHOD_GET => 'GET',
            self::METHOD_POST => 'POST',
            self::METHOD_PUT => 'PUT',
            self::METHOD_DELETE => 'DELETE',
            default => 'UNKNOWN',
        };
    }

    /**
     * Get the full permission key.
     */
    public function getPermissionKeyAttribute(): string
    {
        return strtolower($this->subModule->controller_name . '.' . $this->method_name);
    }
}
