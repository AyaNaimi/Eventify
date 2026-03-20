<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

use App\Models\Event;
use App\Models\Registration;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Illuminate\Support\Facades\Mail;
use App\Mail\TicketPurchased;
use Barryvdh\DomPDF\Facade\Pdf;

class RegistrationController extends Controller
{
    use \Illuminate\Foundation\Validation\ValidatesRequests;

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

        // Send Ticket Email
        try {
            Mail::to(Auth::user())->send(new TicketPurchased($registration));
        } catch (\Exception $e) {
            // Log error but don't stop flow
            \Illuminate\Support\Facades\Log::error('Failed to send ticket email: ' . $e->getMessage());
        }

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

    public function downloadTicket(Registration $registration)
    {
        // Ensure user owns this ticket or is admin
        if (Auth::id() !== $registration->user_id && !Auth::user()->isAdmin()) {
            abort(403);
        }

        $pdf = Pdf::loadView('pdfs.ticket', [
            'registration' => $registration,
            'event' => $registration->event,
            'user' => $registration->user,
        ]);

        return $pdf->download('Eventify-Ticket-' . $registration->event->slug . '.pdf');
    }
}
