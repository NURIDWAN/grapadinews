<?php

namespace App\Http\Controllers\Community;

use App\Http\Controllers\Controller;
use App\Models\CommunityEvent;
use App\Support\CommunityPresenter;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class CommunityEventController extends Controller
{
    public function index(Request $request): Response
    {
        $viewer = $request->user();
        $rsvpEventIds = $viewer ? $viewer->communityEvents()->pluck('community_events.id')->all() : [];

        $events = CommunityEvent::query()
            ->published()
            ->withCount('attendees')
            ->orderBy('starts_at')
            ->get()
            ->map(fn (CommunityEvent $event) => [
                'id' => $event->id,
                'title' => $event->title,
                'slug' => $event->slug,
                'description' => $event->description,
                'event_type' => $event->event_type,
                'location_or_link' => $event->location_or_link,
                'starts_at_formatted' => $event->starts_at->translatedFormat('d M Y, H.i').' WIB',
                'day' => $event->starts_at->format('d'),
                'month' => strtoupper($event->starts_at->translatedFormat('M')),
                'year' => $event->starts_at->format('Y'),
                'time' => $event->starts_at->format('H.i').' WIB',
                'is_upcoming' => $event->starts_at->isFuture() || $event->starts_at->isToday(),
                'attendees_count' => $event->attendees_count,
                'is_attending' => in_array($event->id, $rsvpEventIds, true),
            ])
            ->values();

        return Inertia::render('community/events', [
            'events' => $events,
            ...CommunityPresenter::sidebarData($viewer),
        ]);
    }

    public function toggleRsvp(Request $request, CommunityEvent $event): RedirectResponse
    {
        $user = $request->user();

        if ($event->attendees()->where('user_id', $user->id)->exists()) {
            $event->attendees()->detach($user->id);
        } else {
            $event->attendees()->attach($user->id);
        }

        return back();
    }
}
