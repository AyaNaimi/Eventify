<x-mail::message>
    # AI Match Discovered!

    Great news! Our AI Matchmaking system has found a potential match for the item you reported lost.

    **Lost Item:** {{ $lostItem->title }}
    **Found Item:** {{ $foundItem->title }}
    **Location Found:** {{ $foundItem->location_found }}

    The event staff has been notified and is ready to assist you in retrieving your belonging. You can also view more
    details and contact the staff via the platform's messaging nexus.

    <x-mail::button :url="route('lost-and-found.index')">
        View Match Details
    </x-mail::button>

    Thanks,<br>
    {{ config('app.name') }} Team
</x-mail::message>
