<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class SubscriptionFeatureResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'feature_name' => $this->feature_name,
            'description' => $this->description,
            'is_available' => $this->is_available,
            'limit_type' => $this->limit_type,
            'limit_value' => $this->limit_value,
        ];
    }
}
