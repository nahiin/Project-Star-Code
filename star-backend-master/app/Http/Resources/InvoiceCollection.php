<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\ResourceCollection;

class InvoiceCollection extends ResourceCollection
{
    public $collects = InvoiceResource::class;

    public function toArray(Request $request): array
    {
        return [
            'data' => $this->collection,
        ];
    }

    public function with(Request $request): array
    {
        return array_merge([
            'api_version' => '1.0',
        ], $this->paginationMeta());
    }

    protected function paginationMeta(): array
    {
        if (!$this->resource instanceof \Illuminate\Pagination\LengthAwarePaginator) {
            return [];
        }

        return [
            'total' => $this->resource->total(),
            'per_page' => $this->resource->perPage(),
            'current_page' => $this->resource->currentPage(),
            'last_page' => $this->resource->lastPage(),
        ];
    }
}
