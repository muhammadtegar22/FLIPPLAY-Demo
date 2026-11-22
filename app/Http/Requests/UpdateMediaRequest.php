<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateMediaRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        $media = $this->route('media');
        $mediaId = $media instanceof \App\Models\Media
            ? $media->id
            : $media;

        return [
            'title' => [
                'sometimes',
                'required',
                'string',
                'max:255',
                Rule::unique('media', 'title')->ignore($mediaId),
            ],
            'type' => [
                'sometimes',
                'required',
                Rule::in(['Anime', 'Manga', 'Drama']),
            ],
            'genre' => ['sometimes', 'required', 'string', 'max:100'],
            'release_year' => [
                'sometimes',
                'required',
                'integer',
                'min:1900',
                'max:' . (date('Y') + 5),
            ],
            'description' => ['sometimes', 'nullable', 'string'],
            'episodes' => ['sometimes', 'nullable', 'integer', 'min:1'],
            'volumes' => ['sometimes', 'nullable', 'integer', 'min:1'],
        ];
    }
}
