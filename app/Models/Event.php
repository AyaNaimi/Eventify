<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Event extends Model
{
    protected $fillable = [
        'title',
        'slug',
        'description',
        'date',
        'start_time',
        'end_time',
        'location',
        'image_path',
        'max_participants',
        'current_participants',
        'status',
        'organizer_id',
        'category_id',
        'price',
        'is_early_bird',
        'early_bird_price',
        'early_bird_deadline',
        'early_bird_limit',
        'latitude',
        'longitude',
    ];

    protected $casts = [
        'date' => 'date',
        'start_time' => 'datetime:H:i',
        'end_time' => 'datetime:H:i',
    ];

    public function organizer()
    {
        return $this->belongsTo(User::class, 'organizer_id');
    }

    public function category()
    {
        return $this->belongsTo(Category::class);
    }

    public function ticketTypes()
    {
        return $this->hasMany(TicketType::class);
    }

    public function wishlists()
    {
        return $this->hasMany(Wishlist::class);
    }

    public function reviews()
    {
        return $this->hasMany(Review::class);
    }

    public function registrations()
    {
        return $this->hasMany(Registration::class);
    }

    public function isFull()
    {
        return $this->ticketTypes->sum('capacity') <= $this->ticketTypes->sum('sold');
    }

    public function lowestPrice()
    {
        return $this->ticketTypes->min('price') ?? 0;
    }

    public function getRouteKeyName()
    {
        return 'slug';
    }

    public function staff()
    {
        return $this->belongsToMany(User::class, 'event_staff')
            ->withPivot(['role', 'can_scan', 'can_manage_lost_found', 'is_active'])
            ->withTimestamps();
    }
}
