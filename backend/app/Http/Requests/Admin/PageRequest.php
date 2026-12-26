<?php

namespace App\Http\Requests\Admin;

use App\Models\Lottery;
use App\Models\Page;
use App\Services\ContentCleaner;
use Closure;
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
        $slug = Str::slug($this->input('slug') ?: $this->input('title', ''));
        // The site finds a lottery's Spanish text by this ending, so add it when it's missing.
        if ($this->input('page_type') === Page::TYPE_LOTTERY_ES && $slug !== '' && ! str_ends_with($slug, '-es')) {
            $slug .= '-es';
        }

        $this->merge([
            'slug' => $slug,
            'active' => $this->boolean('active'),
            // Strip broken images and empty leftovers pasted into the editor.
            'content' => app(ContentCleaner::class)->clean($this->input('content')),
        ]);
    }

    public function rules(): array
    {
        return [
            'title' => ['required', 'string', 'max:255'],
            'slug' => [
                'required', 'string', 'max:255',
                Rule::unique('pages', 'slug')->ignore($this->route('page')),
                // With a mistyped slug the text would be saved but never shown.
                function (string $attribute, mixed $value, Closure $fail) {
                    if ($this->input('page_type') === Page::TYPE_LOTTERY_ES && ! Lottery::where('slug', Str::beforeLast((string) $value, '-es'))->exists()) {
                        $fail('Use the lottery\'s slug followed by -es, for example mexico-melate-es.');
                    }
                },
            ],
            'page_type' => ['required', Rule::in(array_keys(Page::TYPES))],
            'excerpt' => ['nullable', 'string'],
            'content' => ['nullable', 'string'],
            'meta_title' => ['nullable', 'string', 'max:255'],
            'meta_description' => ['nullable', 'string'],
            'active' => ['boolean'],
        ];
    }
}
