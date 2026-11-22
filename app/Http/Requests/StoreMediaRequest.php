<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreMediaRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'title' => [
                'required',
                'string',
                'max:255',
                'unique:media,title',
            ],
            'type' => [
                'required',
                Rule::in(['Anime', 'Manga', 'Drama']),
            ],
            'genre' => ['required', 'string', 'max:100'],
            'release_year' => [
                'required',
                'integer',
                'min:1900',
                'max:' . (date('Y') + 5),
            ],
            'description' => ['nullable', 'string'],
            'episodes' => ['nullable', 'integer', 'min:1'],
            'volumes' => ['nullable', 'integer', 'min:1'],
        ];
    }

    public function messages(): array
    {
        return [
            'title.required' => 'Judul media wajib diisi.',
            'title.unique' => 'Judul media sudah terdaftar.',
            'type.required' => 'Jenis media wajib dipilih.',
            'type.in' => 'Jenis media harus Anime, Manga, atau Drama.',
            'genre.required' => 'Genre media wajib diisi.',
            'release_year.required' => 'Tahun rilis wajib diisi.',
        ];
    }
}
