<?php


namespace App\Services;
use Illuminate\Database\Eloquent\Model;

abstract class Service {

abstract function getAllResources(int $perpage=15);
abstract function findResourceById(int $id);
abstract function createResource(array $data, int $userId);
abstract function updateResource(int $id, array $data);
abstract function deleteResource(Model $model);
abstract function searchResource(string $query);

}