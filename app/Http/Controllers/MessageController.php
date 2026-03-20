<?php

namespace App\Http\Controllers;

use App\Models\Message;
use App\Models\Event;
use App\Notifications\MessageReceived;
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
            'content' => 'nullable|string|max:1000',
            'image' => 'nullable|image|max:5120',
        ]);

        if (!$validated['content'] && !$request->hasFile('image')) {
            return back()->withErrors(['content' => 'Please provide either a message or an image.']);
        }

        $imagePath = null;
        if ($request->hasFile('image')) {
            $imagePath = $request->file('image')->store('messages', 'public');
        }

        $message = Message::create([
            'sender_id' => Auth::id(),
            'receiver_id' => $validated['receiver_id'],
            'event_id' => $validated['event_id'] ?? null,
            'content' => $validated['content'],
            'image_path' => $imagePath,
            'is_read' => false,
        ]);

        // Notify the receiver
        $message->receiver->notify(new MessageReceived($message));

        return back()->with('success', 'Signal Transmitted.');
    }

    /**
     * Mark messages in a thread as read.
     */
    public function markAsRead(Request $request)
    {
        $senderId = $request->input('sender_id');
        
        Message::where('receiver_id', Auth::id())
            ->where('sender_id', $senderId)
            ->where('is_read', false)
            ->update(['is_read' => true]);

        // Also mark database notifications as read
        Auth::user()->unreadNotifications()
            ->where('data->sender_id', $senderId)
            ->update(['read_at' => now()]);

        return back();
    }
}
