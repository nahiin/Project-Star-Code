<?php

namespace App\Services;

use App\Models\Session;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Pagination\LengthAwarePaginator;
use App\Services\Service;
use Illuminate\Database\Eloquent\Model;

class SessionService extends Service
{
    public function getAllResources(int $perPage = 15): LengthAwarePaginator
    {
        return Session::with('creator')
            ->latest()
            ->paginate($perPage);
    }

    public function findResourceById(int $id): ?Session
    {
        return Session::with('creator')->find($id);
    }

    public function createResource(array $data, int $userId): Session
    {
        $data['created_by'] = $userId;

        return Session::create($data);
    }

    public function updateResource(int $id, array $data): array
    {
        $successStatus = false;
        $response = "Session cannot be updated";
        $data = [];

        $session = $this->findResourceById($id);
        if(empty($session)) {
            return [$successStatus, $response, $data];
        }
        $session = $this->findResourceById($id);
        $session->update($data);
        $successStatus = true;
        $response = "Session updated successfully";

        return [$successStatus, $response, $session->fresh()];
    }

    public function deleteResource(Model $session): bool
    {
        return $session->delete();
    }

    public function searchResource(string $query): Collection
    {
        return Session::with('creator')
            ->where('name', 'like', "%{$query}%")
            ->get();
    }
}
