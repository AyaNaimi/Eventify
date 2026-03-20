<?php

namespace App\Models;

// use Illuminate\Contracts\Auth\MustVerifyEmail;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;

class User extends Authenticatable
{
    /** @use HasFactory<\Database\Factories\UserFactory> */
    use HasFactory, Notifiable;

    /**
     * The attributes that are mass assignable.
     *
     * @var list<string>
     */
    protected $fillable = [
        'name',
        'email',
        'password',
        'role_id',
        'avatar',
        'status',
        'bio',
        'brand_color',
        'cover_photo',
        'website_url',
        'social_links',
    ];

    /**
     * The attributes that should be hidden for serialization.
     *
     * @var list<string>
     */
    protected $hidden = [
        'password',
        'remember_token',
    ];

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'email_verified_at' => 'datetime',
            'password' => 'hashed',
        ];
    }

    public function role()
    {
        return $this->belongsTo(Role::class);
    }

    public function isAdmin()
    {
        return $this->role && $this->role->name === 'admin';
    }

    public function isOrganizer()
    {
        return $this->role && $this->role->name === 'organizer';
    }

    public function isParticipant()
    {
        return $this->role && $this->role->name === 'participant';
    }

    public function events()
    {
        return $this->hasMany(Event::class, 'organizer_id');
    }

    public function registrations()
    {
        return $this->hasMany(Registration::class);
    }

    public function wishlistEvents()
    {
        return $this->belongsToMany(Event::class, 'wishlists');
    }

    public function orders()
    {
        return $this->hasMany(Order::class);
    }

    public function reviews()
    {
        return $this->hasMany(Review::class);
    }

    public function followers()
    {
        return $this->belongsToMany(User::class, 'follows', 'organizer_id', 'participant_id');
    }

    public function following()
    {
        return $this->belongsToMany(User::class, 'follows', 'participant_id', 'organizer_id');
    }

    public function isFollowing($userId)
    {
        return $this->following()->where('organizer_id', $userId)->exists();
    }

    public function isStaff()
    {
        return $this->role && $this->role->name === 'staff';
    }

    /**
     * Events this user is assigned to as staff
     */
    public function assignedEvents()
    {
        return $this->belongsToMany(Event::class, 'event_staff')
            ->withPivot(['role', 'can_scan', 'can_manage_lost_found', 'is_active'])
            ->withTimestamps();
    }

    /**
     * Check if staff can scan for a specific event
     */
    public function canScanEvent($eventId)
    {
        return $this->assignedEvents()
            ->where('event_id', $eventId)
            ->wherePivot('can_scan', true)
            ->wherePivot('is_active', true)
            ->exists();
    }

    /**
     * Check if staff can manage lost & found for a specific event
     */
    public function canManageLostFound($eventId)
    {
        return $this->assignedEvents()
            ->where('event_id', $eventId)
            ->wherePivot('can_manage_lost_found', true)
            ->wherePivot('is_active', true)
            ->exists();
    }
}
