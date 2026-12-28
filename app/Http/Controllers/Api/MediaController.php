<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreMediaRequest;
use App\Http\Requests\UpdateMediaRequest;
use App\Http\Resources\MediaResource;
use App\Models\Media;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;

class MediaController extends Controller
{
    // GET: Menampilkan seluruh media
    public function index(Request $request)
    {
        $media = Media::query()
            ->when($request->search, function ($query, $search) {
                $query->where('title', 'like', "%{$search}%");
            })
            ->when($request->type, function ($query, $type) {
                $query->where('type', $type);
            })
            ->when($request->genre, function ($query, $genre) {
                $query->where('genre', 'like', "%{$genre}%");
            })
            ->latest()
            ->paginate(10);

        return MediaResource::collection($media);
    }

    // GET: Menampilkan detail satu media
    public function show(Media $media)
    {
        $media->load('users');

        return new MediaResource($media);
    }

    // POST: Menambahkan media baru
    public function store(StoreMediaRequest $request)
    {
        $data = $request->validated();

        if ($request->hasFile('file_path')) {
            $data['file_path'] = $request->file('file_path')->store('media', 'public');
        }

        $media = Media::create($data);

        return (new MediaResource($media))
            ->response()
            ->setStatusCode(201);
    }

    // PATCH: Memperbarui data media
    public function update(
        UpdateMediaRequest $request,
        Media $media
    ) {
        $data = $request->validated();

        if ($request->hasFile('file_path')) {
            if ($media->file_path && Storage::disk('public')->exists($media->file_path)) {
                Storage::disk('public')->delete($media->file_path);
            }
            $data['file_path'] = $request->file('file_path')->store('media', 'public');
        } else {
            unset($data['file_path']);
        }

        $media->update($data);

        $media->refresh();

        return new MediaResource($media);
    }


    // DELETE: Menghapus media
    public function destroy(Media $media)
    {
        if ($media->file_path && Storage::disk('public')->exists($media->file_path)) {
            Storage::disk('public')->delete($media->file_path);
        }

        $media->delete();

        return response()->json([
            'message' => 'Media berhasil dihapus.'
        ], 200);
    }
}
