<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\UserResource;
use App\Models\Media;
use App\Models\User;
use Illuminate\Http\JsonResponse;

class UserCollectionController extends Controller
{
    // GET: Menampilkan koleksi media milik pengguna
    public function show(User $user): UserResource
    {
        $user->load('media');

        return new UserResource($user);
    }

    // POST: Menambahkan media ke koleksi pengguna
    public function store(User $user, Media $media)
    {
        // Periksa apakah media sudah ada di koleksi
        $alreadyExists = $user->media()
            ->where('media.id', $media->id)
            ->exists();

        if ($alreadyExists) {
            return response()->json([
                'message' => 'Media sudah ada di koleksi pengguna.'
            ], 409);
        }

        // Tambahkan relasi ke tabel pivot
        $user->media()->attach($media->id);

        $user->load('media');

        return response()->json([
            'message' => 'Media berhasil ditambahkan ke koleksi.',
            'data' => new UserResource($user),
        ], 201);
    }

    // DELETE: Menghapus media dari koleksi pengguna
    public function destroy(User $user, Media $media): JsonResponse
    {
        $deleted = $user->media()->detach($media->id);

        if ($deleted === 0) {
            return response()->json([
                'message' => 'Media tidak ditemukan dalam koleksi pengguna.'
            ], 404);
        }

        return response()->json([
            'message' => 'Media berhasil dihapus dari koleksi.'
        ], 200);
    }
}
