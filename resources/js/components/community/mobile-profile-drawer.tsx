import { Link, router } from '@inertiajs/react';
import {
    Bookmark,
    ChevronRight,
    CreditCard,
    Crown,
    LogOut,
    Newspaper,
    Settings,
    Users,
} from 'lucide-react';
import {
    CommunityActionButton,
    CommunityRegisterButton,
} from '@/components/community/community-auth';
import MobileFullscreenPanel from '@/components/community/mobile-fullscreen-panel';
import { MobileAvatar } from '@/components/community/mobile-header';
import { SheetClose } from '@/components/ui/sheet';
import { dashboard, logout } from '@/routes';
import { index as feed } from '@/routes/community';
import { show as kta } from '@/routes/community/kta';
import {
    index as members,
    show as memberProfile,
} from '@/routes/community/members';
import { index as membership } from '@/routes/community/membership';
import { edit as settings } from '@/routes/profile';
import type { User } from '@/types';
import type { CommunitySidebarProps } from '@/types/community';

interface MobileProfileDrawerProps {
    user: User | null;
    viewerProfile?: CommunitySidebarProps['viewerProfile'];
    open: boolean;
    onClose: () => void;
}

export default function MobileProfileDrawer({
    user,
    viewerProfile,
    open,
    onClose,
}: MobileProfileDrawerProps) {
    const accountLinks = [
        { label: 'KTA Digital', href: kta(), icon: CreditCard },
        { label: 'Keanggotaan', href: membership(), icon: Crown },
        {
            label: 'Postingan tersimpan',
            href: feed({ query: { saved: 1 } }),
            icon: Bookmark,
        },
        {
            label: 'Relasi saya',
            href: members({ query: { network: 'following' } }),
            icon: Users,
        },
        { label: 'Pengaturan akun', href: settings(), icon: Settings },
        ...(user?.can_access_editorial
            ? [{ label: 'Kelola artikel', href: dashboard(), icon: Newspaper }]
            : []),
    ];

    return (
        <MobileFullscreenPanel
            open={open}
            onClose={onClose}
            title="Profil"
            description="Profil, keanggotaan, dan pengaturan akun Grapadi Circle."
        >
            {user ? (
                <div className="space-y-4">
                    <section className="overflow-hidden rounded-2xl border border-[#303a44] bg-[#1b2229]">
                        <SheetClose asChild>
                            <Link
                                href={memberProfile(user.id)}
                                className="flex min-h-20 items-center gap-3 p-4 hover:bg-white/5"
                            >
                                <MobileAvatar
                                    user={user}
                                    className="size-12 shrink-0"
                                />
                                <div className="min-w-0 flex-1">
                                    <h2 className="break-words text-base font-bold">
                                        {user.name}
                                    </h2>
                                    <p className="truncate text-xs text-slate-400">
                                        {viewerProfile?.headline ||
                                            user.member_number ||
                                            'Lihat profil anggota'}
                                    </p>
                                </div>
                                <ChevronRight
                                    aria-hidden="true"
                                    className="size-4 shrink-0 text-slate-400"
                                />
                            </Link>
                        </SheetClose>
                        {viewerProfile && (
                            <dl className="grid grid-cols-3 gap-2 border-t border-[#303a44] px-4 py-3">
                                {[
                                    ['Pengikut', viewerProfile.followers_count],
                                    ['Diikuti', viewerProfile.following_count],
                                    ['Postingan', viewerProfile.posts_count],
                                ].map(([label, count]) => (
                                    <div
                                        key={label}
                                        className="flex min-w-0 flex-col-reverse"
                                    >
                                        <dt className="text-xs text-slate-400">
                                            {label}
                                        </dt>
                                        <dd className="text-base font-bold tabular-nums">
                                            {count}
                                        </dd>
                                    </div>
                                ))}
                            </dl>
                        )}
                    </section>
                    <nav
                        aria-label="Pengaturan dan pintasan akun"
                        className="divide-y divide-[#2a333d] rounded-2xl border border-[#303a44] bg-[#1b2229] px-3"
                    >
                        {accountLinks.map(({ label, href, icon: Icon }) => (
                            <SheetClose asChild key={label}>
                                <Link
                                    href={href}
                                    className="flex min-h-12 items-center gap-3 rounded-lg px-1 text-sm font-medium hover:text-[#ffad49]"
                                >
                                    <Icon
                                        aria-hidden="true"
                                        className="size-[18px] shrink-0 text-[#ffad49]"
                                    />
                                    <span className="flex-1">{label}</span>
                                    <ChevronRight
                                        aria-hidden="true"
                                        className="size-4 text-slate-400"
                                    />
                                </Link>
                            </SheetClose>
                        ))}
                    </nav>
                    <Link
                        href={logout()}
                        as="button"
                        onSuccess={() => {
                            router.flushAll();
                            onClose();
                        }}
                        className="flex min-h-11 w-full items-center justify-center gap-2 rounded-xl border border-red-500/25 bg-red-500/10 text-sm font-semibold text-red-300"
                    >
                        <LogOut aria-hidden="true" className="size-4" /> Keluar
                    </Link>
                </div>
            ) : (
                <section className="space-y-3 rounded-2xl border border-[#303a44] bg-[#1b2229] p-4">
                    <h2 className="font-bold">Masuk ke Grapadi Circle</h2>
                    <p className="text-sm text-slate-400">
                        Buka profil dan kelola keanggotaan Anda.
                    </p>
                    <div className="flex flex-wrap gap-2">
                        <CommunityActionButton className="inline-flex min-h-11 items-center rounded-xl bg-[#ff981f] px-4 text-sm font-bold text-[#16191e]">
                            Masuk
                        </CommunityActionButton>
                        <CommunityRegisterButton className="inline-flex min-h-11 items-center rounded-xl border border-[#46515d] px-4 text-sm font-semibold">
                            Daftar
                        </CommunityRegisterButton>
                    </div>
                </section>
            )}
        </MobileFullscreenPanel>
    );
}
