<?php

namespace Database\Seeders;

use App\Models\Media;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        // Membuat pengguna demo
        $tegar = User::updateOrCreate(
            ['email' => 'tegar@example.com'],
            [
                'name' => 'Tegar',
                'password' => Hash::make('password'),
            ]
        );

        User::updateOrCreate(
            ['email' => 'rani@example.com'],
            [
                'name' => 'Rani',
                'password' => Hash::make('password'),
            ]
        );

        $this->call(CreatorSeeder::class);

        // Membuat data media
        Media::updateOrCreate(
            ['title' => 'Frieren'],
            [
                'type' => 'Anime',
                'genre' => 'Fantasy',
                'release_year' => 2023,
                'description' => 'Petualangan seorang penyihir elf setelah era pahlawan.',
                'episodes' => 28,
            ]
        );

        Media::updateOrCreate(
            ['title' => 'One Piece'],
            [
                'type' => 'Anime',
                'genre' => 'Adventure',
                'release_year' => 1999,
                'description' => 'Petualangan Monkey D. Luffy mencari harta karun One Piece.',
                'episodes' => 1000,
            ]
        );

        Media::updateOrCreate(
            ['title' => 'Blue Lock'],
            [
                'type' => 'Anime',
                'genre' => 'Sports',
                'release_year' => 2022,
                'description' => 'Proyek untuk menciptakan striker terbaik Jepang.',
                'episodes' => 24,
            ]
        );
    }
}
