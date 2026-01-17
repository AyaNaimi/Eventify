<?php

namespace Database\Seeders;

use App\Models\Event;
use App\Models\User;
use App\Models\Review;
use App\Models\Wishlist;
use Illuminate\Database\Seeder;

class SocialProofSeeder extends Seeder
{
    public function run(): void
    {
        $participants = User::where('role_id', 3)->get();
        $events = Event::where('status', 'approved')->get();

        foreach ($events as $event) {
            // Add some wishlists
            $wishlistUsers = $participants->random(rand(2, 5));
            foreach ($wishlistUsers as $user) {
                Wishlist::create([
                    'user_id' => $user->id,
                    'event_id' => $event->id,
                ]);
            }

            // Add some reviews (only for events in the past or current)
            $reviewUsers = $participants->random(rand(1, 3));
            foreach ($reviewUsers as $user) {
                Review::create([
                    'user_id' => $user->id,
                    'event_id' => $event->id,
                    'rating' => rand(4, 5),
                    'comment' => 'Amazing event! Highly recommended.',
                ]);
            }
        }
    }
}
