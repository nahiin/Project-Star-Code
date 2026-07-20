<?php

use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\ClassController;
use App\Http\Controllers\Api\SessionController;
use App\Http\Middleware\CheckModulePermission;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Api\SubjectController;

Route::prefix('v1')->group(function () {
    Route::post('/register', [AuthController::class, 'register']);
    Route::post('/login', [AuthController::class, 'login']);

    Route::middleware('auth:api')->group(function () {
        Route::post('/logout', [AuthController::class, 'logout']);
        Route::get('/auth/profile', [AuthController::class, 'profile']);

        Route::get('/dashboard', [\App\Http\Controllers\Api\DashboardController::class, 'index']);

        Route::get('/search', [\App\Http\Controllers\Api\SearchController::class, 'index']);

        // Subscription Plans
        Route::prefix('subscription-plans')->middleware([CheckModulePermission::class])->group(function () {
            Route::get('/', [\App\Http\Controllers\Api\SubscriptionPlanController::class, 'index']);
            Route::post('/', [\App\Http\Controllers\Api\SubscriptionPlanController::class, 'store']);
            Route::get('/{plan}', [\App\Http\Controllers\Api\SubscriptionPlanController::class, 'show']);
            Route::put('/{plan}', [\App\Http\Controllers\Api\SubscriptionPlanController::class, 'update']);
            Route::delete('/{plan}', [\App\Http\Controllers\Api\SubscriptionPlanController::class, 'destroy']);
        });

        // Subscriptions (user subscriptions)
        Route::prefix('subscriptions')->middleware([CheckModulePermission::class])->group(function () {
            Route::get('/', [\App\Http\Controllers\Api\UserSubscriptionController::class, 'index']);
            Route::get('/my', [\App\Http\Controllers\Api\UserSubscriptionController::class, 'userSubscriptions']);
            Route::get('/my/active', [\App\Http\Controllers\Api\UserSubscriptionController::class, 'activeSubscription']);
            Route::post('/', [\App\Http\Controllers\Api\UserSubscriptionController::class, 'subscribe']);
            Route::post('/bulk-action', [\App\Http\Controllers\Api\UserSubscriptionController::class, 'bulkAction']);
            Route::get('/export', [\App\Http\Controllers\Api\UserSubscriptionController::class, 'export']);
            Route::get('/active/count', [\App\Http\Controllers\Api\UserSubscriptionController::class, 'activeCount']);
            Route::get('/active/by-user', [\App\Http\Controllers\Api\UserSubscriptionController::class, 'activeSubscriptionsByUser']);
            Route::post('/{subscription}/cancel', [\App\Http\Controllers\Api\UserSubscriptionController::class, 'cancel']);
            Route::post('/{subscription}/renew', [\App\Http\Controllers\Api\UserSubscriptionController::class, 'renew']);
            Route::post('/{subscription}/upgrade', [\App\Http\Controllers\Api\UserSubscriptionController::class, 'upgrade']);
        });

        // Invoices
        Route::prefix('invoices')->middleware([CheckModulePermission::class])->group(function () {
            Route::get('/export', [\App\Http\Controllers\Api\InvoiceController::class, 'exportAll']);
            Route::post('/export/selected', [\App\Http\Controllers\Api\InvoiceController::class, 'exportSelected']);
            Route::get('/statistics', [\App\Http\Controllers\Api\InvoiceController::class, 'statistics']);
            Route::get('/my', [\App\Http\Controllers\Api\InvoiceController::class, 'userInvoices']);
            Route::get('/', [\App\Http\Controllers\Api\InvoiceController::class, 'index']);
            Route::get('/{invoice}', [\App\Http\Controllers\Api\InvoiceController::class, 'show']);
            Route::post('/{invoice}/status', [\App\Http\Controllers\Api\InvoiceController::class, 'updateStatus']);
        });

        // Permissions
        Route::prefix('permissions')->middleware([CheckModulePermission::class.':permission.manage'])->group(function () {
            Route::get('/matrix', [\App\Http\Controllers\Api\RolePermissionController::class, 'index']);
            Route::post('/matrix', [\App\Http\Controllers\Api\RolePermissionController::class, 'update']);
            Route::post('/matrix/bulk', [\App\Http\Controllers\Api\RolePermissionController::class, 'bulkUpdate']);

            Route::get('/', [\App\Http\Controllers\Api\RolePermissionController::class, 'permissions']);
            Route::post('/store', [\App\Http\Controllers\Api\RolePermissionController::class, 'storePermission']);
            Route::get('/{permission}', [\App\Http\Controllers\Api\RolePermissionController::class, 'showPermission'])->whereNumber('permission');
            Route::put('/{permission}', [\App\Http\Controllers\Api\RolePermissionController::class, 'updatePermissionRecord'])->whereNumber('permission');
            Route::delete('/{permission}', [\App\Http\Controllers\Api\RolePermissionController::class, 'destroyPermission'])->whereNumber('permission');

            Route::get('/roles', [\App\Http\Controllers\Api\RolePermissionController::class, 'roles']);
            Route::post('/roles', [\App\Http\Controllers\Api\RolePermissionController::class, 'store']);
            Route::put('/roles/{role}', [\App\Http\Controllers\Api\RolePermissionController::class, 'updateRole'])->whereNumber('role');
            Route::delete('/roles/{role}', [\App\Http\Controllers\Api\RolePermissionController::class, 'destroyRole'])->whereNumber('role');
            Route::put('/roles/{role}/permissions', [\App\Http\Controllers\Api\RolePermissionController::class, 'syncRolePermissions'])->whereNumber('role');
            Route::put('/users/{user}/roles', [\App\Http\Controllers\Api\RolePermissionController::class, 'syncUserRoles'])->whereNumber('user');
        });

        // CRUD routes with permission check
        Route::middleware([CheckModulePermission::class])->group(function () {
            Route::prefix('classes')->group(function () {
                Route::get('/', [ClassController::class, 'index']);
                Route::post('/', [ClassController::class, 'store']);
                Route::get('/{class}', [ClassController::class, 'show']);
                Route::put('/{class}', [ClassController::class, 'update']);
                Route::delete('/{class}', [ClassController::class, 'destroy']);
                Route::post('/{class}/assign-subjects', [ClassController::class, 'assignSubjects']);
            });

            Route::prefix('sessions')->group(function () {
                Route::get('/', [SessionController::class, 'index']);
                Route::post('/', [SessionController::class, 'store']);
                Route::get('/{session}', [SessionController::class, 'show']);
                Route::put('/{session}', [SessionController::class, 'update']);
                Route::delete('/{session}', [SessionController::class, 'destroy']);
            });

            Route::prefix('subjects')->group(function () {
                Route::get('/', [SubjectController::class, 'index']);
                Route::post('/', [SubjectController::class, 'store']);
                Route::get('/{subject}', [SubjectController::class, 'show']);
                Route::put('/{subject}', [SubjectController::class, 'update']);
                Route::delete('/{subject}', [SubjectController::class, 'destroy']);
            });

            Route::prefix('users')->group(function () {
                Route::get('/', [\App\Http\Controllers\Api\UserController::class, 'index']);
                Route::post('/', [\App\Http\Controllers\Api\UserController::class, 'store']);
                Route::post('/bulk-status', [\App\Http\Controllers\Api\UserController::class, 'bulkToggleStatus']);
                Route::get('/export', [\App\Http\Controllers\Api\UserController::class, 'export']);

                Route::get('/{user}', [\App\Http\Controllers\Api\UserController::class, 'show']);
                Route::put('/{user}', [\App\Http\Controllers\Api\UserController::class, 'update']);
                Route::patch('/{user}/status', [\App\Http\Controllers\Api\UserController::class, 'toggleStatus']);
                Route::get('/{user}/access-logs', [\App\Http\Controllers\Api\UserController::class, 'accessLogs']);
                Route::get('/{user}/activity-logs', [\App\Http\Controllers\Api\UserController::class, 'activityLogs']);
                Route::post('/{user}/email', [\App\Http\Controllers\Api\UserController::class, 'sendEmail']);
            });

            Route::prefix('topics')->group(function () {
                Route::get('/', [\App\Http\Controllers\Api\TopicController::class, 'index']);
                Route::post('/', [\App\Http\Controllers\Api\TopicController::class, 'store']);
                Route::get('/{topic}', [\App\Http\Controllers\Api\TopicController::class, 'show']);
                Route::put('/{topic}', [\App\Http\Controllers\Api\TopicController::class, 'update']);
                Route::delete('/{topic}', [\App\Http\Controllers\Api\TopicController::class, 'destroy']);
            });

            Route::prefix('content')->group(function () {
                Route::get('/', [\App\Http\Controllers\Api\ContentItemController::class, 'index']);
                Route::post('/', [\App\Http\Controllers\Api\ContentItemController::class, 'store']);
                Route::get('/{contentItem}', [\App\Http\Controllers\Api\ContentItemController::class, 'show']);
                Route::put('/{contentItem}', [\App\Http\Controllers\Api\ContentItemController::class, 'update']);
                Route::delete('/{contentItem}', [\App\Http\Controllers\Api\ContentItemController::class, 'destroy']);
            });
        });
    });
});
