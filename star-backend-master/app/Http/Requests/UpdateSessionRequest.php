<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateSessionRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        return true;
    }

    /**
     * Prepare the data for validation.
     */
    protected function prepareForValidation(): void
    {
        // Convert date format from DD-MM-YYYY HH:MM to YYYY-MM-DD HH:MM:SS
        if ($this->has('start_date')) {
            $this->merge([
                'start_date' => $this->formatDateInput($this->input('start_date')),
            ]);
        }

        if ($this->has('end_date')) {
            $this->merge([
                'end_date' => $this->formatDateInput($this->input('end_date')),
            ]);
        }
    }

    /**
     * Format date input from DD-MM-YYYY HH:MM to YYYY-MM-DD HH:MM:SS
     */
    private function formatDateInput(string $date): string
    {
        // Try to parse the date in DD-MM-YYYY HH:MM format
        try {
            return \Carbon\Carbon::createFromFormat('d-m-Y H:i', $date)->format('Y-m-d H:i:s');
        } catch (\Exception $e) {
            // If it fails, return as is and let validation handle it
            return $date;
        }
    }

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, \Illuminate\Contracts\Validation\ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            'name' => ['required', 'string', 'max:255'],
            'session_code' => ['required', 'string', 'max:255', Rule::unique('study_sessions')->ignore($this->route('session'))],
            'start_date' => ['required', 'date_format:Y-m-d H:i:s'],
            'end_date' => ['required', 'date_format:Y-m-d H:i:s', 'after_or_equal:start_date'],
            'description' => ['nullable', 'string'],
        ];
    }
}
