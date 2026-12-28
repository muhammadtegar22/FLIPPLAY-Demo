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
            'file_path' => ['sometimes', 'nullable', 'image', 'mimes:jpg,jpeg,png,webp', 'max:10240'],
        ];
    }

    public function messages(): array
    {
        return [
            'title.required' => 'Judul media wajib diisi.',
            'title.unique' => 'Judul media sudah terdaftar.',
            'type.in' => 'Jenis media harus Anime, Manga, atau Drama.',
            'file_path.image' => 'File cover harus berupa gambar.',
            'file_path.mimes' => 'Format gambar harus jpg, jpeg, png, atau webp.',
            'file_path.max' => 'Ukuran gambar maksimal 10 MB.',
        ];
    }
}
