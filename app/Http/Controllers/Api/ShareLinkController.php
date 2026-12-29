<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreShareLinkRequest;
use App\Http\Resources\MediaResource;
use App\Http\Resources\ShareLinkResource;
use App\Models\ShareLink;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Str;

class ShareLinkController extends Controller
{
    /**
     * Menampilkan daftar tautan milik pengguna yang sedang terautentikasi.
     */
    public function index()
    {
        $links = ShareLink::with('media')
            ->where('user_id', auth('api')->id())
            ->latest()
            ->get();

        return ShareLinkResource::collection($links);
    }

    /**
     * Membuat tautan berbagi baru dengan token acak minimal 20 karakter (berlaku 24 jam).
     */
    public function store(StoreShareLinkRequest $request): JsonResponse
    {
        do {
            $token = Str::random(32);
        } while (ShareLink::where('token', $token)->exists());

        $shareLink = ShareLink::create([
            'user_id' => auth('api')->id(),
            'media_id' => $request->media_id,
            'token' => $token,
            'expires_at' => now()->addHours(24),
        ]);

        $shareLink->load('media');

        return (new ShareLinkResource($shareLink))
            ->response()
            ->setStatusCode(201);
    }

    /**
     * Membuka tautan publik berdasarkan token tanpa autentikasi.
     * Hanya mengembalikan data media tanpa identitas pembuat tautan.
     */
    public function show(string $token)
    {
        $shareLink = ShareLink::with('media')
            ->where('token', $token)
            ->first();

        if (! $shareLink) {
            return response()->json([
                'message' => 'Tautan tidak ditemukan.',
            ], 404);
        }

        if ($shareLink->isRevoked()) {
            return response()->json([
                'message' => 'Tautan telah dicabut dan tidak dapat diakses.',
            ], 410);
        }

        if ($shareLink->isExpired()) {
            return response()->json([
                'message' => 'Tautan telah kedaluwarsa dan tidak dapat diakses.',
            ], 410);
        }

        if (! $shareLink->media) {
            return response()->json([
                'message' => 'Media tidak ditemukan.',
            ], 404);
        }

        return new MediaResource($shareLink->media);
    }

    /**
     * Mencabut tautan milik pengguna yang sedang terautentikasi.
     */
    public function revoke(ShareLink $shareLink): JsonResponse
    {
        if ($shareLink->user_id !== auth('api')->id()) {
            return response()->json([
                'message' => 'Forbidden. Anda hanya dapat mencabut tautan milik sendiri.',
            ], 403);
        }

        if ($shareLink->isRevoked()) {
            return response()->json([
                'message' => 'Tautan sudah dicabut sebelumnya.',
            ], 409);
        }

        $shareLink->revoked_at = now();
        $shareLink->save();

        return response()->json([
            'message' => 'Tautan berhasil dicabut.',
            'data' => new ShareLinkResource($shareLink->load('media')),
        ], 200);
    }
}
