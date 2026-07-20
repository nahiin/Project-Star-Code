<?php

namespace App\Services;

use Illuminate\Support\Collection;
use Symfony\Component\HttpFoundation\StreamedResponse;

class ExportService
{
    public function csv(Collection $rows, array $headers, string $filename = 'export.csv'): StreamedResponse
    {
        $callback = function () use ($rows, $headers) {
            $file = fopen('php://output', 'w');
            fputcsv($file, $headers);

            foreach ($rows as $row) {
                fputcsv($file, $row);
            }

            fclose($file);
        };

        return new StreamedResponse($callback, 200, [
            'Content-Type' => 'text/csv',
            'Content-Disposition' => "attachment; filename=\"{$filename}\"",
        ]);
    }

    public function exportUsers(Collection $users): StreamedResponse
    {
        $headers = ['ID', 'Name', 'Email', 'Role', 'Status', 'Created At'];
        $rows = $users->map(fn ($user) => [
            $user->id,
            $user->name,
            $user->email,
            $user->relationLoaded('roles') ? $user->roles->pluck('name')->implode(', ') : '',
            $user->status,
            $user->created_at?->toDateTimeString(),
        ]);

        return $this->csv($rows, $headers, 'users.csv');
    }

    public function exportSubscriptions(Collection $subscriptions): StreamedResponse
    {
        $headers = ['ID', 'User', 'Email', 'Plan', 'Status', 'Amount', 'Started At', 'Ends At', 'Auto Renew'];
        $rows = $subscriptions->map(fn ($sub) => [
            $sub->id,
            $sub->user?->name,
            $sub->user?->email,
            $sub->plan?->name,
            $sub->status,
            $sub->amount_paid,
            $sub->started_at?->toDateTimeString(),
            $sub->ends_at?->toDateTimeString(),
            $sub->auto_renew ? 'Yes' : 'No',
        ]);

        return $this->csv($rows, $headers, 'subscriptions.csv');
    }

    public function exportInvoices(Collection $invoices): StreamedResponse
    {
        $headers = ['ID', 'Invoice No', 'User', 'Amount', 'Tax', 'Total', 'Currency', 'Status', 'Issued Date', 'Paid Date'];
        $rows = $invoices->map(fn ($inv) => [
            $inv->id,
            $inv->invoice_number,
            $inv->subscription?->user?->name,
            $inv->amount,
            $inv->tax,
            $inv->total,
            $inv->currency,
            $inv->status,
            $inv->issued_date?->toDateString(),
            $inv->paid_date?->toDateString(),
        ]);

        return $this->csv($rows, $headers, 'invoices.csv');
    }
}
