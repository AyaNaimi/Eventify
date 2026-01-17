<?php

namespace App\Policies;

use App\Models\Event;
use App\Models\User;
use Illuminate\Auth\Access\Response;

class EventPolicy
{
    /**
     * Determine whether the user can view any models.
     */
    public function viewAny(User $user): bool
    {
        return false;
    }

    /**
     * Determine whether the user can view the model.
     */
    public function view(User $user, Event $event): bool
    {
        return false;
    }

    public function create(User $user): bool
    {
        return $user->isOrganizer();
    }

    public function update(User $user, Event $event): bool
    {
        return $user->id === $event->organizer_id;
    }

    public function delete(User $user, Event $event): bool
    {
        return $user->id === $event->organizer_id || $user->isAdmin();
    }

    public function approve(User $user, Event $event): bool
    {
        return $user->isAdmin();
    }
}
