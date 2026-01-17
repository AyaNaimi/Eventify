<?php

namespace App\Http\Controllers;

use App\Models\Message;
use App\Models\Event;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;

class MessageController extends Controller
{
    /**
     * Display a listing of messages for the authenticated user.
     */
    public function index()
    {
        $messages = Message::where('receiver_id', Auth::id())
            ->orWhere('sender_id', Auth::id())
            ->with(['sender', 'receiver', 'event'])
            ->latest()
            ->get();

        return Inertia::render('Messages/Index', [
            'messages' => $messages
        ]);
    }

    /**
     * Store a newly created message in storage.
     */
    public function store(Request $request)
    {
        $validated = $request->validate([
            'receiver_id' => 'required|exists:users,id',
            'event_id' => 'nullable|exists:events,id',
            'content' => 'required|string|min:2|max:1000',
        ]);

        $message = Message::create([
            'sender_id' => Auth::id(),
            'receiver_id' => $validated['receiver_id'],
            'event_id' => $validated['event_id'] ?? null,
            'content' => $validated['content'],
            'is_read' => false,
        ]);

        return back()->with('success', 'Transmission Successful: Message upliked to Nexus.');
    }

    /**
     * Mark a message as read.
     */
    public function markAsRead(Message $message)
    {
        if ($message->receiver_id === Auth::id()) {
            $message->update(['is_read' => true]);
        }

        return back();
    }
}
