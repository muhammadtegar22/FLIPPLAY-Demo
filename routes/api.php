<?php

use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\MediaController;
use App\Http\Controllers\Api\ShareLinkController;
use App\Http\Controllers\Api\UserCollectionController;
use Illuminate\Support\Facades\Route;

// Public authentication routes
Route::prefix('auth')->group(function () {
    Route::post('/register', [AuthController::class, 'register']);
    Route::post('/login', [AuthController::class, 'login']);

    Route::middleware('auth:api')->group(function () {
        Route::get('/me', [AuthController::class, 'me']);
        Route::post('/logout', [AuthController::class, 'logout']);
    });
});

// Public media & share link routes
Route::apiResource('media', MediaController::class)
    ->only(['index', 'show'])
    ->parameters(['media' => 'media']);

Route::get('/share-links/{token}', [ShareLinkController::class, 'show']);

// Protected routes (authenticated users: user & creator)
Route::middleware('auth:api')->group(function () {
    Route::get('/users/{user}/collection', [UserCollectionController::class, 'show']);
    Route::post('/users/{user}/collection/{media}', [UserCollectionController::class, 'store']);
    Route::delete('/users/{user}/collection/{media}', [UserCollectionController::class, 'destroy']);

    // Share link management (authenticated user)
    Route::get('/share-links', [ShareLinkController::class, 'index']);
    Route::post('/share-links', [ShareLinkController::class, 'store']);
    Route::patch('/share-links/{shareLink}/revoke', [ShareLinkController::class, 'revoke']);

    // Creator Studio routes (role: creator only)
    Route::middleware('role:creator')->group(function () {
        Route::apiResource('media', MediaController::class)
            ->except(['index', 'show'])
            ->parameters(['media' => 'media']);
    });
});
