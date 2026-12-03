import { Head, router, usePage } from '@inertiajs/react';
import { CalendarClock, MapPin, Users } from 'lucide-react';
import ProfileSidebar from '@/components/community/profile-sidebar';
import CommunityLayout from '@/layouts/community-layout';
import type { User } from '@/types';
import type { CommunityEventSummary, CommunitySidebarProps } from '@/types/community';

interface EventsPageProps extends CommunitySidebarProps {
    events: CommunityEventSummary[];
}

export default function CommunityEvents({ events, viewerProfile }: EventsPageProps) {
    const { auth } = usePage<{ auth: { user: User | null } }>().props;

    const handleRsvp = (slug: string) => {
        if (!auth.user) {
            router.visit('/login');
            return;
        }
        router.post(`/community/events/${slug}/rsvp`, {}, { preserveScroll: true });
    };

    return (
        <CommunityLayout activeNav="events">
            <Head title="Agenda & Webinar — Grapadi Circle" />

            <div className="grid grid-cols-1 items-start gap-4 md:grid-cols-[240px_minmax(0,1fr)]">
                <div className="hidden md:block">
                    <ProfileSidebar viewerProfile={viewerProfile} activeSection="events" />
                </div>

                <section className="space-y-4">
                    <div className="rounded-[13px] border border-[#26313e] bg-[#111720] p-5">
                        <span className="text-[10px] font-black tracking-[1.2px] text-[#ffad49]">
                            GRAPADI CIRCLE · AGENDA
                        </span>
                        <h1 className="mt-1 text-xl font-extrabold text-[#f2f5f8]">Events &amp; Webinar</h1>
                        <p className="mt-1 text-xs text-[#8e9baa]">
                            Jadwal networking night, klinik investasi, dan forum diskusi eksklusif member Grapadi Circle.
                        </p>
                    </div>

                    {events.length > 0 ? (
                        <div className="space-y-3">
                            {events.map((event) => (
                                <article
                                    key={event.id}
                                    className="flex flex-col justify-between gap-4 rounded-[13px] border border-[#26313e] bg-[#111720] p-5 sm:flex-row sm:items-center"
                                >
                                    <div className="flex items-start gap-4">
                                        <div className="w-14 shrink-0 rounded-xl bg-[#202b37] p-2.5 text-center">
                                            <b className="block text-xl leading-none font-black text-[#ff8a00]">
                                                {event.day}
                                            </b>
                                            <small className="mt-0.5 block text-[10px] font-bold text-[#c0cbd6]">
                                                {event.month}
                                            </small>
                                        </div>
                                        <div>
                                            <div className="flex flex-wrap items-center gap-2">
                                                <span className="rounded bg-[#ff8a00]/15 px-2 py-0.5 text-[9px] font-black text-[#ffad49]">
                                                    {event.event_type.toUpperCase()}
                                                </span>
                                                {!event.is_upcoming && (
                                                    <span className="rounded bg-[#26313e] px-2 py-0.5 text-[9px] font-bold text-[#8e9baa]">
                                                        SELESAI
                                                    </span>
                                                )}
                                            </div>
                                            <h2 className="mt-1.5 text-base font-bold text-[#f2f5f8]">{event.title}</h2>
                                            {event.description && (
                                                <p className="mt-1 max-w-2xl text-xs leading-relaxed text-[#b3bec9]">
                                                    {event.description}
                                                </p>
                                            )}
                                            <div className="mt-2.5 flex flex-wrap items-center gap-4 text-[11px] text-[#8e9baa]">
                                                <span className="inline-flex items-center gap-1">
                                                    <CalendarClock className="size-3.5 text-[#ff8a00]" />
                                                    {event.starts_at_formatted}
                                                </span>
                                                {event.location_or_link && (
                                                    <span className="inline-flex items-center gap-1">
                                                        <MapPin className="size-3.5 text-[#ff8a00]" />
                                                        {event.location_or_link}
                                                    </span>
                                                )}
                                                <span className="inline-flex items-center gap-1">
                                                    <Users className="size-3.5 text-[#ff8a00]" />
                                                    {event.attendees_count} peserta
                                                </span>
                                            </div>
                                        </div>
                                    </div>

                                    <button
                                        type="button"
                                        onClick={() => handleRsvp(event.slug)}
                                        className={`shrink-0 rounded-lg border px-4 py-2 text-xs font-extrabold transition-colors ${
                                            event.is_attending
                                                ? 'border-[#19c78a]/40 bg-[#103026] text-[#19c78a]'
                                                : 'border-[#ff8a00] bg-[#ff8a00] text-[#161b20] hover:bg-[#ff9a16]'
                                        }`}
                                    >
                                        {event.is_attending ? '✓ Terdaftar (RSVP)' : 'Daftar Hadir'}
                                    </button>
                                </article>
                            ))}
                        </div>
                    ) : (
                        <div className="rounded-[13px] border border-dashed border-[#354352] bg-[#111720] p-8 text-center text-xs text-[#8492a1]">
                            Belum ada jadwal agenda komunitas saat ini.
                        </div>
                    )}
                </section>
            </div>
        </CommunityLayout>
    );
}
