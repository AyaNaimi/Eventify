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

Route::get('/', [EventsController::class, 'index'])->name('home');
Route::get('/api/search', [EventsController::class, 'searchApi'])->name('api.search');

Route::get('/dashboard', [DashboardController::class, 'index'])
    ->middleware(['auth', 'verified'])
    ->name('dashboard');

Route::middleware('auth')->group(function () {
    Route::get('/profile', [ProfileController::class, 'edit'])->name('profile.edit');
    Route::patch('/profile', [ProfileController::class, 'update'])->name('profile.update');
    Route::delete('/profile', [ProfileController::class, 'destroy'])->name('profile.destroy');

    // Organizer Routes
    Route::middleware('role:organizer')->group(function () {
        Route::get('/events/create', [EventsController::class, 'create'])->name('events.create');
        Route::post('/events', [EventsController::class, 'store'])->name('events.store');
        Route::get('/events/{event}/edit', [EventsController::class, 'edit'])->name('events.edit');
        Route::post('/events/{event}', [EventsController::class, 'update'])->name('events.update'); // Using POST for file upload spoofing
        Route::delete('/events/{event}', [EventsController::class, 'destroy'])->name('events.destroy');
        Route::post('/verify-ticket', [RegistrationController::class, 'verify'])->name('tickets.verify');
        
        // Kiosk Mode
        Route::get('/kiosk/scanner', function () {
            return Inertia::render('Kiosk/Scanner');
        })->name('kiosk.scanner');
    });

    // Admin Routes
    Route::middleware('role:admin')->group(function () {
        Route::post('/events/{event}/approve', [EventsController::class, 'approve'])->name('events.approve');
        Route::post('/events/{event}/reject', [EventsController::class, 'reject'])->name('events.reject');
        Route::delete('/admin/events/{event}', [EventsController::class, 'destroy'])->name('admin.events.destroy');
        Route::post('/admin/reset-db', [DevController::class, 'resetDatabase'])->name('admin.reset-db');
    });

    // Participant Routes
    Route::post('/events/{event}/register', [RegistrationController::class, 'store'])->name('events.register');
    Route::post('/events/{event}/wishlist', [WishlistController::class, 'toggle'])->name('events.wishlist');
    Route::post('/events/{event}/reviews', [EventsController::class, 'storeReview'])->name('events.reviews.store');

    // Messaging Routes
    Route::get('/messages', [\App\Http\Controllers\MessageController::class, 'index'])->name('messages.index');
    Route::post('/messages', [\App\Http\Controllers\MessageController::class, 'store'])->name('messages.store');
    Route::patch('/messages/{message}/read', [\App\Http\Controllers\MessageController::class, 'markAsRead'])->name('messages.read');
});

// Public Resource Routes (Keep at end to avoid wildcard collisions)
Route::resource('events', EventsController::class)->only(['index', 'show']);

require __DIR__.'/auth.php';
