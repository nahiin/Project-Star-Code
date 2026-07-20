<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class ContentItemResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'topic_id' => $this->topic_id,
            'type' => $this->type,
            'title' => $this->title,
            'description' => $this->description,
            'file_url' => $this->file_url,
            'mime_type' => $this->mime_type,
            'duration' => $this->duration,
            'file_size' => $this->file_size,
            'status' => $this->status,
            'sequence' => $this->sequence,
            'topic' => new TopicResource($this->whenLoaded('topic')),
            'created_by' => new UserResource($this->whenLoaded('creator')),
            'created_at' => $this->created_at?->toISOString(),
            'updated_at' => $this->updated_at?->toISOString(),
        ];
    }
}
