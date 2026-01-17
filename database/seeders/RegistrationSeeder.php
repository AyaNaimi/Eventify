<?php

namespace Database\Seeders;

use App\Models\Event;
use App\Models\User;
use App\Models\Registration;
use App\Models\Order;
use App\Models\TicketType;
use Illuminate\Database\Seeder;
use Illuminate\Support\Str;

class RegistrationSeeder extends Seeder
{
    public function run(): void
    {
        $participants = User::where('role_id', 3)->limit(5)->get();
        $events = Event::with('ticketTypes')->where('status', 'approved')->get();

        foreach ($events as $event) {
            foreach ($participants as $participant) {
                $ticketType = $event->ticketTypes->random();
                
                if ($ticketType->isSoldOut()) continue;

                $order = Order::create([
                    'user_id' => $participant->id,
                    'total_amount' => $ticketType->price,
                    'status' => 'paid',
                ]);

                Registration::create([
                    'user_id' => $participant->id,
                    'event_id' => $event->id,
                    'ticket_type_id' => $ticketType->id,
                    'order_id' => $order->id,
                    'qr_token' => (string) Str::uuid(),
                ]);

                $ticketType->increment('sold');
                $event->increment('current_participants');
            }
        }
    }
}
