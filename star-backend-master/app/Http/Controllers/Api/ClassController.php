<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreClassRequest;
use App\Http\Requests\UpdateClassRequest;
use App\Http\Resources\ClassResource;
use App\Models\ClassModel;
use App\Services\ClassService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Dedoc\Scramble\Attributes\Response as ScrambleResponse;

class ClassController extends Controller
{
    public function __construct(private readonly ClassService $classService) {}

    /**
     * List all classes
     *
     * Return a paginated list of classes.
     */
    #[ScrambleResponse(status: 200, description: 'Paginated list of classes')]
    public function index(Request $request): AnonymousResourceCollection
    {
        $perPage = $request->integer('per_page', 15);
        $classes = $this->classService->getAllClasses($perPage);

        return ClassResource::collection($classes);
    }

    /**
     * Create a new class
     *
     * Create a class with validated data.
     */
    #[ScrambleResponse(status: 201, description: 'Class created successfully')]
    public function store(StoreClassRequest $request): JsonResponse
    {
        
        $class = $this->classService->createClass(
            $request->validated(),
            $request->user()->id
        );

        return (new ClassResource($class))
            ->response()
            ->setStatusCode(201);
    }

    /**
     * Get class details
     *
     * Return a single class with its creator and subjects.
     */
    #[ScrambleResponse(status: 200, description: 'Class details with creator')]
    public function show(ClassModel $class): ClassResource
    {

        return new ClassResource($class->load('creator'));
    }

    /**
     * Update a class
     *
     * Update a class's details.
     */
    #[ScrambleResponse(status: 200, description: 'Class updated successfully')]
    public function update(UpdateClassRequest $request, ClassModel $class): ClassResource
    {

        $updatedClass = $this->classService->updateClass(
            $class,
            $request->validated()
        );

        return new ClassResource($updatedClass);
    }

    /**
     * Delete a class
     *
     * Permanently delete a class.
     */
    #[ScrambleResponse(status: 200, description: 'Class deleted successfully')]
    public function destroy(ClassModel $class): JsonResponse
    {

        $this->classService->deleteClass($class);

        return response()->json([
            'message' => 'Class deleted successfully'
        ], 200);
    }

    /**
     * Assign subjects to a class
     *
     * Sync subjects to a class, replacing any existing assignments.
     */
    #[ScrambleResponse(status: 200, description: 'Subjects assigned to class successfully')]
    public function assignSubjects(Request $request, ClassModel $class): JsonResponse
    {
        $request->validate([
            'subject_ids' => 'required|array',
            'subject_ids.*' => 'exists:subjects,id',
        ]);

        $class->subjects()->sync($request->subject_ids);

        return response()->json([
            'message' => 'Subjects assigned successfully',
        ], 200);
    }
}
