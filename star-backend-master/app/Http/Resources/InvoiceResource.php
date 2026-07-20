<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class InvoiceResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'user_subscription_id' => $this->user_subscription_id,
            'invoice_number' => $this->invoice_number,
            'amount' => $this->amount,
            'tax' => $this->tax,
            'total' => $this->total,
            'currency' => $this->currency,
            'status' => $this->status,
            'issued_date' => $this->issued_date?->toISOString(),
            'due_date' => $this->due_date?->toISOString(),
            'paid_date' => $this->paid_date?->toISOString(),
            'notes' => $this->notes,
            'pdf_url' => $this->pdf_url,
            'subscription' => $this->whenLoaded('subscription', function () {
                return [
                    'id' => $this->subscription->id,
                    'status' => $this->subscription->status,
                    'amount_paid' => $this->subscription->amount_paid,
                    'auto_renew' => $this->subscription->auto_renew,
                    'started_at' => $this->subscription->started_at?->toISOString(),
                    'ends_at' => $this->subscription->ends_at?->toISOString(),
                    'plan' => $this->subscription->relationLoaded('plan') && $this->subscription->plan ? [
                        'id' => $this->subscription->plan->id,
                        'name' => $this->subscription->plan->name,
                        'slug' => $this->subscription->plan->slug,
                        'price' => $this->subscription->plan->price,
                        'currency' => $this->subscription->plan->currency,
                        'billing_cycle' => $this->subscription->plan->billing_cycle,
                    ] : null,
                    'user' => $this->subscription->relationLoaded('user') && $this->subscription->user ? [
                        'id' => $this->subscription->user->id,
                        'name' => $this->subscription->user->name,
                        'email' => $this->subscription->user->email,
                        'status' => $this->subscription->user->status,
                    ] : null,
                ];
            }),
            'created_at' => $this->created_at?->toISOString(),
            'updated_at' => $this->updated_at?->toISOString(),
        ];
    }
}
