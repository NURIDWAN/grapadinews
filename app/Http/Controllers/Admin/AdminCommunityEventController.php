<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\CommunityEventRequest;
use App\Models\CommunityEvent;
use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;
use Inertia\Response;

class AdminCommunityEventController extends Controller
{
    public function index(): Response
    {
        $events = CommunityEvent::query()
            ->withCount('attendees')
            ->orderByDesc('starts_at')
            ->paginate(15)
            ->through(fn (CommunityEvent $event) => [
                'id' => $event->id,
                'title' => $event->title,
                'slug' => $event->slug,
                'event_type' => $event->event_type,
                'location_or_link' => $event->location_or_link,
                'starts_at' => $event->starts_at->format('Y-m-d\TH:i'),
                'starts_at_formatted' => $event->starts_at->translatedFormat('d M Y, H.i').' WIB',
                'is_published' => $event->is_published,
                'attendees_count' => $event->attendees_count,
            ]);

        return Inertia::render('admin/community/events/index', [
            'events' => $events,
        ]);
    }

    public function create(): Response
    {
        return Inertia::render('admin/community/events/create');
    }

    public function store(CommunityEventRequest $request): RedirectResponse
    {
        $validated = $request->validated();

        CommunityEvent::create([
            ...$validated,
            'is_published' => $validated['is_published'] ?? true,
            'created_by' => $request->user()->id,
        ]);

        return to_route('admin.community.events.index')
            ->with('success', 'Agenda komunitas berhasil dibuat.');
    }

    public function edit(CommunityEvent $event): Response
    {
        return Inertia::render('admin/community/events/edit', [
            'event' => [
                'id' => $event->id,
                'title' => $event->title,
                'slug' => $event->slug,
                'description' => $event->description,
                'event_type' => $event->event_type,
                'location_or_link' => $event->location_or_link,
                'starts_at' => $event->starts_at->format('Y-m-d\TH:i'),
                'ends_at' => $event->ends_at?->format('Y-m-d\TH:i'),
                'is_published' => $event->is_published,
            ],
        ]);
    }

    public function update(CommunityEventRequest $request, CommunityEvent $event): RedirectResponse
    {
        $event->update($request->validated());

        return to_route('admin.community.events.index')
            ->with('success', 'Agenda komunitas berhasil diperbarui.');
    }

    public function destroy(CommunityEvent $event): RedirectResponse
    {
        $event->delete();

        return to_route('admin.community.events.index')
            ->with('success', 'Agenda komunitas berhasil dihapus.');
    }
}
