<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class SubjectRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        $subjectId = $this->route('subject')
            ? (is_object($this->route('subject')) ? $this->route('subject')->id : $this->route('subject'))
            : null;

        return [
            'name' => 'required|string|max:255',
            'description' => 'nullable|string|max:500',
            'image' => 'nullable|image|mimes:jpeg,png,jpg,webp|max:2048',
            'session_id' => 'required|integer|exists:study_sessions,id',
            'status' => 'nullable|sometimes|in:active,inactive',
            'subject_code' => [
                'required',
                'string',
                'max:255',
                Rule::unique('subjects', 'subject_code')->ignore($subjectId),
            ],
        ];
    }

    public function messages(): array
    {
        return [
            'image.image' => 'The file must be an image',
            'image.mimes' => 'The image must be jpeg, png, jpg, or webp',
            'image.max' => 'The image must not exceed 2MB',
        ];
    }
}
