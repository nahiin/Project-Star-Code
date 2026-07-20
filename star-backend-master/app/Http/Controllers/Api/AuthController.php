<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\LoginRequest;
use App\Http\Requests\RegisterRequest;
use App\Http\Resources\UserResource;
use App\Services\AuthService;
use App\Services\Permission\PermissionService;
use App\Services\UserService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Dedoc\Scramble\Attributes\Response as ScrambleResponse;

class AuthController extends Controller
{
    public function __construct(
        private readonly AuthService $authService,
        private readonly PermissionService $permissionService,
        private readonly UserService $userService,
    ) {}

    /**
     * Register a new user
     *
     * Create a new user account with email and password. Returns the created user.
     */
    #[ScrambleResponse(status: 201, description: 'User registered successfully with token')]
    public function register(RegisterRequest $request): JsonResponse
    {
        $user = $this->authService->register($request->validated());

        return response()->json([
            'message' => 'User registered successfully',
            'user' => new UserResource($user->load('roles')),
        ], 201);
    }

    /**
     * Login with credentials
     *
     * Authenticate a user with email and password. Returns user data and access token.
     */
    #[ScrambleResponse(status: 200, description: 'Login successful with user and token')]
    public function login(LoginRequest $request): JsonResponse
    {
        $result = $this->authService->login($request->validated());

        $this->userService->logAccess($result['user'], 'login');
        $result['user']->update(['last_login_at' => now()]);

        return response()->json([
            'message' => 'Login successful',
            'user' => new UserResource($result['user']),
            'token' => $result['token'],
        ]);
    }

    /**
     * Logout current user
     *
     * Revoke the current access token and log the user out.
     */
    #[ScrambleResponse(status: 200, description: 'Logged out successfully')]
    public function logout(Request $request): JsonResponse
    {
        $user = $request->user();
        $this->userService->logAccess($user, 'logout');
        $this->authService->logout($user);

        return response()->json([
            'message' => 'Logged out successfully'
        ]);
    }

    /**
     * Get authenticated user profile
     *
     * Return the current user's profile including roles, permissions, subscriptions, and recent activity logs.
     */
    #[ScrambleResponse(status: 200, description: 'Authenticated user profile with roles, permissions, subscriptions')]
    public function profile(Request $request): UserResource
    {
        $user = $request->user()->load([
            'roles.permissions',
            'subscriptions.plan',
            'subscriptions.invoices',
            'accessLogs' => fn ($q) => $q->latest('accessed_at')->limit(10),
            'activityLogs' => fn ($q) => $q->latest()->limit(10),
        ]);

        return new UserResource($user);
    }
}
