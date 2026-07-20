<?php

namespace App\Models\Permission;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class SubModule extends Model
{
    protected $fillable = [
        'module_id',
        'name',
        'display_name',
        'controller_name',
        'default_method',
        'icon',
        'sequence',
        'status',
    ];

    protected $casts = [
        'status' => 'boolean',
    ];

    /**
     * Get the module that owns the submodule.
     */
    public function module(): BelongsTo
    {
        return $this->belongsTo(Module::class);
    }

    /**
     * Get the pages for the submodule.
     */
    public function pages(): HasMany
    {
        return $this->hasMany(Page::class);
    }

    /**
     * Scope to get only active submodules.
     */
    public function scopeActive($query)
    {
        return $query->where('status', true);
    }

    /**
     * Scope to order by sequence.
     */
    public function scopeOrdered($query)
    {
        return $query->orderBy('sequence');
    }

    /**
     * Get the route name for this submodule.
     */
    public function getRouteNameAttribute(): string
    {
        return strtolower(str_replace(' ', '', $this->name)) . '.' . strtolower($this->default_method);
    }
}
