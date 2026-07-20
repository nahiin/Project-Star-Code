<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreSessionRequest;
use App\Http\Requests\UpdateSessionRequest;
use App\Models\Session;
use App\Services\SessionService;
use Illuminate\Http\Request;
use Dedoc\Scramble\Attributes\Response as ScrambleResponse;

class SessionController extends Controller
{
    public function __construct(private readonly SessionService $sessionService) {}

    #[ScrambleResponse(status: 200, description: 'Paginated list of sessions')]
    public function index(Request $request)
    {
        $perPage = $request->input('per_page', 15);
        $search = $request->input('search');

        if ($search) {
            $sessions = $this->sessionService->searchResource($search);
        } else {
            $sessions = $this->sessionService->getAllResources($perPage);
        }

        return response()->json([
            'success' => true,
            'message' => 'Sessions retrieved successfully',
            'data' => $sessions,
        ]);
    }

    #[ScrambleResponse(status: 200, description: 'Session details')]
    public function show(Session $session)
    {
        return response()->json([
            'success' => true,
            'message' => 'Session retrieved successfully',
            'data' => $session->load('creator'),
        ]);
    }

    #[ScrambleResponse(status: 201, description: 'Session created successfully')]
    public function store(StoreSessionRequest $request)
    {
        $session = $this->sessionService->createResource($request->validated(), $request->user()->id);

        return response()->json([
            'success' => true,
            'message' => 'Session created successfully',
            'data' => $session,
        ], 201);
    }

    #[ScrambleResponse(status: 200, description: 'Session updated successfully')]
    public function update(UpdateSessionRequest $request, Session $session)
    {
        $session->update($request->validated());

        return response()->json([
            'success' => true,
            'message' => 'Session updated successfully',
            'data' => $session->fresh(),
        ]);
    }

    #[ScrambleResponse(status: 200, description: 'Session deleted successfully')]
    public function destroy(Session $session)
    {
        $this->sessionService->deleteResource($session);

        return response()->json([
            'success' => true,
            'message' => 'Session deleted successfully',
        ]);
    }
}
