<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\Event;
use App\Models\TicketType;
use App\Models\Category;
use App\Models\User;
use Illuminate\Support\Str;

class EventSeeder extends Seeder
{
    public function run(): void
    {
        $organizer = User::where('role_id', 2)->first();
        if (!$organizer) return;

        $categories = Category::all();

        $events = [
            [
                'title' => 'Global Tech Summit 2026',
                'description' => 'The ultimate gathering of tech enthusiasts, innovators, and industry leaders. Discussing AI, Quantum Computing, and the future of the web.',
                'date' => '2026-06-15',
                'start_time' => '09:00',
                'end_time' => '18:00',
                'location' => 'Silicon Valley Convention Center, CA',
                'max_participants' => 500,
                'category_id' => $categories->where('name', 'Technology')->first()->id,
                'status' => 'approved',
            ],
            [
                'title' => 'Modern Marketing Expo',
                'description' => 'Master the latest digital marketing trends, from influencer marketing to neuro-marketing strategies.',
                'date' => '2026-07-20',
                'start_time' => '10:00',
                'end_time' => '17:00',
                'location' => 'Digital Hub, London',
                'max_participants' => 300,
                'category_id' => $categories->where('name', 'Marketing')->first()->id,
                'status' => 'approved',
            ],
            [
                'title' => 'Design Thinking Workshop',
                'description' => 'A hands-on workshop to learn how to solve complex problems using design thinking methodology.',
                'date' => '2026-05-10',
                'start_time' => '14:00',
                'end_time' => '19:00',
                'location' => 'Design Studio, Paris',
                'max_participants' => 50,
                'category_id' => $categories->where('name', 'Design')->first()->id,
                'status' => 'approved',
            ]
        ];

        foreach ($events as $eventData) {
            $event = Event::create(array_merge($eventData, [
                'organizer_id' => $organizer->id,
                'slug' => Str::slug($eventData['title']),
                'image_path' => null,
            ]));
        }
    }
}
