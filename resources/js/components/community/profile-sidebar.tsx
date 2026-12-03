import { Link } from '@inertiajs/react';
import {
    Bookmark,
    Calendar,
    Compass,
    Layers,
    TrendingUp,
    Users,
} from 'lucide-react';
import type { CommunitySidebarProps } from '@/types/community';

interface ProfileSidebarProps {
    viewerProfile: CommunitySidebarProps['viewerProfile'];
    activeSection?: string;
}

export default function ProfileSidebar({ viewerProfile, activeSection = 'feed' }: ProfileSidebarProps) {
    const links = [
        { key: 'feed', label: 'My Feed', href: '/community', icon: Compass },
        { key: 'network', label: 'My Network', href: '/community/members?network=following', icon: Users },
        { key: 'opportunities', label: 'Business Opportunities', href: '/community?type=opportunity', icon: TrendingUp },
        { key: 'events', label: 'Events & Webinar', href: '/community/events', icon: Calendar },
        { key: 'groups', label: 'Groups', href: '/community/groups', icon: Layers },
        ...(viewerProfile
            ? [
                  { key: 'saved', label: 'Saved Posts', href: '/community?saved=1', icon: Bookmark },
              ]
            : []),
    ];

    return (
        <aside className="space-y-3">
            {viewerProfile ? (
                <section className="overflow-hidden rounded-[13px] border border-[#26313e] bg-[#111720]">
                    <div className="relative h-20 overflow-hidden bg-gradient-to-br from-[#2a3b4e] via-[#111923] to-[#4b2c12]">
                        <div className="pointer-events-none absolute -top-9 -right-2.5 size-32 rounded-full border border-[#ff9a16]/25 shadow-[0_0_0_18px_rgba(255,154,22,0.03),0_0_0_36px_rgba(255,154,22,0.02)]" />
                    </div>
                    <div className="px-4 pb-4">
                        <div className="-mt-7 flex items-end justify-between gap-2">
                            <div className="relative grid size-14 place-items-center overflow-hidden rounded-full border-4 border-[#111720] bg-gradient-to-br from-[#b4c2cd] to-[#344756] text-lg font-black text-[#17202a]">
                                {viewerProfile.profile_photo_url ? (
                                    <img
                                        src={viewerProfile.profile_photo_url}
                                        alt={viewerProfile.name}
                                        className="size-full object-cover"
                                    />
                                ) : (
                                    viewerProfile.name.charAt(0).toUpperCase()
                                )}
                            </div>
                            <span className="mb-1 rounded border border-[#ff8a00]/40 bg-[#ff8a00]/10 px-2 py-0.5 text-[9px] font-black tracking-wider text-[#ffae49]">
                                {viewerProfile.membership_tier_label}
                            </span>
                        </div>
                        <div className="mt-2 flex items-center gap-1.5">
                            <Link
                                href={`/community/members/${viewerProfile.id}`}
                                className="text-[15px] font-bold text-[#f2f5f8] hover:text-[#ff8a00]"
                            >
                                {viewerProfile.name}
                            </Link>
                            {viewerProfile.is_verified_member && (
                                <span
                                    title="Verified Member"
                                    className="inline-flex size-4 items-center justify-center rounded-full bg-[#ff8a00]/20 text-[10px] font-bold text-[#ff8a00]"
                                >
                                    ✓
                                </span>
                            )}
                        </div>
                        <div className="text-[11px] text-[#8e9baa]">{viewerProfile.headline}</div>
                        {viewerProfile.bio && (
                            <p className="mt-2.5 line-clamp-3 text-[11px] leading-relaxed text-[#a7b2bf]">
                                {viewerProfile.bio}
                            </p>
                        )}
                        <div className="mt-3 grid grid-cols-2 border-t border-[#26313d] pt-3">
                            <div>
                                <b className="block text-[15px] font-bold text-[#f2f5f8]">
                                    {viewerProfile.connections_count}
                                </b>
                                <span className="text-[10px] text-[#8e9baa]">Connections</span>
                            </div>
                            <div>
                                <b className="block text-[15px] font-bold text-[#f2f5f8]">
                                    {viewerProfile.posts_count}
                                </b>
                                <span className="text-[10px] text-[#8e9baa]">Posts</span>
                            </div>
                        </div>
                        <div className="mt-3 flex items-center justify-between border-t border-[#26313d] pt-2.5 text-[10px]">
                            {viewerProfile.is_premium ? (
                                <span className="font-semibold text-emerald-400">
                                    Premium Aktif
                                    {viewerProfile.membership_expires_at_formatted
                                        ? ` · s/d ${viewerProfile.membership_expires_at_formatted}`
                                        : ''}
                                </span>
                            ) : (
                                <span className="text-[#8e9baa]">
                                    Kuota:{' '}
                                    <strong className="text-[#f2f5f8]">
                                        {viewerProfile.remaining_free_posts ?? 0}/{viewerProfile.free_posts_limit ?? 5}
                                    </strong>{' '}
                                    gratis
                                </span>
                            )}
                            <Link
                                href="/dashboard/membership"
                                className="font-extrabold text-[#ffad49] hover:underline"
                            >
                                {viewerProfile.is_premium ? 'Paket →' : 'Upgrade →'}
                            </Link>
                        </div>
                        <div className="mt-2 flex items-center justify-between border-t border-[#26313d] pt-2 text-[10px]">
                            <span className="font-mono font-semibold text-[#c1cbd5]">
                                {viewerProfile.member_number}
                            </span>
                            <Link href="/kta" className="font-extrabold text-[#ff8a00] hover:underline">
                                Lihat KTA →
                            </Link>
                        </div>
                    </div>
                </section>
            ) : (
                <section className="rounded-[13px] border border-[#26313e] bg-[#111720] p-4">
                    <div className="text-xs font-extrabold tracking-wider text-[#ffad49]">GRAPADI CIRCLE</div>
                    <h2 className="mt-1 text-sm font-bold text-[#f2f5f8]">Bergabung dengan Komunitas</h2>
                    <p className="mt-1.5 text-[11px] leading-relaxed text-[#8e9baa]">
                        Masuk atau daftar untuk berbagi insight bisnis, menjalin relasi, dan mendapatkan KTA Digital resmi.
                    </p>
                    <div className="mt-3 flex gap-2">
                        <Link
                            href="/login"
                            className="flex-1 rounded-lg border border-[#354352] bg-[#18222d] py-2 text-center text-[11px] font-bold text-[#eaf0f5] hover:border-[#ff8a00]"
                        >
                            Masuk
                        </Link>
                        <Link
                            href="/register"
                            className="flex-1 rounded-lg bg-[#ff8a00] py-2 text-center text-[11px] font-extrabold text-[#161b20] hover:bg-[#ff9a16]"
                        >
                            Daftar
                        </Link>
                    </div>
                </section>
            )}

            <section className="rounded-[13px] border border-[#26313e] bg-[#111720] p-2.5">
                {links.map((item) => {
                    const Icon = item.icon;
                    const isSelected = activeSection === item.key;

                    return (
                        <Link
                            key={item.key}
                            href={item.href}
                            className={`flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-[11px] font-semibold transition-colors ${
                                isSelected
                                    ? 'border-l-2 border-[#ff8a00] bg-[#1a2531] text-white'
                                    : 'text-[#aab6c4] hover:bg-[#1a2531] hover:text-white'
                            }`}
                        >
                            <Icon className="size-3.5 shrink-0 text-[#ff8a00]" />
                            <span>{item.label}</span>
                        </Link>
                    );
                })}
            </section>
        </aside>
    );
}
