<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\ContentItemResource;
use App\Models\ContentItem;
use App\Services\ContentManagementService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Dedoc\Scramble\Attributes\Response as ScrambleResponse;

class ContentItemController extends Controller
{
    public function __construct(private readonly ContentManagementService $contentService) {}

    /**
     * List all content items
     *
     * Return a paginated list of content items with optional topic, type, and status filters.
     */
    #[ScrambleResponse(status: 200, description: 'Paginated list of content items')]
    public function index(Request $request): JsonResponse
    {
        $request->validate([
            'topic_id' => 'sometimes|exists:topics,id',
            'type' => 'sometimes|in:video,document,test,live',
            'status' => 'sometimes|in:active,inactive',
            'per_page' => 'sometimes|integer|min:1|max:100',
        ]);

        $items = $this->contentService->listContentItems($request);

        return response()->json([
            'content_items' => ContentItemResource::collection($items),
        ]);
    }

    /**
     * Get content item details
     *
     * Return a single content item with its topic and creator.
     */
    #[ScrambleResponse(status: 200, description: 'Content item details with topic and creator')]
    public function show(ContentItem $contentItem): JsonResponse
    {
        return response()->json([
            'content_item' => new ContentItemResource($contentItem->load(['topic.subject', 'creator'])),
        ]);
    }

    /**
     * Create a new content item
     *
     * Create a content item with optional file upload.
     */
    #[ScrambleResponse(status: 201, description: 'Content item created successfully')]
    public function store(Request $request): JsonResponse
    {
        $request->validate([
            'topic_id' => 'required|exists:topics,id',
            'type' => 'required|in:video,document,test,live',
            'title' => 'required|string|max:255',
            'description' => 'sometimes|string',
            'file' => 'sometimes|file|max:204800', // 200MB max
            'duration' => 'sometimes|integer|min:0',
            'status' => 'sometimes|in:active,inactive',
            'sequence' => 'sometimes|integer|min:0',
        ]);

        $item = $this->contentService->createContentItem($request->all(), auth()->id());

        return response()->json([
            'message' => 'Content item created successfully',
            'content_item' => new ContentItemResource($item),
        ], 201);
    }

    /**
     * Update a content item
     *
     * Update a content item's details and optional file.
     */
    #[ScrambleResponse(status: 200, description: 'Content item updated successfully')]
    public function update(Request $request, ContentItem $contentItem): JsonResponse
    {
        $request->validate([
            'topic_id' => 'sometimes|exists:topics,id',
            'type' => 'sometimes|in:video,document,test,live',
            'title' => 'sometimes|string|max:255',
            'description' => 'sometimes|string',
            'file' => 'sometimes|file|max:204800',
            'duration' => 'sometimes|integer|min:0',
            'status' => 'sometimes|in:active,inactive',
            'sequence' => 'sometimes|integer|min:0',
        ]);

        $item = $this->contentService->updateContentItem($contentItem, $request->all());

        return response()->json([
            'message' => 'Content item updated successfully',
            'content_item' => new ContentItemResource($item),
        ]);
    }

    /**
     * Delete a content item
     *
     * Permanently delete a content item and its file.
     */
    #[ScrambleResponse(status: 200, description: 'Content item deleted successfully')]
    public function destroy(ContentItem $contentItem): JsonResponse
    {
        $this->contentService->deleteContentItem($contentItem);

        return response()->json([
            'message' => 'Content item deleted successfully',
        ]);
    }
}
