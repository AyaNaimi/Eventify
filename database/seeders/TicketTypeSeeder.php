<?php

namespace Database\Seeders;

use App\Models\Event;
use App\Models\TicketType;
use Illuminate\Database\Seeder;

class TicketTypeSeeder extends Seeder
{
    public function run(): void
    {
        $events = Event::doesntHave('ticketTypes')->get();

        foreach ($events as $event) {
            TicketType::create([
                'event_id' => $event->id,
                'name' => 'Standard Entry',
                'price' => rand(20, 50) + 0.99,
                'capacity' => $event->max_participants,
            ]);

            if ($event->max_participants > 100) {
                TicketType::create([
                    'event_id' => $event->id,
                    'name' => 'VIP Access',
                    'price' => rand(100, 200) + 0.99,
                    'capacity' => floor($event->max_participants * 0.1),
                ]);
            }
        }
    }
}
