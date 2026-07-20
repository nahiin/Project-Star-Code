<?php

namespace App\Services;

use App\Models\Subscription\Invoice;
use Illuminate\Http\Request;

class InvoiceService
{
    public function listInvoices(Request $request)
    {
        $query = Invoice::with('subscription.user', 'subscription.plan');

        if ($request->filled('status')) {
            $query->where('status', $request->status);
        }

        if ($request->filled('user_subscription_id')) {
            $query->where('user_subscription_id', $request->user_subscription_id);
        }

        if ($request->filled('date_from')) {
            $query->whereDate('issued_date', '>=', $request->date_from);
        }

        if ($request->filled('date_to')) {
            $query->whereDate('issued_date', '<=', $request->date_to);
        }

        if ($request->filled('amount_min')) {
            $query->where('total', '>=', $request->amount_min);
        }

        if ($request->filled('amount_max')) {
            $query->where('total', '<=', $request->amount_max);
        }

        if ($request->filled('search')) {
            $search = $request->search;
            $query->where(function ($q) use ($search) {
                $q->where('invoice_number', 'like', "%{$search}%")
                  ->orWhereHas('subscription.user', fn ($uq) => $uq->where('name', 'like', "%{$search}%"));
            });
        }

        $sortField = $request->get('sort', 'issued_date');
        $sortDir = $request->get('direction', 'desc');
        $query->orderBy($sortField, $sortDir);

        return $request->filled('per_page')
            ? $query->paginate($request->per_page)
            : $query->get();
    }

    public function updateStatus(Invoice $invoice, string $status, ?string $paidDate = null, ?string $notes = null): Invoice
    {
        $updates = [
            'status' => $status,
            'notes' => $notes ?? $invoice->notes,
        ];

        if ($status === 'paid') {
            $updates['paid_date'] = $paidDate ?? now();
        }

        $invoice->update($updates);

        return $invoice;
    }

    public function createInvoice($subscription, $plan, string $type = 'new'): Invoice
    {
        return Invoice::create([
            'user_subscription_id' => $subscription->id,
            'invoice_number' => Invoice::generateInvoiceNumber(),
            'amount' => $plan->price,
            'tax' => 0,
            'total' => $plan->price,
            'currency' => $plan->currency,
            'status' => 'paid',
            'issued_date' => now(),
            'paid_date' => now(),
        ]);
    }

    public function statistics(): array
    {
        return [
            'total_invoices' => Invoice::count(),
            'total_revenue' => (float) Invoice::where('status', 'paid')->sum('total'),
            'pending_amount' => (float) Invoice::where('status', 'pending')->sum('total'),
            'refunded_amount' => (float) Invoice::where('status', 'refunded')->sum('total'),
            'by_status' => Invoice::selectRaw('status, COUNT(*) as count, SUM(total) as amount')
                ->groupBy('status')
                ->get()
                ->keyBy('status'),
        ];
    }

    public function userInvoices(int $userId)
    {
        return Invoice::whereHas('subscription', function ($query) use ($userId) {
            $query->where('user_id', $userId);
        })
        ->with('subscription.plan')
        ->orderByDesc('issued_date')
        ->get();
    }
}
