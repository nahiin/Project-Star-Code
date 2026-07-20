<?php

namespace App\Http\Middleware;

use App\Services\Permission\PermissionService;
use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class CheckModulePermission
{
    public function __construct(
        protected PermissionService $permissionService
    ) {}

    /**
     * Handle an incoming request.
     */
    public function handle(Request $request, Closure $next, ?string $permission = null): Response
    {
        $user = $request->user();

        // If no user, let auth middleware handle it
        if (!$user) {
            return $this->unauthorized($request);
        }

        // Get controller and method from route
        $route = $request->route();
        $action = $route->getActionName();

        // Skip if no controller action (closure routes)
        if ($action === 'Closure') {
            return $next($request);
        }

        // Parse controller and method
        [$controller, $method] = $this->parseAction($action);

        // Skip permission check for excluded controllers
        if ($this->isExcluded($controller)) {
            return $next($request);
        }

        $permissionKeys = array_filter([
            $permission,
            $route->getName(),
        ]);

        // Check frontend-managed permissions first, then fall back to legacy page permissions.
        if (!$this->permissionService->hasAccess($user, $controller, $method, $permissionKeys)) {
            return $this->unauthorized($request);
        }

        return $next($request);
    }

    /**
     * Parse action string to get controller and method.
     */
    protected function parseAction(string $action): array
    {
        // Format: App\Http\Controllers\Admin\ModuleController@index
        if (str_contains($action, '@')) {
            [$controllerClass, $method] = explode('@', $action);
            $controller = class_basename($controllerClass);
            return [$controller, $method];
        }

        // Format: App\Http\Controllers\Admin\ModuleController (invokable)
        $controller = class_basename($action);
        return [$controller, '__invoke'];
    }

    /**
     * Controllers to exclude from permission checking.
     */
    protected function isExcluded(string $controller): bool
    {
        $excluded = [
            'AuthController',
            'LoginController',
            'RegisterController',
            'ForgotPasswordController',
            'ResetPasswordController',
            'VerificationController',
            'DashboardController',
        ];

        return in_array($controller, $excluded);
    }

    /**
     * Return unauthorized response.
     */
    protected function unauthorized(Request $request): Response
    {
        if ($request->expectsJson() || $request->is('api/*')) {
            return response()->json([
                'success' => false,
                'message' => 'You do not have permission to access this resource.',
                'error' => 'unauthorized',
            ], 403);
        }

        abort(403, 'You do not have permission to access this page.');
    }
}
