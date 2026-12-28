<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;

class CreatorSeeder extends Seeder
{
    public function run(): void
    {
        $creator = User::firstOrNew(['email' => 'creator@flipplay.com']);
        $creator->name = 'Creator FlipPlay';
        $creator->password = 'password';
        $creator->role = 'creator';
        $creator->save();
    }
}
