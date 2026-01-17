<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;

use App\Models\Event;
use App\Models\Registration;
use App\Models\User;
use Inertia\Inertia;
use Illuminate\Support\Facades\Auth;

class DashboardController extends Controller
{
    public function index()
    {
        $user = Auth::user();
        
        if ($user->isAdmin()) {
            return $this->adminDashboard();
        }

        if ($user->isOrganizer()) {
            return $this->organizerDashboard($user);
        }

        return $this->participantDashboard($user);
    }

    private function adminDashboard()
    {
        return Inertia::render('Dashboard/Admin', [
            'stats' => [
                'total_events' => Event::count(),
                'pending_events' => Event::where('status', 'pending')->count(),
                'total_users' => User::count(),
                'total_registrations' => Registration::count(),
                'system_load' => '0.45', // Simulated
                'revenue_global' => number_format(\App\Models\Order::where('status', 'paid')->sum('total_amount'), 2),
            ],
            'pendingEvents' => Event::with(['organizer', 'category'])->where('status', 'pending')->latest()->get(),
            'allEvents' => Event::with(['organizer', 'category'])->latest()->get(),
        ]);
    }

    private function organizerDashboard($user)
    {
        $myEventIds = Event::where('organizer_id', $user->id)->pluck('id');
        
        $totalParticipants = Registration::whereIn('event_id', $myEventIds)->count();
        $attendedCount = Registration::whereIn('event_id', $myEventIds)->whereNotNull('attended_at')->count();
        
        $revenue = \App\Models\Order::whereHas('registrations', function($q) use ($myEventIds) {
            $q->whereIn('event_id', $myEventIds);
        })->where('status', 'paid')->sum('total_amount');

        return Inertia::render('Dashboard/Organizer', [
            'myEvents' => Event::with(['category'])->where('organizer_id', $user->id)->latest()->get(),
            'recentCheckIns' => Registration::with(['user', 'event'])
                ->whereHas('event', fn($q) => $q->where('organizer_id', $user->id))
                ->whereNotNull('attended_at')
                ->latest('attended_at')
                ->limit(5)
                ->get(),
            'stats' => [
                'total_events' => $myEventIds->count(),
                'total_participants' => $totalParticipants,
                'total_revenue' => number_format($revenue, 2),
                'attendance_rate' => $totalParticipants > 0 ? round(($attendedCount / $totalParticipants) * 100) : 0,
            ]
        ]);
    }

    private function participantDashboard($user)
    {
        return Inertia::render('Dashboard/Participant', [
            'myRegistrations' => Registration::with(['event.category', 'event.organizer', 'ticketType'])
                ->where('user_id', $user->id)
                ->latest()
                ->get(),
            'stats' => [
                'wishlist_count' => \App\Models\Wishlist::where('user_id', $user->id)->count(),
                'upcoming_count' => Registration::where('user_id', $user->id)
                    ->whereHas('event', fn($q) => $q->where('date', '>=', now()))->count(),
            ],
            'suggestedEvents' => Event::with('category')->where('status', 'approved')->latest()->limit(3)->get(),
        ]);
    }
}
