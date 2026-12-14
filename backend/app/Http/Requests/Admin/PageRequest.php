<?php

namespace App\Http\Requests\Admin;

use App\Models\Page;
use App\Services\ContentCleaner;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;

class PageRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    protected function prepareForValidation(): void
    {
        $this->merge([
            'slug' => Str::slug($this->input('slug') ?: $this->input('title', '')),
            'active' => $this->boolean('active'),
            // Strip broken images and empty leftovers pasted into the editor.
            'content' => app(ContentCleaner::class)->clean($this->input('content')),
        ]);
    }

    public function rules(): array
    {
        return [
            'title' => ['required', 'string', 'max:255'],
            'slug' => ['required', 'string', 'max:255', Rule::unique('pages', 'slug')->ignore($this->route('page'))],
            'page_type' => ['required', Rule::in(array_keys(Page::TYPES))],
            'excerpt' => ['nullable', 'string'],
            'content' => ['nullable', 'string'],
            'meta_title' => ['nullable', 'string', 'max:255'],
            'meta_description' => ['nullable', 'string'],
            'active' => ['boolean'],
        ];
    }
}
