import { Link } from '@inertiajs/react';
import {
    ArrowRight,
    BriefcaseBusiness,
    CalendarDays,
    ChevronRight,
    Crown,
    ImagePlus,
    Layers,
    UserRound,
} from 'lucide-react';
import { CommunityActionButton } from '@/components/community/community-auth';
import { MobileAvatar } from '@/components/community/mobile-header';
import { cn } from '@/lib/utils';
import { index as feed } from '@/routes/community';
import { index as events } from '@/routes/community/events';
import { index as groups } from '@/routes/community/groups';
import { show as kta } from '@/routes/community/kta';
import { index as members } from '@/routes/community/members';
import { index as membership } from '@/routes/community/membership';
import type { User } from '@/types';
import type {
    CommunityPostItem,
    CommunitySidebarProps,
} from '@/types/community';

export function MobileMembershipBar({
    profile,
    pending,
}: {
    profile: NonNullable<CommunitySidebarProps['viewerProfile']>;
    pending: boolean;
}) {
    const label = profile.is_premium
        ? profile.membership_tier_title
        : pending
          ? 'Upgrade menunggu verifikasi'
          : 'FREE MEMBER';

    return (
        <section
            aria-label="Status keanggotaan"
            className={cn(
                'flex min-h-11 items-center justify-between gap-2 rounded-xl border border-[#303a44] bg-[#1d252d] px-3',
                profile.is_premium &&
                    'border-[#604a2b] bg-linear-to-br from-[#30261a] to-[#1c2024]',
            )}
        >
            <Link
                href={membership()}
                className="flex min-h-11 min-w-0 flex-1 items-center gap-2 text-xs font-bold text-[#ffc978] hover:text-white"
            >
                {profile.is_premium ? (
                    <Crown
                        aria-hidden="true"
                        className="size-4 shrink-0 text-amber-300"
                    />
                ) : (
                    <span
                        aria-hidden="true"
                        className="size-2 shrink-0 rounded-full bg-[#ffad49]"
                    />
                )}
                <span className="line-clamp-2">{label}</span>
            </Link>
            <Link
                href={kta()}
                className="inline-flex min-h-11 shrink-0 items-center gap-0.5 text-xs font-semibold text-[#ffad49] hover:text-white"
            >
                KTA Digital{' '}
                <ChevronRight aria-hidden="true" className="size-3.5" />
            </Link>
        </section>
    );
}

const quickActions = [
    {
        key: 'opportunities',
        label: 'Peluang',
        title: 'Peluang Bisnis',
        href: feed({ query: { type: 'opportunity' } }),
        icon: BriefcaseBusiness,
    },
    {
        key: 'members',
        label: 'Anggota',
        title: 'Direktori Anggota',
        href: members(),
        icon: UserRound,
    },
    {
        key: 'events',
        label: 'Agenda',
        title: 'Agenda Komunitas',
        href: events(),
        icon: CalendarDays,
    },
    {
        key: 'groups',
        label: 'Grup',
        title: 'Grup Diskusi',
        href: groups(),
        icon: Layers,
    },
] as const;

export function MobileQuickActions({
    active,
}: {
    active?: 'feed' | (typeof quickActions)[number]['key'];
}) {
    return (
        <nav
            aria-label="Pintasan komunitas"
            className="grid grid-cols-4 gap-1.5"
        >
            {quickActions.map(({ key, label, title, href, icon: Icon }) => (
                <Link
                    key={key}
                    href={href}
                    aria-label={title}
                    aria-current={active === key ? 'page' : undefined}
                    className="group flex min-w-0 flex-col items-center justify-center gap-1 rounded-xl px-1 py-1 text-[11px] font-medium text-slate-300 focus-visible:outline-2 focus-visible:outline-orange-400 aria-[current=page]:text-[#ffad49]"
                >
                    <span className="grid size-10 place-items-center rounded-xl border border-[#303a44] bg-[#232b33] text-[#ffad49] transition-colors group-hover:border-orange-400/65 group-hover:bg-[#33281d] group-aria-[current=page]:border-orange-400/65 group-aria-[current=page]:bg-[#33281d]">
                        <Icon className="size-5" aria-hidden="true" />
                    </span>
                    {label}
                </Link>
            ))}
        </nav>
    );
}

export function MobileComposer({
    user,
    onCompose,
}: {
    user: User | null;
    onCompose: (type: CommunityPostItem['type'], selectPhoto?: boolean) => void;
}) {
    const actions = [
        {
            label: 'Foto',
            icon: ImagePlus,
            run: () => onCompose('general', true),
        },
        {
            label: 'Peluang',
            icon: BriefcaseBusiness,
            run: () => onCompose('opportunity'),
        },
        {
            label: 'Agenda',
            icon: CalendarDays,
            run: () => onCompose('event_share'),
        },
    ];

    return (
        <section
            aria-label="Buat postingan"
            className="rounded-2xl border border-[#303a44] bg-[#1d252d] p-2.5"
        >
            <div className="flex min-w-0 items-center gap-2">
                <MobileAvatar user={user} className="size-8 shrink-0" />
                <CommunityActionButton
                    onClick={() => onCompose('general')}
                    className="min-h-10 min-w-0 flex-1 rounded-full border border-[#39444f] bg-[#171e24] px-3 text-left text-xs text-slate-300 hover:border-orange-400 focus-visible:outline-2 focus-visible:outline-orange-400"
                >
                    Apa yang ingin Anda bagikan?
                </CommunityActionButton>
            </div>
            <div className="mt-2 grid grid-cols-3 divide-x divide-[#303a44] border-t border-[#303a44] pt-1">
                {actions.map(({ label, icon: Icon, run }) => (
                    <CommunityActionButton
                        key={label}
                        onClick={run}
                        className="inline-flex min-h-9 min-w-0 items-center justify-center gap-1.5 rounded-lg px-0.5 text-xs font-semibold text-[#ffad49] hover:bg-white/5 focus-visible:outline-2 focus-visible:outline-orange-400"
                    >
                        <Icon
                            aria-hidden="true"
                            className="size-3.5 shrink-0"
                        />
                        {label}
                    </CommunityActionButton>
                ))}
            </div>
        </section>
    );
}

export function MobileCommunityBanner() {
    return (
        <section className="relative isolate overflow-hidden rounded-2xl border border-[#674326] bg-[#2a2725] bg-[radial-gradient(ellipse_at_top_right,#55402b,transparent_80%)] px-4 py-3.5 sm:px-5 sm:py-4">
            <p className="text-[9px] font-extrabold tracking-[.17em] text-[#ffb96c] uppercase">
                Grapadi Circle
            </p>
            <h1 className="mt-1 text-lg leading-tight font-extrabold tracking-tight text-white sm:text-xl">
                Grow your network.
                <br />
                Grow your business.
            </h1>
            <p className="mt-1 text-xs leading-relaxed text-slate-300">
                Bangun relasi dan temukan peluang baru.
            </p>
            <Link
                href={members()}
                className="mt-2.5 inline-flex min-h-9 items-center gap-1.5 rounded-lg bg-[#ff981f] px-3 text-xs font-bold text-[#16191e] transition-colors hover:bg-orange-300 focus-visible:outline-2 focus-visible:outline-white"
            >
                Temukan anggota
                <ArrowRight aria-hidden="true" className="size-3.5" />
            </Link>
        </section>
    );
}

export function FeedSkeleton() {
    return (
        <div
            role="status"
            aria-label="Memuat postingan"
            className="space-y-3 motion-safe:animate-pulse"
        >
            {[0, 1, 2].map((item) => (
                <div
                    aria-hidden="true"
                    key={item}
                    className="space-y-3 rounded-2xl border border-[#303a44] bg-[#1d252d] p-3"
                >
                    <div className="flex items-center gap-2">
                        <div className="size-8 rounded-full bg-[#34414d]" />
                        <div className="h-2.5 w-28 rounded bg-[#34414d]" />
                    </div>
                    <div className="h-2.5 w-4/5 rounded bg-[#34414d]" />
                    <div className="h-2.5 w-2/3 rounded bg-[#34414d]" />
                </div>
            ))}
        </div>
    );
}
