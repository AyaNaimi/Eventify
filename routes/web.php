<?php

use App\Http\Controllers\ProfileController;
use Illuminate\Foundation\Application;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;
use App\Http\Controllers\EventsController;
use App\Http\Controllers\DashboardController;
use App\Http\Controllers\RegistrationController;
use App\Http\Controllers\WishlistController;
use App\Http\Controllers\DevController;
use App\Http\Controllers\LostAndFoundController;
use App\Http\Controllers\OrganizerController;

Route::get('/', function () {
    return Inertia::render('Welcome', [
        'upcomingEvents' => \App\Models\Event::with(['category', 'organizer'])
            ->where('status', 'approved')
            ->whereDate('date', '>=', now())
            ->orderBy('date', 'asc')
            ->limit(6)
            ->get()
            ->map(function ($event) {
                return array_merge($event->toArray(), [
                    'lowest_price' => $event->lowestPrice(),
                ]);
            }),
        'categories' => \App\Models\Category::all(),
    ]);
})->name('welcome');

Route::get('/discover', [EventsController::class, 'index'])->name('home');
Route::get('/api/search', [EventsController::class, 'searchApi'])->name('api.search');

// Public Organizer Profiles
Route::get('/organizers/{organizer}', [OrganizerController::class, 'show'])->name('organizers.show');
Route::get('/organizers/{organizer}/calendar', [OrganizerController::class, 'calendar'])->name('organizers.calendar');
Route::post('/organizers/{organizer}/follow', [OrganizerController::class, 'toggleFollow'])->name('organizers.follow')->middleware('auth');

Route::get('/dashboard', [DashboardController::class, 'index'])
    ->middleware(['auth', 'verified'])
    ->name('dashboard');

Route::middleware('auth')->group(function () {
    Route::get('/profile', [ProfileController::class, 'edit'])->name('profile.edit');
    Route::patch('/profile', [ProfileController::class, 'update'])->name('profile.update');
    Route::delete('/profile', [ProfileController::class, 'destroy'])->name('profile.destroy');

    // Messaging Routes
    Route::get('/messages', [\App\Http\Controllers\MessageController::class, 'index'])->name('messages.index');
    Route::post('/messages', [\App\Http\Controllers\MessageController::class, 'store'])->name('messages.store');
    Route::post('/messages/read', [\App\Http\Controllers\MessageController::class, 'markAsRead'])->name('messages.read');
    Route::get('/messages/users', function() {
        return \App\Models\User::where('id', '!=', auth()->id())->get(['id', 'name', 'email']);
    })->name('messages.users');

    // Notification Routes
    Route::get('/notifications', [\App\Http\Controllers\NotificationController::class, 'index'])->name('notifications.index');
    Route::post('/notifications/{id}/read', [\App\Http\Controllers\NotificationController::class, 'markAsRead'])->name('notifications.read');
    Route::post('/notifications/read-all', [\App\Http\Controllers\NotificationController::class, 'markAllAsRead'])->name('notifications.read-all');

    // Innovation Routes
    Route::get('/my-tickets', function () {
        return Inertia::render('Tickets/MyTickets');
    })->name('tickets.index');

    // Lost & Found Routes
    Route::get('/lost-and-found', [LostAndFoundController::class, 'index'])->name('lost-and-found.index');
    Route::post('/lost-and-found/report', [LostAndFoundController::class, 'storeLost'])->name('lost-and-found.store-lost');
    Route::patch('/lost-items/{lostItem}', [LostAndFoundController::class, 'updateLost'])->name('lost-items.update');
    Route::delete('/lost-items/{lostItem}', [LostAndFoundController::class, 'destroyLost'])->name('lost-items.destroy');
    Route::post('/lost-and-found/mark-returned', [LostAndFoundController::class, 'markReturned'])->name('lost-and-found.mark-returned');

    // Shared Staff/Organizer/Admin Routes (Management Tools)
    Route::middleware('role:organizer,staff,admin')->group(function () {
        Route::get('/lost-and-found/staff', [LostAndFoundController::class, 'staffPortal'])->name('lost-and-found.staff');
        Route::post('/lost-and-found/found', [LostAndFoundController::class, 'storeFound'])->name('lost-and-found.store-found');
        Route::patch('/found-items/{foundItem}', [LostAndFoundController::class, 'updateFound'])->name('found-items.update');
        Route::delete('/found-items/{foundItem}', [LostAndFoundController::class, 'destroyFound'])->name('found-items.destroy');
        Route::post('/lost-and-found/found/{foundItem}/contact', [LostAndFoundController::class, 'contactOwner'])->name('lost-and-found.contact');
        
        // Kiosk Mode for all operational roles
        Route::get('/kiosk/scanner', function () {
            return Inertia::render('Kiosk/Scanner');
        })->name('kiosk.scanner');
    });

    // Organizer Restricted Routes
    Route::middleware('role:organizer')->group(function () {
        Route::get('/events/create', [EventsController::class, 'create'])->name('events.create');
        Route::post('/events', [EventsController::class, 'store'])->name('events.store');
        Route::get('/events/{event}/edit', [EventsController::class, 'edit'])->name('events.edit');
        Route::post('/events/{event}', [EventsController::class, 'update'])->name('events.update'); 
        Route::delete('/events/{event}', [EventsController::class, 'destroy'])->name('events.destroy');
        Route::post('/verify-ticket', [RegistrationController::class, 'verify'])->name('tickets.verify');
        Route::get('/organizer/staff', [OrganizerController::class, 'staffIndex'])->name('organizer.staff.index');
        Route::post('/organizer/staff/assign', [OrganizerController::class, 'assignStaff'])->name('organizer.staff.assign');
        Route::post('/organizer/staff/remove', [OrganizerController::class, 'removeStaff'])->name('organizer.staff.remove');
        Route::post('/organizer/branding', [OrganizerController::class, 'updateBranding'])->name('organizer.branding.update');
        
    });

    // Admin Routes
    Route::middleware('role:admin')->group(function () {
        Route::post('/events/{event}/approve', [EventsController::class, 'approve'])->name('events.approve');
        Route::post('/events/{event}/reject', [EventsController::class, 'reject'])->name('events.reject');
        Route::delete('/admin/events/{event}', [EventsController::class, 'destroy'])->name('admin.events.destroy');
        Route::post('/admin/reset-db', [DevController::class, 'resetDatabase'])->name('admin.reset-db');
    });

    // Staff Routes
    Route::middleware('role:staff')->group(function () {
        Route::get('/staff/dashboard', [\App\Http\Controllers\StaffController::class, 'index'])->name('staff.dashboard');
        Route::post('/staff/verify', [\App\Http\Controllers\StaffController::class, 'verifyTicket'])->name('staff.verify');
        Route::get('/staff/events/{event}/lost-and-found', [\App\Http\Controllers\StaffController::class, 'lostAndFound'])->name('staff.lost-and-found');
    });

    // Participant Routes
    Route::post('/events/{event}/register', [RegistrationController::class, 'store'])->name('events.register');
    Route::get('/registrations/{registration}/ticket', [RegistrationController::class, 'downloadTicket'])->name('registrations.ticket');
    Route::post('/events/{event}/wishlist', [WishlistController::class, 'toggle'])->name('events.wishlist');
    Route::post('/events/{event}/reviews', [EventsController::class, 'storeReview'])->name('events.reviews.store');
});

// Public Resource Routes
Route::resource('events', EventsController::class)->only(['index', 'show']);

require __DIR__.'/auth.php';
