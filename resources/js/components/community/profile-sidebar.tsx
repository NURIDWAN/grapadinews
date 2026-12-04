import { Link, router } from '@inertiajs/react';
import {
    BadgeCheck,
    ChevronRight,
    Crown,
    LogOut,
    Settings,
    UserRound,
} from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { logout } from '@/routes';
import { show as profile } from '@/routes/community/members';
import { index as membership } from '@/routes/community/membership';
import { edit as settings } from '@/routes/profile';
import type { CommunitySidebarProps } from '@/types/community';

interface ProfileSidebarProps {
    viewerProfile: CommunitySidebarProps['viewerProfile'];
}

const memberLabels = {
    free: 'Anggota',
    pro: 'Premium',
    founding: 'Anggota Pendiri',
};
const formatCount = new Intl.NumberFormat('id-ID', { notation: 'compact' });

export default function ProfileSidebar({ viewerProfile }: ProfileSidebarProps) {
    if (!viewerProfile) {
        return null;
    }

    const { id, name, profile_photo_url, is_verified_member, membership_tier } =
        viewerProfile;
    const stats = [
        { label: 'Pengikut', count: viewerProfile.followers_count },
        { label: 'Diikuti', count: viewerProfile.following_count },
        { label: 'Postingan', count: viewerProfile.posts_count },
    ];

    return (
        <section
            aria-label="Profil Grapadi Circle"
            className="overflow-hidden rounded-[13px] border border-[#26313e] bg-[#111720] text-white shadow-lg shadow-black/15"
        >
            <div
                aria-hidden="true"
                className="relative h-[78px] overflow-hidden bg-linear-to-br from-[#314457] via-[#161e29] to-[#553314]"
            >
                <div className="absolute -top-10 -right-2 size-32 rounded-full border border-[#ff8a00]/20 shadow-[0_0_0_16px_#ff8a000a,0_0_0_32px_#ff8a0006]" />
            </div>
            <div className="relative px-4 pt-3 pb-4">
                <Link
                    href={profile(id)}
                    aria-label={`Buka profil ${name}`}
                    className="group flex min-w-0 items-start gap-3 rounded-xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-amber-300"
                >
                    <Avatar className="-mt-9 size-14 shrink-0 border-4 border-[#111720]">
                        <AvatarImage
                            src={profile_photo_url ?? undefined}
                            alt=""
                        />
                        <AvatarFallback className="bg-[#334a5e] text-slate-100">
                            <UserRound aria-hidden="true" className="size-5" />
                        </AvatarFallback>
                    </Avatar>
                    <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1.5">
                            <span
                                className="truncate text-sm font-bold"
                                title={name}
                            >
                                {name}
                            </span>
                            {is_verified_member && (
                                <BadgeCheck
                                    className="size-4 shrink-0 text-amber-200"
                                    aria-label="Anggota terverifikasi"
                                />
                            )}
                        </div>
                        <p className="mt-0.5 truncate text-[11px] text-teal-50/85">
                            {viewerProfile.headline}
                        </p>
                    </div>
                    <ChevronRight
                        aria-hidden="true"
                        className="size-4 shrink-0 text-teal-100/80 group-hover:text-white"
                    />
                </Link>

                {viewerProfile.bio && (
                    <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-slate-300">
                        {viewerProfile.bio}
                    </p>
                )}
                <dl className="mt-4 grid grid-cols-3 gap-1 border-t border-[#26313d] pt-3">
                    {stats.map(({ label, count }) => (
                        <div
                            key={label}
                            className="flex min-w-0 flex-col-reverse gap-0.5"
                        >
                            <dt className="text-[11px] text-teal-50/85">
                                {label}
                            </dt>
                            <dd
                                className="text-base leading-tight font-bold tabular-nums"
                                title={String(count)}
                            >
                                {formatCount.format(count)}
                            </dd>
                        </div>
                    ))}
                </dl>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#26313d] bg-[#0e151e] px-4 py-3">
                <div className="text-xs">
                    <span className="font-semibold">
                        {memberLabels[membership_tier]}
                    </span>
                    {membership_tier === 'pro' &&
                        viewerProfile.membership_expires_at_formatted && (
                            <p className="mt-0.5 text-[11px] text-teal-50/85">
                                s.d.{' '}
                                {viewerProfile.membership_expires_at_formatted}
                            </p>
                        )}
                </div>
                {membership_tier !== 'free' && (
                    <Link
                        href={membership()}
                        className="inline-flex min-h-9 items-center gap-1.5 rounded-lg bg-amber-300 px-2.5 text-xs font-bold whitespace-nowrap text-amber-950 hover:bg-amber-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                    >
                        <Crown aria-hidden="true" className="size-3.5" />
                        Lihat paket
                    </Link>
                )}
            </div>
            <div className="flex items-center justify-between gap-2 border-t border-[#26313d] px-3 py-1">
                <Link
                    href={settings()}
                    className="inline-flex min-h-9 items-center gap-1.5 rounded-md px-1 text-xs font-semibold text-slate-300 hover:text-white"
                >
                    <Settings aria-hidden="true" className="size-3.5" />
                    Pengaturan
                </Link>
                <Link
                    href={logout()}
                    as="button"
                    onSuccess={() => router.flushAll()}
                    className="inline-flex min-h-9 items-center gap-1.5 rounded-md px-1 text-xs font-semibold text-slate-300 hover:text-white"
                >
                    <LogOut aria-hidden="true" className="size-3.5" />
                    Keluar
                </Link>
            </div>
        </section>
    );
}
