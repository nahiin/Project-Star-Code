<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class UserSubscriptionResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'user_id' => $this->user_id,
            'subscription_plan_id' => $this->subscription_plan_id,
            'started_at' => $this->started_at?->toISOString(),
            'ends_at' => $this->ends_at?->toISOString(),
            'status' => $this->status,
            'transaction_id' => $this->transaction_id,
            'amount_paid' => $this->amount_paid,
            'payment_method' => $this->payment_method,
            'renewed_at' => $this->renewed_at?->toISOString(),
            'auto_renew' => $this->auto_renew,
            'user' => $this->whenLoaded('user', function () {
                return [
                    'id' => $this->user->id,
                    'name' => $this->user->name,
                    'email' => $this->user->email,
                    'status' => $this->user->status,
                    'last_login_at' => $this->user->last_login_at?->toISOString(),
                ];
            }),
            'plan' => new SubscriptionPlanResource($this->whenLoaded('plan')),
            'invoices' => InvoiceResource::collection($this->whenLoaded('invoices')),
            'created_at' => $this->created_at?->toISOString(),
            'updated_at' => $this->updated_at?->toISOString(),
        ];
    }
}
