<?php

namespace App\Notifications;

use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;

class EventPublished extends Notification
{
    use Queueable;

    /**
     * Create a new notification instance.
     */
    protected $event;

    public function __construct($event)
    {
        $this->event = $event;
    }

    public function via(object $notifiable): array
    {
        return ['mail', 'database'];
    }

    public function toMail(object $notifiable): MailMessage
    {
        return (new MailMessage)
            ->subject('New Event from ' . $this->event->organizer->name)
            ->greeting('Hello ' . $notifiable->name . '!')
            ->line('An organizer you follow has just published a new event: ' . $this->event->title)
            ->action('View Event', route('events.show', $this->event->slug))
            ->line('Don\'t miss out on this experience!');
    }

    public function toArray(object $notifiable): array
    {
        return [
            'event_id' => $this->event->id,
            'event_title' => $this->event->title,
            'event_slug' => $this->event->slug,
            'organizer_name' => $this->event->organizer->name,
            'image_path' => $this->event->image_path,
        ];
    }
}
