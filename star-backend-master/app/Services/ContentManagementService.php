<?php

namespace App\Services;

use App\Models\ContentItem;
use App\Models\Topic;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;

class ContentManagementService
{
    public function listTopics(Request $request)
    {
        $query = Topic::with(['subject', 'creator', 'contentItems' => fn ($q) => $q->where('status', 'active')]);

        if ($request->filled('subject_id')) {
            $query->where('subject_id', $request->subject_id);
        }

        if ($request->filled('status')) {
            $query->where('status', $request->status);
        }

        $query->orderBy('sequence');

        return $request->filled('per_page')
            ? $query->paginate($request->per_page)
            : $query->get();
    }

    public function createTopic(array $data, int $userId): Topic
    {
        $data['created_by'] = $userId;
        return Topic::create($data);
    }

    public function updateTopic(Topic $topic, array $data): Topic
    {
        $topic->update($data);
        return $topic;
    }

    public function deleteTopic(Topic $topic): void
    {
        $topic->contentItems()->delete();
        $topic->delete();
    }

    public function listContentItems(Request $request)
    {
        $query = ContentItem::with(['topic.subject', 'creator']);

        if ($request->filled('topic_id')) {
            $query->where('topic_id', $request->topic_id);
        }

        if ($request->filled('type')) {
            $query->where('type', $request->type);
        }

        if ($request->filled('status')) {
            $query->where('status', $request->status);
        }

        $query->orderBy('sequence');

        return $request->filled('per_page')
            ? $query->paginate($request->per_page)
            : $query->get();
    }

    public function createContentItem(array $data, int $userId): ContentItem
    {
        $data['created_by'] = $userId;

        if (!empty($data['file'])) {
            $path = $data['file']->store('content', 'public');
            $data['file_path'] = $path;
            $data['file_url'] = Storage::url($path);
            $data['mime_type'] = $data['file']->getMimeType();
            $data['file_size'] = $data['file']->getSize();
            unset($data['file']);
        }

        return ContentItem::create($data);
    }

    public function updateContentItem(ContentItem $item, array $data): ContentItem
    {
        if (!empty($data['file'])) {
            if ($item->file_path) {
                Storage::disk('public')->delete($item->file_path);
            }

            $path = $data['file']->store('content', 'public');
            $data['file_path'] = $path;
            $data['file_url'] = Storage::url($path);
            $data['mime_type'] = $data['file']->getMimeType();
            $data['file_size'] = $data['file']->getSize();
            unset($data['file']);
        }

        $item->update($data);
        return $item;
    }

    public function deleteContentItem(ContentItem $item): void
    {
        if ($item->file_path) {
            Storage::disk('public')->delete($item->file_path);
        }
        $item->delete();
    }
}
