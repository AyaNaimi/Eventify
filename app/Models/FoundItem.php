<?php

namespace App\Models;

use App\Models\User;
use App\Models\Event;
use Illuminate\Database\Eloquent\Model;

class FoundItem extends Model
{
    protected $fillable = ['staff_id', 'event_id', 'title', 'description', 'category', 'location_found', 'image_path', 'status', 'similarity_data'];

    public function staff()
    {
        return $this->belongsTo(User::class, 'staff_id');
    }

    public function event()
    {
        return $this->belongsTo(Event::class);
    }
}
