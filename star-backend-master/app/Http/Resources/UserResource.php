<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class UserResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'name' => $this->name,
            'email' => $this->email,
            'status' => $this->status,
            'status_updated_at' => $this->status_updated_at?->toISOString(),
            'last_login_at' => $this->last_login_at?->toISOString(),
            'role_ids' => $this->whenLoaded('roles', fn() => $this->roles->pluck('id')),
            'roles' => $this->whenLoaded('roles', fn() => $this->roles->pluck('name')),
            'permissions' => $this->whenLoaded('roles', function () {
                return $this->roles
                    ->flatMap(fn ($role) => $role->relationLoaded('permissions') ? $role->permissions : [])
                    ->where('status', true)
                    ->pluck('name')
                    ->unique()
                    ->values();
            }),
            'subscriptions' => UserSubscriptionResource::collection($this->whenLoaded('subscriptions')),
            'access_logs' => UserAccessLogResource::collection($this->whenLoaded('accessLogs')),
            'activity_logs' => UserActivityLogResource::collection($this->whenLoaded('activityLogs')),
            'created_at' => $this->created_at?->toISOString(),
        ];
    }
}
