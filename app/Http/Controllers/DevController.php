<?php

namespace App\Http\Controllers;

use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\Auth;
use Illuminate\Http\Request;

class DevController extends Controller
{
    public function resetDatabase()
    {
        if (!Auth::user() || !Auth::user()->isAdmin()) {
            abort(403);
        }

        Artisan::call('migrate:fresh', ['--seed' => true]);

        return back()->with('success', 'Database reset and seeded successfully!');
    }
}
