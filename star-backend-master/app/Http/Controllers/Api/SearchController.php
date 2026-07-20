<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\ClassModel;
use App\Models\Session;
use App\Models\Subject;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Dedoc\Scramble\Attributes\Response as ScrambleResponse;

class SearchController extends Controller
{
    /**
     * Global admin search
     *
     * Search across users, classes, sessions, and subjects by name or email.
     */
    #[ScrambleResponse(status: 200, description: 'Global search results across users, classes, sessions, subjects')]
    public function index(Request $request): JsonResponse
    {
        $request->validate([
            'q' => 'required|string|min:1',
            'limit' => 'sometimes|integer|min:1|max:100'
        ]);

        $query = $request->input('q');
        $limit = $request->input('limit', 10);

        $results = [
            'users' => $this->searchUsers($query, $limit),
            'classes' => $this->searchClasses($query, $limit),
            'sessions' => $this->searchSessions($query, $limit),
            'subjects' => $this->searchSubjects($query, $limit),
        ];

        // Remove empty results
        $results = array_filter($results, function ($items) {
            return !empty($items);
        });

        return response()->json([
            'query' => $query,
            'results' => $results,
            'total' => collect($results)->sum(function ($items) {
                return count($items);
            })
        ]);
    }

    /**
     * Search users by name or email.
     */
    private function searchUsers(string $query, int $limit): array
    {
        return User::where('name', 'like', "%{$query}%")
            ->orWhere('email', 'like', "%{$query}%")
            ->limit($limit)
            ->get(['id', 'name', 'email'])
            ->map(function ($user) {
                return [
                    'id' => $user->id,
                    'title' => $user->name,
                    'subtitle' => $user->email,
                    'type' => 'User',
                    'url' => '/users/' . $user->id
                ];
            })
            ->toArray();
    }

    /**
     * Search classes by name.
     */
    private function searchClasses(string $query, int $limit): array
    {
        return ClassModel::where('name', 'like', "%{$query}%")
            ->limit($limit)
            ->get(['id', 'name'])
            ->map(function ($class) {
                return [
                    'id' => $class->id,
                    'title' => $class->name,
                    'type' => 'Class',
                    'url' => '/classes/' . $class->id
                ];
            })
            ->toArray();
    }

    /**
     * Search sessions by name.
     */
    private function searchSessions(string $query, int $limit): array
    {
        return Session::where('name', 'like', "%{$query}%")
            ->limit($limit)
            ->get(['id', 'name'])
            ->map(function ($session) {
                return [
                    'id' => $session->id,
                    'title' => $session->name,
                    'type' => 'Session',
                    'url' => '/sessions/' . $session->id
                ];
            })
            ->toArray();
    }

    /**
     * Search subjects by name.
     */
    private function searchSubjects(string $query, int $limit): array
    {
        return Subject::where('name', 'like', "%{$query}%")
            ->limit($limit)
            ->get(['id', 'name'])
            ->map(function ($subject) {
                return [
                    'id' => $subject->id,
                    'title' => $subject->name,
                    'type' => 'Subject',
                    'url' => '/subjects/' . $subject->id
                ];
            })
            ->toArray();
    }
}
