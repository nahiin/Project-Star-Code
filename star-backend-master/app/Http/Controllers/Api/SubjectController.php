<?php

namespace App\Http\Controllers\Api;

use App\Http\Requests\SubjectRequest;
use App\Http\Resources\SubjectResource;
use App\Http\Resources\SubjectCollection;
use App\Models\Subject;
use Illuminate\Http\Request;
use Illuminate\Http\Response;
use App\Http\Controllers\Controller;
use Dedoc\Scramble\Attributes\Response as ScrambleResponse;
use Illuminate\Support\Facades\Storage;

class SubjectController extends Controller
{
    /**
     * List all subjects
     *
     * Return a paginated list of subjects with search and sorting.
     */
    #[ScrambleResponse(status: 200, description: 'Paginated list of subjects')]
    public function index(Request $request)
    {
        $query = Subject::query();

        $searchableFields = ['name', 'description'];

        if ($request->filled('search') && !empty($searchableFields)) {
            $searchTerm = $request->search;

            $query->where(function ($q) use ($searchTerm, $searchableFields) {
                foreach ($searchableFields as $field) {
                    $q->orWhere($field, 'like', "%{$searchTerm}%");
                }
            });
        }

        $sortableFields = ['name', 'session_id', 'status'];
        if ($request->filled('sort') && in_array($request->sort, $sortableFields)) {
            $direction = $request->get('direction', 'asc');
            $direction = in_array($direction, ['asc', 'desc']) ? $direction : 'asc';
            $query->orderBy($request->sort, $direction);
        } else {
            $query->latest();
        }

        $perPage = $request->get('per_page', 15);
        $perPage = in_array((int) $perPage, [10, 15, 25, 50, 100]) ? (int) $perPage : 15;

        return new SubjectCollection($query->paginate($perPage));
    }

    /**
     * Create a new subject
     *
     * Create a subject with optional image upload.
     */
    #[ScrambleResponse(status: 201, description: 'Subject created successfully')]
    public function store(SubjectRequest $request)
    {
        $validatedData = $request->validated();
        $validatedData['created_by'] = auth()->id();

        if ($request->hasFile('image')) {
            $validatedData['image'] = $request->file('image')->store('subjects', 'public');
        }

        $subject = Subject::create($validatedData);

        return new SubjectResource($subject);
    }

    /**
     * Get subject details
     *
     * Return a single subject with its topics.
     */
    #[ScrambleResponse(status: 200, description: 'Subject details')]
    public function show(Subject $subject)
    {
        return new SubjectResource($subject);
    }

    /**
     * Update a subject
     *
     * Update a subject's details and optional image.
     */
    #[ScrambleResponse(status: 200, description: 'Subject updated successfully')]
    public function update(SubjectRequest $request, Subject $subject)
    {
        $validatedData = $request->validated();
        $validatedData['created_by'] = auth()->id();

        if ($request->hasFile('image')) {
            if ($subject->image) {
                Storage::disk('public')->delete($subject->image);
            }
            $validatedData['image'] = $request->file('image')->store('subjects', 'public');
        }

        $subject->update($validatedData);

        return new SubjectResource($subject);
    }

    /**
     * Delete a subject
     *
     * Permanently delete a subject and its image.
     */
    #[ScrambleResponse(status: 204, description: 'No content - subject deleted successfully')]
    public function destroy(Subject $subject)
    {
        if ($subject->image) {
            Storage::disk('public')->delete($subject->image);
        }

        $subject->delete();

        return response()->json(null, Response::HTTP_NO_CONTENT);
    }
}
