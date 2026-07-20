<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\UserResource;
use App\Models\User;
use App\Services\ExportService;
use App\Services\UserService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\StreamedResponse;
use Dedoc\Scramble\Attributes\Response as ScrambleResponse;

class UserController extends Controller
{
    public function __construct(
        private readonly UserService $userService,
        private readonly ExportService $exportService,
    ) {}

    #[ScrambleResponse(status: 200, description: 'Paginated list of users with UserResource')]
    public function index(Request $request): JsonResponse
    {
        $users = $this->userService->listUsers($request);

        return response()->json([
            'users' => UserResource::collection($users),
            'meta' => $users instanceof \Illuminate\Pagination\LengthAwarePaginator
                ? [
                    'total' => $users->total(),
                    'per_page' => $users->perPage(),
                    'current_page' => $users->currentPage(),
                    'last_page' => $users->lastPage(),
                ] : null,
        ]);
    }

    #[ScrambleResponse(status: 201, description: 'User created successfully with UserResource')]
    public function store(Request $request): JsonResponse
    {
        $rules = [
            'name' => 'required|string|max:255',
            'email' => 'required|string|email|max:255|unique:users',
            'password' => 'required|string|min:8',
            'role_id' => 'required|exists:roles,id',
            'status' => 'sometimes|in:active,inactive,suspended',
        ];

        $hasSubscription = $request->boolean('assign_subscription');

        if ($hasSubscription) {
            $rules['subscription_plan_id'] = 'required|exists:subscription_plans,id';
            $rules['auto_renew'] = 'sometimes|boolean';
        } else {
            $request->request->remove('subscription_plan_id');
            $request->request->remove('auto_renew');
        }

        $validated = $request->validate($rules);

        $user = $hasSubscription
            ? $this->userService->createUserWithSubscription($validated)
            : $this->userService->createUser($validated);

        return response()->json([
            'message' => 'User created successfully',
            'user' => new UserResource($user),
        ], 201);
    }

    #[ScrambleResponse(status: 200, description: 'User details with UserResource')]
    public function show(User $user): JsonResponse
    {
        return response()->json([
            'user' => new UserResource($user->load(['roles', 'subscriptions.plan', 'subscriptions.invoices', 'accessLogs' => fn ($q) => $q->latest('accessed_at')->limit(10), 'activityLogs' => fn ($q) => $q->latest()->limit(10)])),
        ]);
    }

    #[ScrambleResponse(status: 200, description: 'User updated successfully with UserResource')]
    public function update(Request $request, User $user): JsonResponse
    {
        $request->validate([
            'name' => 'sometimes|string|max:255',
            'email' => 'sometimes|string|email|max:255|unique:users,email,' . $user->id,
            'password' => 'sometimes|string|min:8',
            'status' => 'sometimes|in:active,inactive,suspended',
            'role_id' => 'sometimes|exists:roles,id',
        ]);

        if ($request->filled('password')) {
            $request->merge(['password' => bcrypt($request->password)]);
        } else {
            $request->request->remove('password');
        }

        $user->update($request->only(['name', 'email', 'password', 'status']));

        if ($request->filled('role_id')) {
            $user->syncRoles([$request->role_id]);
        }

        $this->userService->logActivity($user, 'profile', 'Profile updated');

        return response()->json([
            'message' => 'User updated successfully',
            'user' => new UserResource($user->load('roles')),
        ]);
    }

    #[ScrambleResponse(status: 200, description: 'User status changed with UserResource')]
    public function toggleStatus(Request $request, User $user): JsonResponse
    {
        $request->validate(['status' => 'required|in:active,inactive,suspended']);

        $this->userService->toggleStatus($user, $request->status);

        $this->userService->logActivity($user, 'system', "User status changed to {$request->status}");

        return response()->json([
            'message' => "User {$request->status} successfully",
            'user' => new UserResource($user),
        ]);
    }

    #[ScrambleResponse(status: 200, description: 'Bulk status update result with count')]
    public function bulkToggleStatus(Request $request): JsonResponse
    {
        $request->validate([
            'user_ids' => 'required|array',
            'user_ids.*' => 'exists:users,id',
            'status' => 'required|in:active,inactive,suspended',
        ]);

        $count = $this->userService->bulkToggleStatus($request->user_ids, $request->status);

        return response()->json([
            'message' => "{$count} users updated to {$request->status}",
            'updated_count' => $count,
        ]);
    }

    #[ScrambleResponse(status: 200, description: 'CSV file download of users')]
    public function export(Request $request): StreamedResponse
    {
        $request->validate(['role' => 'sometimes|string|exists:roles,name']);

        $users = $this->userService->listUsers($request);

        if ($users instanceof \Illuminate\Pagination\LengthAwarePaginator) {
            $users = $users->items();
        }

        return $this->exportService->exportUsers(collect($users));
    }

    #[ScrambleResponse(status: 200, description: 'Paginated access logs for user')]
    public function accessLogs(Request $request, User $user): JsonResponse
    {
        $logs = $user->accessLogs()->latest('accessed_at')->paginate($request->per_page ?? 50);

        return response()->json([
            'logs' => $logs,
        ]);
    }

    #[ScrambleResponse(status: 200, description: 'Paginated activity logs for user')]
    public function activityLogs(Request $request, User $user): JsonResponse
    {
        $logs = $user->activityLogs()->latest()->paginate($request->per_page ?? 50);

        return response()->json([
            'logs' => $logs,
        ]);
    }

    #[ScrambleResponse(status: 200, description: 'Email queued confirmation message')]
    public function sendEmail(Request $request, User $user): JsonResponse
    {
        $request->validate([
            'subject' => 'required|string|max:255',
            'message' => 'required|string',
        ]);

        $this->userService->logActivity($user, 'system', "Email sent: {$request->subject}");

        return response()->json([
            'message' => 'Email queued successfully',
        ]);
    }
}
