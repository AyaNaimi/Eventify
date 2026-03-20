<?php

namespace App\Http\Controllers;

use App\Models\User;
use App\Models\Event;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Illuminate\Support\Facades\Auth;

class OrganizerController extends Controller
{
    /**
     * Display the branded public profile of an organizer.
     */
    public function show(User $organizer)
    {
        // Ensure user is an organizer
        if (!$organizer->isOrganizer()) {
            abort(404);
        }

        $events = $organizer->events()
            ->where('status', 'approved')
            ->orderBy('date', 'asc')
            ->get();

        return Inertia::render('Organizer/Show', [
            'organizer' => $organizer->loadCount('followers'),
            'events' => $events,
            'isFollowing' => Auth::check() ? Auth::user()->isFollowing($organizer->id) : false,
        ]);
    }

    /**
     * Display the organizer's yearly event calendar.
     */
    public function calendar(User $organizer)
    {
        if (!$organizer->isOrganizer()) {
            abort(404);
        }

        $events = $organizer->events()
            ->where('status', 'approved')
            ->get()
            ->map(function ($event) {
                return [
                    'id' => $event->id,
                    'title' => $event->title,
                    'start' => $event->date . 'T' . $event->start_time,
                    'end' => $event->date . 'T' . $event->end_time,
                    'slug' => $event->slug,
                    'category' => $event->category->name,
                ];
            });

        return Inertia::render('Organizer/Calendar', [
            'organizer' => $organizer,
            'events' => $events,
        ]);
    }

    /**
     * Follow or unfollow an organizer.
     */
    public function toggleFollow(User $organizer)
    {
        if (!$organizer->isOrganizer()) {
            abort(403);
        }

        $user = Auth::user();
        
        if ($user->id === $organizer->id) {
            return back()->with('error', 'You cannot follow yourself.');
        }

        if ($user->isFollowing($organizer->id)) {
            $user->following()->detach($organizer->id);
            $message = 'Unfollowed successfully.';
        } else {
            $user->following()->attach($organizer->id);
            $message = 'Following successfully.';
        }

        return back()->with('success', $message);
    }

    /**
     * Update organizer branding.
     */
    public function updateBranding(Request $request)
    {
        $user = Auth::user();
        
        if (!$user->isOrganizer()) {
            abort(403);
        }

        $validated = $request->validate([
            'bio' => 'nullable|string|max:1000',
            'brand_color' => 'nullable|string|max:7',
            'website_url' => 'nullable|url|max:255',
            'avatar' => 'nullable|image|max:2048',
            'cover_photo' => 'nullable|image|max:5120',
        ]);

        if ($request->hasFile('avatar')) {
            $validated['avatar'] = $request->file('avatar')->store('avatars', 'public');
        }

        if ($request->hasFile('cover_photo')) {
            $validated['cover_photo'] = $request->file('cover_photo')->store('covers', 'public');
        }

        /** @var \App\Models\User $user */
        $user->update($validated);

        return back()->with('success', 'Identity recalibrated. Brand nexus updated.');
    }

    /**
     * Staff Management Index
     */
    public function staffIndex()
    {
        $user = Auth::user();
        
        if ($user->isAdmin()) {
            $myEvents = Event::all();
            $assignedStaff = User::whereHas('assignedEvents')->with('assignedEvents')->get();
        } else {
            $myEvents = Event::where('organizer_id', $user->id)->get();
            $assignedStaff = User::whereHas('assignedEvents', function($q) use ($user) {
                $q->where('organizer_id', $user->id);
            })->with(['assignedEvents' => function($q) use ($user) {
                $q->where('organizer_id', $user->id);
            }])->get();
        }

        return Inertia::render('Organizer/StaffManagement', [
            'myEvents' => $myEvents,
            'assignedStaff' => $assignedStaff,
        ]);
    }

    /**
     * Assign staff to an event
     */
    public function assignStaff(Request $request)
    {
        $request->validate([
            'email' => 'required|email|exists:users,email',
            'event_id' => 'required|exists:events,id',
            'role' => 'required|string|in:scanner,coordinator,manager',
            'can_scan' => 'boolean',
            'can_manage_lost_found' => 'boolean',
        ]);

        $organizer = Auth::user();
        $event = Event::where('id', $request->event_id)
            ->where('organizer_id', $organizer->id)
            ->firstOrFail();

        $staffUser = User::where('email', $request->email)->first();

        // Ensure user has staff role
        $staffRole = \App\Models\Role::where('name', 'staff')->first();
        if ($staffUser->role_id !== $staffRole->id) {
            $staffUser->update(['role_id' => $staffRole->id]);
        }

        $event->staff()->syncWithoutDetaching([
            $staffUser->id => [
                'role' => $request->role,
                'can_scan' => $request->can_scan ?? true,
                'can_manage_lost_found' => $request->can_manage_lost_found ?? false,
                'is_active' => true,
            ]
        ]);

        return back()->with('success', "{$staffUser->name} has been deployed to the event frequency.");
    }

    /**
     * Remove staff from an event
     */
    public function removeStaff(Request $request)
    {
        $request->validate([
            'user_id' => 'required|exists:users,id',
            'event_id' => 'required|exists:events,id',
        ]);

        $organizer = Auth::user();
        $event = Event::where('id', $request->event_id)
            ->where('organizer_id', $organizer->id)
            ->firstOrFail();

        $event->staff()->detach($request->user_id);

        return back()->with('success', "Staff unit has been decommissioned from this event.");
    }
}
