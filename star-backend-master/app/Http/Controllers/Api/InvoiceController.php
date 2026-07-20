<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\InvoiceCollection;
use App\Http\Resources\InvoiceResource;
use App\Models\Subscription\Invoice;
use App\Services\ExportService;
use App\Services\InvoiceService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\StreamedResponse;
use Dedoc\Scramble\Attributes\Response as ScrambleResponse;

class InvoiceController extends Controller
{
    public function __construct(
        private readonly InvoiceService $invoiceService,
        private readonly ExportService $exportService,
    ) {}

    #[ScrambleResponse(status: 200, description: 'Paginated list of invoices with filters')]
    public function index(Request $request): InvoiceCollection
    {
        $request->validate([
            'status' => 'sometimes|in:pending,paid,failed,refunded',
            'user_subscription_id' => 'sometimes|exists:user_subscriptions,id',
            'date_from' => 'sometimes|date',
            'date_to' => 'sometimes|date',
            'amount_min' => 'sometimes|numeric|min:0',
            'amount_max' => 'sometimes|numeric|min:0',
            'search' => 'sometimes|string',
            'per_page' => 'sometimes|integer|min:1|max:100',
            'sort' => 'sometimes|string',
            'direction' => 'sometimes|in:asc,desc',
        ]);

        return new InvoiceCollection(
            $this->invoiceService->listInvoices($request)
        );
    }

    #[ScrambleResponse(status: 200, description: 'User invoices list')]
    public function userInvoices(): JsonResponse
    {
        $invoices = $this->invoiceService->userInvoices(auth()->user()->id);

        return response()->json([
            'invoices' => InvoiceResource::collection($invoices),
        ]);
    }

    #[ScrambleResponse(status: 200, description: 'Single invoice details')]
    public function show(Invoice $invoice): JsonResponse
    {
        $invoice->load('subscription.user', 'subscription.plan');

        return response()->json([
            'invoice' => new InvoiceResource($invoice),
        ]);
    }

    #[ScrambleResponse(status: 200, description: 'Invoice status updated successfully')]
    public function updateStatus(Request $request, Invoice $invoice): JsonResponse
    {
        $request->validate([
            'status' => 'required|in:paid,failed,refunded',
            'paid_date' => 'sometimes|date',
            'notes' => 'sometimes|string',
        ]);

        if ($request->status === 'refunded' && $invoice->status !== 'paid') {
            return response()->json([
                'message' => 'Only paid invoices can be refunded',
            ], 422);
        }

        $messages = [
            'paid' => 'Invoice marked as paid',
            'failed' => 'Invoice marked as failed',
            'refunded' => 'Invoice refunded successfully',
        ];

        $invoice = $this->invoiceService->updateStatus(
            $invoice,
            $request->status,
            $request->input('paid_date'),
            $request->input('notes')
        );

        return response()->json([
            'message' => $messages[$request->status],
            'invoice' => new InvoiceResource($invoice),
        ]);
    }

    #[ScrambleResponse(status: 200, description: 'Invoice statistics overview')]
    public function statistics(): JsonResponse
    {
        return response()->json(
            $this->invoiceService->statistics()
        );
    }

    #[ScrambleResponse(status: 200, description: 'CSV file download of invoices')]
    public function exportAll(Request $request): StreamedResponse
    {
        $request->validate([
            'status' => 'sometimes|in:pending,paid,failed,refunded',
            'date_from' => 'sometimes|date',
            'date_to' => 'sometimes|date',
        ]);

        $invoices = $this->invoiceService->listInvoices($request);
        if ($invoices instanceof \Illuminate\Pagination\LengthAwarePaginator) {
            $invoices = $invoices->items();
        }

        return $this->exportService->exportInvoices(collect($invoices));
    }

    #[ScrambleResponse(status: 200, description: 'CSV file download of selected invoices')]
    public function exportSelected(Request $request): StreamedResponse
    {
        $request->validate([
            'ids' => 'required|array',
            'ids.*' => 'exists:invoices,id',
        ]);

        $invoices = Invoice::with('subscription.user', 'subscription.plan')
            ->whereIn('id', $request->ids)
            ->orderByDesc('issued_date')
            ->get();

        return $this->exportService->exportInvoices($invoices);
    }
}
