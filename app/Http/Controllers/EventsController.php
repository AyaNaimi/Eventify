<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

use App\Models\Event;
use App\Models\Category;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Illuminate\Support\Facades\Storage;
use Illuminate\Foundation\Auth\Access\AuthorizesRequests;

class EventsController extends Controller
{
    use AuthorizesRequests;

    public function index(Request $request)
    {
        $query = Event::with(['category', 'organizer'])
            ->where('status', 'approved')
            ->whereDate('date', '>=', now()) // Ensure date is today or future
            ->orderBy('date', 'asc'); // Show soonest events first

        if ($request->has('search')) {
            $query->where('title', 'like', '%' . $request->search . '%');
        }

        if ($request->has('category')) {
            $query->where('category_id', $request->category);
        }

        if ($request->get('sort') === 'popular') {
            $query->orderBy('views', 'desc');
        } else {
            $query->latest();
        }

        return Inertia::render('Events/Index', [
            'events' => $query->paginate(9)->through(function ($event) {
                $event->ticket_types = $event->ticketTypes->map(function ($ticket) {
                    $ticket->sold = (int) $ticket->sold;
                    $ticket->capacity = (int) $ticket->capacity;
                    return $ticket;
                });
                return array_merge($event->toArray(), [
                    'lowest_price' => $event->lowestPrice(),
                    'is_wishlisted' => Auth::check() ? $event->wishlists()->where('user_id', Auth::id())->exists() : false,
                ]);
            }),
            'categories' => Category::all(),
            'filters' => $request->only(['search', 'category', 'sort']),
        ]);
    }

    public function create()
    {
        return Inertia::render('Events/Create', [
            'categories' => Category::all(),
        ]);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'title' => 'required|string|max:255',
            'description' => 'required|string|min:20',
            'date' => 'required|date|after_or_equal:today',
            'start_time' => 'required',
            'end_time' => 'required|after:start_time',
            'location' => 'required|string',
            'max_participants' => 'required|integer|min:1',
            'category_id' => 'required|exists:categories,id',
            'image' => 'nullable|image|max:2048',
            'price' => 'nullable|numeric|min:0',
            'is_early_bird' => 'boolean',
            'early_bird_price' => 'nullable|required_if:is_early_bird,true|numeric|min:0',
            'early_bird_deadline' => 'nullable|required_if:is_early_bird,true|date',
            'early_bird_limit' => 'nullable|required_if:is_early_bird,true|integer|min:1',
            'latitude' => 'nullable|numeric|between:-90,90',
            'longitude' => 'nullable|numeric|between:-180,180',
        ]);

        $validated['slug'] = Str::slug($validated['title']) . '-' . Str::random(5);
        $validated['organizer_id'] = Auth::id();
        
        if ($request->hasFile('image')) {
            $validated['image_path'] = $request->file('image')->store('events', 'public');
        }

        unset($validated['image']);
        $validated['status'] = 'approved'; // Auto-approve for demo
        $event = Event::create($validated);

        // Advanced Ticket Generation Protocol
        if ($request->boolean('is_early_bird')) {
            // Early Bird Tier
             \App\Models\TicketType::create([
                'event_id' => $event->id,
                'name' => 'Early Bird Access',
                'price' => $validated['early_bird_price'],
                'capacity' => $validated['early_bird_limit'],
            ]);

            // Remaining Capacity for Standard Tier
            $remaining = max(0, $validated['max_participants'] - $validated['early_bird_limit']);
            
            if ($remaining > 0) {
                \App\Models\TicketType::create([
                    'event_id' => $event->id,
                    'name' => 'General Admission',
                    'price' => $validated['price'] ?? 0,
                    'capacity' => $remaining,
                ]);
            }
        } else {
            // Standard Tier Only
            \App\Models\TicketType::create([
                'event_id' => $event->id,
                'name' => 'General Admission',
                'price' => $validated['price'] ?? 0,
                'capacity' => $validated['max_participants'],
            ]);
        }

        return redirect()->route('dashboard')->with('success', 'Event nodes initialized with pricing protocols.');
    }

    public function show(Event $event)
    {
        $event->increment('views');
        
        $organizer = $event->organizer->loadCount('followers');
        
        return Inertia::render('Events/Show', [
            'event' => $event->load(['category', 'ticketTypes', 'reviews.user']),
            'organizer' => $organizer,
            'isRegistered' => Auth::check() ? $event->registrations()->where('user_id', Auth::id())->exists() : false,
            'isWishlisted' => Auth::check() ? $event->wishlists()->where('user_id', Auth::id())->exists() : false,
            'isFollowing' => Auth::check() ? Auth::user()->isFollowing($organizer->id) : false,
        ]);
    }

    public function edit(Event $event)
    {
        $this->authorize('update', $event);

        return Inertia::render('Events/Edit', [
            'event' => $event,
            'categories' => Category::all(),
        ]);
    }

    public function update(Request $request, Event $event)
    {
        $this->authorize('update', $event);

        $validated = $request->validate([
            'title' => 'required|string|max:255',
            'description' => 'required|string|min:20',
            'date' => 'required|date|after_or_equal:today',
            'start_time' => 'required',
            'end_time' => 'required|after:start_time',
            'location' => 'required|string',
            'max_participants' => 'required|integer|min:1',
            'category_id' => 'required|exists:categories,id',
            'image' => 'nullable|image|max:2048',
            'latitude' => 'nullable|numeric|between:-90,90',
            'longitude' => 'nullable|numeric|between:-180,180',
        ]);

        if ($request->hasFile('image')) {
            if ($event->image_path) {
                Storage::disk('public')->delete($event->image_path);
            }
            $validated['image_path'] = $request->file('image')->store('events', 'public');
        }

        unset($validated['image']);
        $event->update($validated);

        return redirect()->route('dashboard')->with('success', 'Event nodes recalibrated successfully.');
    }

    public function destroy(Event $event)
    {
        $this->authorize('delete', $event);

        if ($event->image_path) {
            Storage::disk('public')->delete($event->image_path);
        }

        $event->delete();

        return redirect()->route('dashboard')->with('success', 'Event deleted successfully.');
    }

    public function approve(Event $event)
    {
        $this->authorize('approve', $event);
        
        $event->update(['status' => 'approved']);

        // Notify followers
        $organizer = $event->organizer;
        $followers = $organizer->followers;
        
        foreach ($followers as $follower) {
            $follower->notify(new \App\Notifications\EventPublished($event));
        }

        return back()->with('success', 'Event approved successfully. Followers notified.');
    }

    public function reject(Event $event)
    {
        $this->authorize('approve', $event);
        
        $event->update(['status' => 'cancelled']);

        return back()->with('success', 'Event rejected.');
    }

    public function storeReview(Request $request, Event $event)
    {
        $request->validate([
            'rating' => 'required|integer|min:1|max:5',
            'comment' => 'required|string|max:500',
        ]);

        $event->reviews()->create([
            'user_id' => Auth::id(),
            'rating' => $request->rating,
            'comment' => $request->comment,
        ]);

        return back()->with('success', 'Review transmitted to the Nexus.');
    }
    public function searchApi(Request $request)
    {
        $query = $request->get('q');
        
        if (strlen($query) < 2) {
            return response()->json([]);
        }

        $events = Event::with('category')
            ->where('status', 'approved')
            ->where(function($q) use ($query) {
                $q->where('title', 'like', "%{$query}%")
                  ->orWhere('description', 'like', "%{$query}%")
                  ->orWhere('location', 'like', "%{$query}%");
            })
            ->limit(5)
            ->get()
            ->map(function ($event) {
                return [
                    'id' => $event->id,
                    'title' => $event->title,
                    'slug' => $event->slug,
                    'date' => $event->date->format('M d'),
                    'category' => $event->category->name,
                    'image' => $event->image_path ? '/storage/' . $event->image_path : null
                ];
            });

        return response()->json($events);
    }
}
