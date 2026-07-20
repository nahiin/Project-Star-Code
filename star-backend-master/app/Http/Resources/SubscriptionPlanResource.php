<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class SubscriptionPlanResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'name' => $this->name,
            'slug' => $this->slug,
            'description' => $this->description,
            'price' => $this->price,
            'currency' => $this->currency,
            'billing_cycle' => $this->billing_cycle,
            'duration_days' => $this->duration_days,
            'max_classes' => $this->max_classes,
            'max_sessions' => $this->max_sessions,
            'max_subjects' => $this->max_subjects,
            'max_users' => $this->max_users,
            'sequence' => $this->sequence,
            'is_popular' => $this->is_popular,
            'is_active' => $this->is_active,
            'features' => SubscriptionFeatureResource::collection($this->whenLoaded('features')),
            'subscribers_count' => $this->when($this->relationLoaded('subscriptions'), fn () => $this->subscriptions->count()),
            'subscriptions' => $this->whenLoaded('subscriptions', function () {
                return $this->subscriptions->map(fn ($sub) => [
                    'id' => $sub->id,
                    'user_id' => $sub->user_id,
                    'status' => $sub->status,
                    'started_at' => $sub->started_at?->toISOString(),
                    'ends_at' => $sub->ends_at?->toISOString(),
                    'amount_paid' => $sub->amount_paid,
                    'auto_renew' => $sub->auto_renew,
                ]);
            }),
            'created_at' => $this->created_at?->toISOString(),
            'updated_at' => $this->updated_at?->toISOString(),
        ];
    }
}
