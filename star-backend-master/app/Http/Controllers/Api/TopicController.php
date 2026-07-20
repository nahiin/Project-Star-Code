<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\TopicResource;
use App\Models\Topic;
use App\Services\ContentManagementService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Dedoc\Scramble\Attributes\Response as ScrambleResponse;

class TopicController extends Controller
{
    public function __construct(private readonly ContentManagementService $contentService) {}

    /**
     * List all topics
     *
     * Return a paginated list of topics with optional subject and status filters.
     */
    #[ScrambleResponse(status: 200, description: 'Paginated list of topics')]
    public function index(Request $request): JsonResponse
    {
        $request->validate([
            'subject_id' => 'sometimes|exists:subjects,id',
            'status' => 'sometimes|in:active,inactive',
            'per_page' => 'sometimes|integer|min:1|max:100',
        ]);

        $topics = $this->contentService->listTopics($request);

        return response()->json([
            'topics' => TopicResource::collection($topics),
        ]);
    }

    /**
     * Get topic details
     *
     * Return a single topic with its subject, creator, and active content items.
     */
    #[ScrambleResponse(status: 200, description: 'Topic details with subject and content items')]
    public function show(Topic $topic): JsonResponse
    {
        return response()->json([
            'topic' => new TopicResource($topic->load(['subject', 'creator', 'contentItems' => fn ($q) => $q->where('status', 'active')])),
        ]);
    }

    /**
     * Create a new topic
     *
     * Create a topic under a subject.
     */
    #[ScrambleResponse(status: 201, description: 'Topic created successfully')]
    public function store(Request $request): JsonResponse
    {
        $request->validate([
            'subject_id' => 'required|exists:subjects,id',
            'name' => 'required|string|max:255',
            'description' => 'sometimes|string',
            'sequence' => 'sometimes|integer|min:0',
            'status' => 'sometimes|in:active,inactive',
        ]);

        $topic = $this->contentService->createTopic($request->all(), auth()->id());

        return response()->json([
            'message' => 'Topic created successfully',
            'topic' => new TopicResource($topic),
        ], 201);
    }

    /**
     * Update a topic
     *
     * Update a topic's details.
     */
    #[ScrambleResponse(status: 200, description: 'Topic updated successfully')]
    public function update(Request $request, Topic $topic): JsonResponse
    {
        $request->validate([
            'subject_id' => 'sometimes|exists:subjects,id',
            'name' => 'sometimes|string|max:255',
            'description' => 'sometimes|string',
            'sequence' => 'sometimes|integer|min:0',
            'status' => 'sometimes|in:active,inactive',
        ]);

        $topic = $this->contentService->updateTopic($topic, $request->all());

        return response()->json([
            'message' => 'Topic updated successfully',
            'topic' => new TopicResource($topic),
        ]);
    }

    /**
     * Delete a topic
     *
     * Permanently delete a topic.
     */
    #[ScrambleResponse(status: 200, description: 'Topic deleted successfully')]
    public function destroy(Topic $topic): JsonResponse
    {
        $this->contentService->deleteTopic($topic);

        return response()->json([
            'message' => 'Topic deleted successfully',
        ]);
    }
}
