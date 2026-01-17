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
            ->where('date', '>=', now());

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
        ]);

        $validated['slug'] = Str::slug($validated['title']) . '-' . Str::random(5);
        $validated['organizer_id'] = Auth::id();
        
        if ($request->hasFile('image')) {
            $validated['image_path'] = $request->file('image')->store('events', 'public');
        }

        unset($validated['image']);
        $event = Event::create($validated);

        // Automatically create a default ticket type for manipulation
        \App\Models\TicketType::create([
            'event_id' => $event->id,
            'name' => 'General Admission',
            'price' => 29.99,
            'capacity' => $validated['max_participants'],
        ]);

        return redirect()->route('dashboard')->with('success', 'Event created and pending approval.');
    }

    public function show(Event $event)
    {
        $event->increment('views');
        
        return Inertia::render('Events/Show', [
            'event' => $event->load(['category', 'organizer', 'ticketTypes', 'reviews.user']),
            'isRegistered' => Auth::check() ? $event->registrations()->where('user_id', Auth::id())->exists() : false,
            'isWishlisted' => Auth::check() ? $event->wishlists()->where('user_id', Auth::id())->exists() : false,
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

        return back()->with('success', 'Event approved successfully.');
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
}
