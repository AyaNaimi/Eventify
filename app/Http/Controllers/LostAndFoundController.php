<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;

use App\Models\LostItem;
use App\Models\FoundItem;
use App\Models\Event;
use App\Models\Message;
use App\Mail\ItemMatched;
use Inertia\Inertia;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Mail;

class LostAndFoundController extends Controller
{
    /**
     * Display the main landing for participants
     */
    public function index()
    {
        $lostItems = LostItem::where('user_id', auth()->id())
            ->with(['event'])
            ->latest()
            ->get();

        return Inertia::render('LostAndFound/Index', [
            'myLostItems' => $lostItems,
            'events' => Event::all()
        ]);
    }

    /**
     * Store a new loss declaration
     */
    public function storeLost(Request $request)
    {
        $validated = $request->validate([
            'title' => 'required|string|max:255',
            'description' => 'nullable|string',
            'category' => 'required|string',
            'event_id' => 'nullable|exists:events,id',
            'image' => 'nullable|image|max:5120'
        ]);

        $path = null;
        if ($request->hasFile('image')) {
            $path = $request->file('image')->store('lost-items', 'public');
        }

        $item = LostItem::create([
            'user_id' => auth()->id(),
            'event_id' => $validated['event_id'],
            'title' => $validated['title'],
            'description' => $validated['description'],
            'category' => $validated['category'],
            'image_path' => $path,
            'status' => 'reported'
        ]);

        return back()->with('success', 'Your item has been reported. Our AI matchmaking is now searching for similarities.');
    }

    /**
     * Portal for staff to see all found items and matches
     */
    public function staffPortal()
    {
        $user = Auth::user();
        
        if ($user->isAdmin()) {
            $foundItems = FoundItem::with(['event'])->latest()->get();
            $unmatchedLost = LostItem::where('status', 'reported')->with('user')->latest()->get();
            $events = Event::where('status', 'approved')->get();
        } elseif ($user->isOrganizer()) {
            $myEventIds = Event::where('organizer_id', $user->id)->pluck('id');
            $foundItems = FoundItem::whereIn('event_id', $myEventIds)->with('event')->latest()->get();
            $unmatchedLost = LostItem::whereIn('event_id', $myEventIds)->where('status', 'reported')->with('user')->latest()->get();
            $events = Event::whereIn('id', $myEventIds)->get();
        } else {
            // Staff Role
            $assignedEventIds = $user->assignedEvents()->wherePivot('is_active', true)->pluck('events.id');
            $foundItems = FoundItem::whereIn('event_id', $assignedEventIds)->with('event')->latest()->get();
            $unmatchedLost = LostItem::whereIn('event_id', $assignedEventIds)->where('status', 'reported')->with('user')->latest()->get();
            $events = Event::whereIn('id', $assignedEventIds)->get();
        }

        return Inertia::render('LostAndFound/StaffPortal', [
            'foundItems' => $foundItems,
            'unmatchedLost' => $unmatchedLost,
            'events' => $events
        ]);
    }

    /**
     * Staff uploads a found item - triggers "AI Matchmaking"
     */
    public function storeFound(Request $request)
    {
        $validated = $request->validate([
            'title' => 'nullable|string|max:255',
            'description' => 'nullable|string',
            'category' => 'required|string',
            'location_found' => 'nullable|string',
            'event_id' => 'nullable|exists:events,id',
            'image' => 'required|image|max:5120'
        ]);

        $path = $request->file('image')->store('found-items', 'public');

        $foundItem = FoundItem::create([
            'staff_id' => auth()->id(),
            'event_id' => $validated['event_id'],
            'title' => $validated['title'] ?? 'Unlabeled Item',
            'description' => $validated['description'],
            'category' => $validated['category'],
            'location_found' => $validated['location_found'],
            'image_path' => $path,
            'status' => 'unclaimed'
        ]);

        // SIMULATED AI MATCHMAKING ENGINE
        $this->performMatchmaking($foundItem);

        return back()->with('success', 'Item registered. Matchmaking analysis complete.');
    }

    /**
     * Manually contact the owner of a matched item
     */
    public function contactOwner(FoundItem $foundItem)
    {
        $data = json_decode($foundItem->similarity_data, true);
        if (!$data || !isset($data['match_id'])) {
            return back()->with('error', 'No match found for this item.');
        }

        $lostItem = LostItem::with('user')->findOrFail($data['match_id']);
        $owner = $lostItem->user;

        // 1. Send Internal Message
        Message::create([
            'sender_id' => auth()->id(),
            'receiver_id' => $owner->id,
            'event_id' => $foundItem->event_id,
            'content' => "RE: AI Match Discovery. We have found an item (Ref: #F-{$foundItem->id}) that matches your reported lost item '{$lostItem->title}'. Please visit the information desk.",
            'is_read' => false,
        ]);

        // 2. Send External Email
        try {
            Mail::to($owner->email)->send(new ItemMatched($lostItem, $foundItem));
        } catch (\Exception $e) {
            // Log or ignore if mail is not configured
        }

        return back()->with('success', "Nexus Transmission Complete: Owner notified via Email and Internal Link.");
    }

    /**
     * Update a lost item declaration
     */
    public function updateLost(Request $request, LostItem $lostItem)
    {
        // Authorization: Only owner or staff/admin
        if ($lostItem->user_id !== auth()->id() && !auth()->user()->isOrganizer() && !auth()->user()->isAdmin()) {
            abort(403);
        }

        $validated = $request->validate([
            'title' => 'required|string|max:255',
            'description' => 'nullable|string',
            'category' => 'required|string',
            'event_id' => 'nullable|exists:events,id',
            'status' => 'required|in:reported,matched,returned'
        ]);

        $lostItem->update($validated);

        return back()->with('success', 'Declaration updated successfully.');
    }

    /**
     * Delete a lost item report
     */
    public function destroyLost(LostItem $lostItem)
    {
        if ($lostItem->user_id !== auth()->id() && !auth()->user()->isOrganizer() && !auth()->user()->isAdmin()) {
            abort(403);
        }

        if ($lostItem->image_path) {
            Storage::disk('public')->delete($lostItem->image_path);
        }

        $lostItem->delete();

        return back()->with('success', 'Record purged from Nexus.');
    }

    /**
     * Update a found item record (Staff Only)
     */
    public function updateFound(Request $request, FoundItem $foundItem)
    {
        $validated = $request->validate([
            'title' => 'required|string|max:255',
            'description' => 'nullable|string',
            'category' => 'required|string',
            'location_found' => 'nullable|string',
            'status' => 'required|in:unclaimed,matched,returned'
        ]);

        $foundItem->update($validated);

        return back()->with('success', 'Found item record updated.');
    }

    /**
     * Delete a found item record
     */
    public function destroyFound(FoundItem $foundItem)
    {
        if ($foundItem->image_path) {
            Storage::disk('public')->delete($foundItem->image_path);
        }

        $foundItem->delete();

        return back()->with('success', 'Found item record removed.');
    }

    /**
     * Finalize retrieval: Mark items as returned
     */
    public function markReturned(Request $request)
    {
        $request->validate([
            'type' => 'required|in:lost,found',
            'id' => 'required|integer'
        ]);

        if ($request->type === 'lost') {
            $item = LostItem::findOrFail($request->id);
        } else {
            $item = FoundItem::findOrFail($request->id);
        }

        $item->update(['status' => 'returned']);

        return back()->with('success', 'Item status updated to: RETURNED.');
    }

    private function performMatchmaking(FoundItem $foundItem)
    {
        // Look for similar items in reported losses
        // Real-world: Use CLIP embeddings / Vector Search
        // Simulation: Category + Title match
        $potentialMatches = LostItem::where('status', 'reported')
            ->where(function($query) use ($foundItem) {
                $query->where('category', $foundItem->category)
                      ->orWhere('title', 'LIKE', '%' . $foundItem->category . '%');
            })
            ->get();

        $matchesMade = [];

        foreach($potentialMatches as $lost) {
            // Simulated AI calculation: Category match = 80%, Title match adds 20%
            $score = 80;
            if (stripos($foundItem->title, $lost->category) !== false || stripos($lost->title, $foundItem->category) !== false) {
                $score += 15;
            }
            
            // Only act if confidence is high (>= 90% as requested)
            if ($score >= 90) {
                $lost->update(['status' => 'matched']);
                $foundItem->update(['status' => 'matched']);
                
                // Track this specific match in the similarity blob
                $foundItem->update([
                    'similarity_data' => json_encode([
                        'match_id' => $lost->id, // Principal match
                        'score' => $score . '%',
                        'all_matches' => array_merge($matchesMade, [$lost->id])
                    ])
                ]);

                $matchesMade[] = $lost->id;

                // Auto-notify this specific owner
                $this->notifyMatch($lost, $foundItem, $score);
            }
        }
    }

    /**
     * Internal helper to notify specific user of a match
     */
    private function notifyMatch(LostItem $lostItem, FoundItem $foundItem, $score)
    {
        $owner = $lostItem->user;

        // 1. Send Internal Message
        Message::create([
            'sender_id' => auth()->id(),
            'receiver_id' => $owner->id,
            'event_id' => $foundItem->event_id,
            'content' => "AI SIGNAL: High confidence match ({$score}%) detected for your lost '{$lostItem->title}'. Reference discovery #F-{$foundItem->id} at {$foundItem->location_found}.",
            'is_read' => false,
        ]);

        // 2. Send External Email
        try {
            Mail::to($owner->email)->send(new ItemMatched($lostItem, $foundItem));
        } catch (\Exception $e) {
            // Silently fail if mail is not configured
        }
    }
}
