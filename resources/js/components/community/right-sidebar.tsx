import { Link, router, usePage } from '@inertiajs/react';
import { useCommunityLogin } from '@/components/community/community-auth';
import { index as events, rsvp } from '@/routes/community/events';
import type { User } from '@/types';
import type { CommunitySidebarProps } from '@/types/community';

export default function RightSidebar({
    peopleToConnect,
    featuredOpportunities,
    upcomingEvents,
    popularGroups,
}: Pick<
    CommunitySidebarProps,
    'peopleToConnect' | 'featuredOpportunities' | 'upcomingEvents' | 'popularGroups'
>) {
    const { auth } = usePage<{ auth: { user: User | null } }>().props;
    const openLogin = useCommunityLogin();

    const handleFollow = (memberId: number) => {
        if (!auth.user) {
            openLogin();
            return;
        }
        router.post(`/community/members/${memberId}/follow`, {}, { preserveScroll: true });
    };

    const handleJoinGroup = (slug: string) => {
        if (!auth.user) {
            openLogin();
            return;
        }
        router.post(`/community/groups/${slug}/join`, {}, { preserveScroll: true });
    };

    const handleRsvp = (slug: string) => {
        if (!auth.user) {
            openLogin();
            return;
        }

        router.post(rsvp.url(slug), {}, { preserveScroll: true });
    };

    return (
        <aside className="space-y-3.5">
            <section className="rounded-[13px] border border-[#26313e] bg-[#111720] p-4">
                <div className="mb-3 flex items-center justify-between">
                    <h3 className="text-xs font-bold text-[#f2f5f8]">Networking · Kenali anggota</h3>
                    <Link href="/community/members" className="text-[10px] font-extrabold text-[#ff8a00] hover:underline">
                        Lihat semua
                    </Link>
                </div>
                {peopleToConnect.length > 0 ? (
                    <div className="divide-y divide-[#26313d]">
                        {peopleToConnect.map((member) => (
                            <div key={member.id} className="flex items-center gap-2.5 py-2.5 first:pt-0 last:pb-0">
                                <Link
                                    href={`/community/members/${member.id}`}
                                    className="grid size-8 shrink-0 place-items-center overflow-hidden rounded-full bg-gradient-to-br from-[#9aaebe] to-[#364755] text-xs font-bold text-[#15191e]"
                                >
                                    {member.profile_photo_url ? (
                                        <img
                                            src={member.profile_photo_url}
                                            alt={member.name}
                                            className="size-full object-cover"
                                        />
                                    ) : (
                                        member.name.charAt(0).toUpperCase()
                                    )}
                                </Link>
                                <div className="min-w-0 flex-1">
                                    <Link
                                        href={`/community/members/${member.id}`}
                                        className="block truncate text-[11px] font-bold text-[#f2f5f8] hover:text-[#ff8a00]"
                                    >
                                        {member.name}
                                    </Link>
                                    <small className="block truncate text-[10px] text-[#8e9baa]">
                                        {member.headline}
                                    </small>
                                </div>
                                <button
                                    type="button"
                                    onClick={() => handleFollow(member.id)}
                                    className={`shrink-0 rounded-md border px-2 py-1 text-[10px] font-extrabold transition-colors ${
                                        member.is_following
                                            ? 'border-[#19c78a]/40 bg-[#103026] text-[#19c78a]'
                                            : 'border-[#344252] bg-[#18232e] text-[#ffad49] hover:border-[#ff8a00]'
                                    }`}
                                >
                                    {member.is_following ? '✓ Following' : '+ Follow'}
                                </button>
                            </div>
                        ))}
                    </div>
                ) : (
                    <p className="text-[11px] text-[#8e9baa]">Belum ada rekomendasi member.</p>
                )}
            </section>

            <section className="rounded-[13px] border border-[#26313e] bg-[#111720] p-4">
                <div className="mb-3 flex items-center justify-between">
                    <h3 className="text-xs font-bold text-[#f2f5f8]">Peluang kolaborasi</h3>
                    <Link
                        href="/community?type=opportunity"
                        className="text-[10px] font-extrabold text-[#ff8a00] hover:underline"
                    >
                        Jelajahi ↗
                    </Link>
                </div>
                {featuredOpportunities.length > 0 ? (
                    <div className="divide-y divide-[#26313d]">
                        {featuredOpportunities.map((item) => (
                            <Link
                                key={item.id}
                                href="/community?type=opportunity"
                                className="block py-2.5 first:pt-0 last:pb-0 hover:opacity-90"
                            >
                                <span className="text-[9px] font-black tracking-wide text-[#ff8a00]">
                                    {item.category_label}
                                </span>
                                <h4 className="my-1 text-[11px] leading-snug font-bold text-[#f2f5f8]">
                                    {item.title}
                                </h4>
                                <p className="text-[10px] text-[#8e9baa]">
                                    Diposting oleh {item.author_name} · {item.created_at_human}
                                </p>
                            </Link>
                        ))}
                    </div>
                ) : (
                    <p className="text-[11px] text-[#8e9baa]">Belum ada peluang bisnis terbaru.</p>
                )}
            </section>

            <section className="rounded-[13px] border border-[#26313e] bg-[#111720] p-4">
                <div className="mb-3 flex items-center justify-between">
                    <h3 className="text-xs font-bold text-[#f2f5f8]">Program komunitas</h3>
                    <Link href={events()} className="text-[10px] font-extrabold text-[#ff8a00] hover:underline">
                        Agenda
                    </Link>
                </div>
                {upcomingEvents.length > 0 ? (
                    <div className="divide-y divide-[#26313d]">
                        {upcomingEvents.map((event) => (
                            <div
                                key={event.id}
                                className="flex items-center gap-2 py-2.5 first:pt-0 last:pb-0"
                            >
                                <div className="w-10 shrink-0 rounded-lg bg-[#202b37] p-1.5 text-center">
                                    <b className="block text-sm leading-none font-extrabold text-[#ff8a00]">
                                        {event.day}
                                    </b>
                                    <small className="text-[8px] font-bold text-[#c0cbd6]">{event.month}</small>
                                </div>
                                <div className="min-w-0 flex-1">
                                    <Link href={events()} className="block truncate text-[11px] font-bold text-[#f2f5f8] hover:text-[#ffad49]">
                                        {event.title}
                                    </Link>
                                    <p className="truncate text-[10px] text-[#8e9baa]">
                                        {event.location_or_link || `${event.event_type} · ${event.time}`}
                                    </p>
                                </div>
                                <button
                                    type="button"
                                    aria-label={event.is_attending ? `Batalkan RSVP ${event.title}` : `RSVP ${event.title}`}
                                    aria-pressed={event.is_attending}
                                    onClick={() => handleRsvp(event.slug)}
                                    className="shrink-0 rounded-md border border-[#344252] bg-[#18232e] px-2 py-1.5 text-[10px] font-bold text-[#ffad49] hover:border-[#ff8a00] aria-pressed:border-emerald-400/40 aria-pressed:bg-[#103026] aria-pressed:text-emerald-300"
                                >
                                    {event.is_attending ? 'Ikut' : 'RSVP'}
                                </button>
                            </div>
                        ))}
                    </div>
                ) : (
                    <p className="text-[11px] text-[#8e9baa]">Belum ada agenda terdekat.</p>
                )}
            </section>

            <section className="rounded-[13px] border border-[#26313e] bg-[#111720] p-4">
                <div className="mb-3 flex items-center justify-between">
                    <h3 className="text-xs font-bold text-[#f2f5f8]">Grup populer</h3>
                    <Link href="/community/groups" className="text-[10px] font-extrabold text-[#ff8a00] hover:underline">
                        All groups
                    </Link>
                </div>
                {popularGroups.length > 0 ? (
                    <div className="divide-y divide-[#26313d]">
                        {popularGroups.map((group) => (
                            <div key={group.id} className="flex items-center gap-2.5 py-2.5 first:pt-0 last:pb-0">
                                <Link
                                    href={`/community/groups/${group.slug}`}
                                    style={{ backgroundColor: group.accent_color || '#2b3b4c' }}
                                    className="grid size-8 shrink-0 place-items-center rounded-lg text-xs font-extrabold text-white"
                                >
                                    {group.name.charAt(0).toUpperCase()}
                                </Link>
                                <div className="min-w-0 flex-1">
                                    <Link
                                        href={`/community/groups/${group.slug}`}
                                        className="block truncate text-[11px] font-bold text-[#f2f5f8] hover:text-[#ff8a00]"
                                    >
                                        {group.name}
                                    </Link>
                                    <small className="block text-[10px] text-[#8e9baa]">
                                        {group.members_count} members
                                    </small>
                                </div>
                                <button
                                    type="button"
                                    onClick={() => handleJoinGroup(group.slug)}
                                    className={`shrink-0 rounded-md border px-2.5 py-1 text-[10px] font-extrabold transition-colors ${
                                        group.is_joined
                                            ? 'border-[#19c78a]/40 bg-[#103026] text-[#19c78a]'
                                            : 'border-[#344252] bg-[#18232e] text-[#ffad49] hover:border-[#ff8a00]'
                                    }`}
                                >
                                    {group.is_joined ? 'Joined' : 'Join'}
                                </button>
                            </div>
                        ))}
                    </div>
                ) : (
                    <p className="text-[11px] text-[#8e9baa]">Belum ada grup tersedia.</p>
                )}
            </section>

            <div className="rounded-[10px] border border-dashed border-[#354352] p-3 text-center text-[10px] text-[#8492a1]">
                <Link href="/tentang-kami" className="hover:text-[#ff8a00]">
                    Tentang Grapadi
                </Link>{' '}
                ·{' '}
                <Link href="/disclaimer" className="hover:text-[#ff8a00]">
                    Guidelines &amp; Privacy
                </Link>{' '}
                ·{' '}
                <Link href="/kerjasama" className="hover:text-[#ff8a00]">
                    Kerjasama
                </Link>
            </div>
        </aside>
    );
}
