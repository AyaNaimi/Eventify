<?php

namespace App\Http\Controllers;

use App\Models\Event;
use App\Models\Registration;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;

class StaffController extends Controller
{
    public function index()
    {
        /** @var \App\Models\User $user */
        $user = Auth::user();
        
        if (!$user->isStaff()) {
            abort(403);
        }

        $assignedEvents = $user->assignedEvents()
            ->where('is_active', true)
            ->with(['category', 'organizer'])
            ->get();

        return Inertia::render('Dashboard/Staff', [
            'assignedEvents' => $assignedEvents,
            'stats' => [
                'total_scans' => Registration::where('verified_by', $user->id)->count(),
                'recent_scans' => Registration::with(['user', 'event'])
                    ->where('verified_by', $user->id)
                    ->latest('attended_at')
                    ->limit(10)
                    ->get(),
            ]
        ]);
    }

    public function verifyTicket(Request $request)
    {
        /** @var \App\Models\User $user */
        $user = Auth::user();
        
        $request->validate([
            'qr_token' => 'required|string',
            'event_id' => 'required|exists:events,id',
        ]);

        if (!$user->canScanEvent($request->event_id)) {
            return response()->json(['message' => 'Unauthorized: Access denied for this event.'], 403);
        }

        $registration = Registration::where('qr_token', $request->qr_token)
            ->where('event_id', $request->event_id)
            ->first();

        if (!$registration) {
            return response()->json(['message' => 'Ticket not found for this event.'], 404);
        }

        if ($registration->attended_at) {
            return response()->json([
                'message' => 'Ticket already used!',
                'user' => $registration->user->name,
                'time' => $registration->attended_at->diffForHumans()
            ], 422);
        }

        $registration->update([
            'attended_at' => now(),
            'verified_by' => $user->id
        ]);

        return response()->json([
            'message' => 'Access Granted!',
            'user' => $registration->user->name,
            'type' => $registration->ticketType->name ?? 'Standard'
        ]);
    }

    public function lostAndFound(Event $event)
    {
        /** @var \App\Models\User $user */
        $user = Auth::user();

        if (!$user->canManageLostFound($event->id)) {
            abort(403);
        }

        $foundItems = \App\Models\FoundItem::where('event_id', $event->id)->latest()->get();
        $lostItems = \App\Models\LostItem::where('event_id', $event->id)->latest()->get();

        return Inertia::render('Staff/LostAndFound', [
            'event' => $event,
            'foundItems' => $foundItems,
            'lostItems' => $lostItems
        ]);
    }
}
