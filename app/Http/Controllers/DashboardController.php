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

        if ($user->isStaff()) {
            return redirect()->route('staff.dashboard');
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

        // Heatmap Data (Simulated for Demo + Real Mix)
        $dailySales = \App\Models\Order::whereHas('registrations', function($q) use ($myEventIds) {
            $q->whereIn('event_id', $myEventIds);
        })
        ->where('status', 'paid')
        ->selectRaw('DATE(created_at) as date, SUM(total_amount) as total')
        ->groupBy('date')
        ->orderBy('date', 'asc')
        ->limit(30)
        ->get()
        ->map(function ($item) {
            return [
                'date' => $item->date,
                'sales' => (float) $item->total
            ];
        });

        // Fill empty days for better chart
        // Note: In a real app we'd iterate over the last 7 days to fill 0s.
        // For now, let's trust the data or basic format.

        return Inertia::render('Dashboard/Organizer', [
            'myEvents' => Event::with(['category', 'ticketTypes'])->where('organizer_id', $user->id)->latest()->get(),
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
            ],
            'chartData' => $dailySales
        ]);
    }

    private function participantDashboard($user)
    {
        $followedOrganizerIds = $user->following()->pluck('organizer_id');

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
            'followedOrganizers' => $user->following()->withCount('followers')->get(),
            'followedEvents' => Event::with(['category', 'organizer'])
                ->whereIn('organizer_id', $followedOrganizerIds)
                ->where('status', 'approved')
                ->latest()
                ->limit(5)
                ->get(),
        ]);
    }
}
