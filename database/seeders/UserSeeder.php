<?php

namespace Database\Seeders;

use App\Models\User;
use App\Models\Role;
use Illuminate\Database\Seeder;

class UserSeeder extends Seeder
{
    public function run(): void
    {
        // Admin
        User::create([
            'name' => 'Admin System',
            'email' => 'admin@eventify.com',
            'password' => bcrypt('password'),
            'role_id' => 1, // Admin
        ]);

        // Organizers
        User::create([
            'name' => 'John Organizer',
            'email' => 'organizer@eventify.com',
            'password' => bcrypt('password'),
            'role_id' => 2, // Organizer
        ]);

        User::create([
            'name' => 'Sarah Events',
            'email' => 'sarah@eventify.com',
            'password' => bcrypt('password'),
            'role_id' => 2, // Organizer
        ]);

        // Participants
        User::create([
            'name' => 'Alice Participant',
            'email' => 'alice@eventify.com',
            'password' => bcrypt('password'),
            'role_id' => 3, // Participant
        ]);

        User::create([
            'name' => 'Bob Participant',
            'email' => 'bob@eventify.com',
            'password' => bcrypt('password'),
            'role_id' => 3, // Participant
        ]);

        User::factory(10)->create(['role_id' => 3]);
    }
}
