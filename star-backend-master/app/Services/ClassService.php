<?php

namespace App\Services;

use App\Models\ClassModel;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Pagination\LengthAwarePaginator;

class ClassService
{
    public function getAllClasses(int $perPage = 15): LengthAwarePaginator
    {
        return ClassModel::with('creator')
            ->latest()
            ->paginate($perPage);
    }

    public function getClassById(int $id): ?ClassModel
    {
        return ClassModel::with('creator')->find($id);
    }

    public function createClass(array $data, int $userId): ClassModel
    {
        $data['created_by'] = $userId;
        return ClassModel::create($data);
    }

    public function updateClass(ClassModel $class, array $data): ClassModel
    {
        $class->update($data);
        return $class->fresh();
    }

    public function deleteClass(ClassModel $class): bool
    {
        return $class->delete();
    }

    public function searchClasses(string $query): Collection
    {
        return ClassModel::with('creator')
            ->where('name', 'like', "%{$query}%")
            ->orWhere('code', 'like', "%{$query}%")
            ->orWhere('instructor', 'like', "%{$query}%")
            ->get();
    }
}
