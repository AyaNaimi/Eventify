<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

use App\Models\Event;
use App\Models\Registration;
use Illuminate\Support\Str;
use Inertia\Inertia;

class RegistrationController extends Controller
{
    public function store(Request $request, Event $event)
    {
        $request->validate([
            'ticket_type_id' => 'required|exists:ticket_types,id'
        ]);

        $ticketType = $event->ticketTypes()->findOrFail($request->ticket_type_id);

        if ($ticketType->isSoldOut()) {
            return back()->with('error', 'This ticket type is sold out.');
        }

        if ($event->registrations()->where('user_id', Auth::id())->exists()) {
            return back()->with('error', 'You are already registered for this event.');
        }

        // Create Order
        $order = \App\Models\Order::create([
            'user_id' => Auth::id(),
            'total_amount' => $ticketType->price,
            'status' => $ticketType->price > 0 ? 'paid' : 'paid', // Simulate payment for this demo
        ]);

        $registration = Registration::create([
            'user_id' => Auth::id(),
            'event_id' => $event->id,
            'order_id' => $order->id,
            'ticket_type_id' => $ticketType->id,
            'qr_token' => (string) Str::uuid(),
        ]);

        $ticketType->increment('sold');
        $event->increment('current_participants');

        return redirect()->route('dashboard')->with('success', 'Registration successful! Your ticket is ready.');
    }

    public function verify(Request $request)
    {
        $request->validate(['token' => 'required|uuid']);

        $registration = Registration::where('qr_token', $request->token)->first();

        if (!$registration) {
            return response()->json(['message' => 'Invalid ticket.'], 404);
        }

        if ($registration->attended_at) {
            return response()->json(['message' => 'Ticket already used at ' . $registration->attended_at], 422);
        }

        $registration->update(['attended_at' => now()]);

        return response()->json([
            'message' => 'Check-in successful!',
            'user' => $registration->user->name,
            'event' => $registration->event->title
        ]);
    }
}
