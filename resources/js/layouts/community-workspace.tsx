import { Form, Link, usePage } from '@inertiajs/react';
import {
    Bookmark,
    BriefcaseBusiness,
    CalendarDays,
    CreditCard,
    Layers,
    Search,
    Users,
} from 'lucide-react';
import type { ReactNode } from 'react';
import { CommunityActionButton } from '@/components/community/community-auth';
import {
    JoinCommunityCard,
    PremiumPromotionCard,
} from '@/components/community/community-invitations';
import { MembershipPanel } from '@/components/community/membership-overview';
import {
    MobileMembershipBar,
    MobileQuickActions,
} from '@/components/community/mobile-feed-intro';
import ProfileSidebar from '@/components/community/profile-sidebar';
import RightSidebar from '@/components/community/right-sidebar';
import CommunityLayout from '@/layouts/community-layout';
import { index as feed } from '@/routes/community';
import { index as events } from '@/routes/community/events';
import { index as groups } from '@/routes/community/groups';
import { show as kta } from '@/routes/community/kta';
import { index as members } from '@/routes/community/members';
import type { User } from '@/types';
import type { CommunityWorkspaceProps } from '@/types/community';

export const communityFeedTypes = [
    { type: '', category: '', label: 'Semua feed' },
    {
        type: 'opportunity',
        category: 'promotion',
        label: 'Promosi bisnis & properti',
    },
    { type: 'opportunity', category: '', label: 'Peluang kolaborasi' },
    { type: 'general', category: '', label: 'Insight & diskusi' },
    { type: 'event_share', category: '', label: 'Berbagi agenda' },
];

type WorkspaceSection =
    | 'feed'
    | 'opportunities'
    | 'members'
    | 'events'
    | 'groups';

interface WorkspaceLayoutProps {
    activeNav: WorkspaceSection;
    children: ReactNode;
    feedQuery?: Record<string, string | undefined>;
    activeFeedLabel?: string;
    mobileBanner?: ReactNode;
    onCompose?: () => void;
    openLoginOnLoad?: boolean;
}

const quickLinks = [
    { key: 'feed', label: 'Community Feed', href: feed(), icon: Layers },
    {
        key: 'members',
        label: 'Direktori anggota',
        href: members(),
        icon: Users,
    },
    {
        key: 'opportunities',
        label: 'Peluang kolaborasi',
        href: feed({ query: { type: 'opportunity' } }),
        icon: BriefcaseBusiness,
    },
    {
        key: 'events',
        label: 'Program komunitas',
        href: events(),
        icon: CalendarDays,
    },
    { key: 'groups', label: 'Grup diskusi', href: groups(), icon: Layers },
] as const;

const sidebarLink =
    'flex min-h-10 w-full items-center gap-2.5 rounded-lg border-l-2 border-transparent px-2.5 text-xs font-semibold text-[#aab6c4] hover:bg-[#1a2531] hover:text-white aria-[current=page]:border-[#ff8a00] aria-[current=page]:bg-[#1a2531] aria-[current=page]:text-white';
const categoryLink =
    'shrink-0 rounded-md px-1 py-1 hover:text-white aria-[current=page]:text-[#ffad49]';

export default function CommunityWorkspace({
    activeNav,
    children,
    feedQuery = {},
    activeFeedLabel,
    mobileBanner,
    onCompose,
    openLoginOnLoad,
}: WorkspaceLayoutProps) {
    const {
        auth: { user },
        viewerProfile,
        monthlyPrice,
        hasPendingUpgrade,
        peopleToConnect,
        featuredOpportunities,
        upcomingEvents,
        popularGroups,
    } = usePage<CommunityWorkspaceProps & { auth: { user: User | null } }>()
        .props;
    const showPremiumPromotion =
        viewerProfile?.can_post === false && !hasPendingUpgrade;
    const saved = feedQuery.saved === '1';
    const search = (
        <Form
            action={feed()}
            role="search"
            className="flex min-w-0 items-center rounded-lg border border-[#2a3542] bg-[#121a24] focus-within:border-[#ff8a00]"
        >
            {Object.entries(feedQuery)
                .filter(
                    ([name, value]) => name !== 'search' && value !== undefined,
                )
                .map(([name, value]) => (
                    <input key={name} type="hidden" name={name} value={value} />
                ))}
            <input
                key={feedQuery.search}
                name="search"
                type="search"
                defaultValue={feedQuery.search ?? ''}
                aria-label="Cari di feed komunitas"
                placeholder="Cari diskusi atau peluang…"
                className="min-w-0 flex-1 bg-transparent py-2 pl-3 text-xs text-[#edf2f7] outline-none placeholder:text-[#8898a9]"
            />
            <button
                type="submit"
                aria-label="Cari"
                className="px-2.5 text-slate-400 hover:text-white"
            >
                <Search aria-hidden="true" className="size-4" />
            </button>
        </Form>
    );
    const categories = (
        <nav
            aria-label="Kategori feed"
            className="flex items-center gap-5 overflow-x-auto py-2.5 text-xs font-semibold whitespace-nowrap text-[#a3afbc]"
        >
            {communityFeedTypes.map(({ type, category, label }) => (
                <Link
                    key={label}
                    href={feed({
                        query: {
                            ...feedQuery,
                            type: type || undefined,
                            category: category || undefined,
                        },
                    })}
                    aria-current={
                        !saved && activeFeedLabel === label ? 'page' : undefined
                    }
                    className={categoryLink}
                >
                    {label}
                </Link>
            ))}
            <Link
                href={events()}
                aria-current={activeNav === 'events' ? 'page' : undefined}
                className={categoryLink}
            >
                Program komunitas
            </Link>
            {viewerProfile && (
                <Link
                    href={`${kta.url()}#profil-bisnis`}
                    className={categoryLink}
                >
                    Profil bisnis
                </Link>
            )}
        </nav>
    );

    return (
        <CommunityLayout
            activeNav={activeNav}
            search={search}
            secondaryNavigation={categories}
            onCompose={onCompose}
            openLoginOnLoad={openLoginOnLoad}
        >
            <div className="grid min-w-0 grid-cols-1 items-start gap-4 xl:grid-cols-[255px_minmax(0,1fr)_285px]">
                <aside
                    aria-label="Sidebar akun komunitas"
                    className="hidden min-w-0 space-y-3 xl:block"
                >
                    {!user && <JoinCommunityCard />}
                    {viewerProfile && (
                        <>
                            <ProfileSidebar viewerProfile={viewerProfile} />
                            <MembershipPanel
                                viewerProfile={viewerProfile}
                                hasPendingUpgrade={hasPendingUpgrade}
                            />
                        </>
                    )}
                    <nav
                        aria-label="Akses cepat komunitas"
                        className="rounded-[13px] border border-[#26313e] bg-[#111720] p-2"
                    >
                        {quickLinks.map(({ key, label, href, icon: Icon }) => (
                            <Link
                                key={key}
                                href={href}
                                aria-current={
                                    !saved && activeNav === key
                                        ? 'page'
                                        : undefined
                                }
                                className={sidebarLink}
                            >
                                <Icon
                                    aria-hidden="true"
                                    className="size-4 shrink-0 text-[#ff9c36]"
                                />
                                {label}
                            </Link>
                        ))}
                        {user ? (
                            <Link href={kta()} className={sidebarLink}>
                                <CreditCard
                                    aria-hidden="true"
                                    className="size-4 shrink-0 text-[#ff9c36]"
                                />{' '}
                                KTA Digital
                            </Link>
                        ) : (
                            <CommunityActionButton className={sidebarLink}>
                                <CreditCard
                                    aria-hidden="true"
                                    className="size-4 shrink-0 text-[#ff9c36]"
                                />{' '}
                                KTA Digital
                            </CommunityActionButton>
                        )}
                        {viewerProfile && (
                            <Link
                                href={feed({ query: { saved: 1 } })}
                                aria-current={saved ? 'page' : undefined}
                                className={sidebarLink}
                            >
                                <Bookmark
                                    aria-hidden="true"
                                    className="size-4 shrink-0 text-[#ff9c36]"
                                />{' '}
                                Postingan tersimpan
                            </Link>
                        )}
                    </nav>
                    {showPremiumPromotion && (
                        <PremiumPromotionCard monthlyPrice={monthlyPrice} />
                    )}
                </aside>
                <div className="min-w-0">
                    <div
                        data-test="community-mobile-intro"
                        className="mb-3 min-w-0 space-y-2.5 xl:hidden"
                    >
                        {viewerProfile && (
                            <MobileMembershipBar
                                profile={viewerProfile}
                                pending={hasPendingUpgrade}
                            />
                        )}
                        {mobileBanner}
                        <MobileQuickActions active={activeNav} />
                        {showPremiumPromotion && (
                            <PremiumPromotionCard
                                monthlyPrice={monthlyPrice}
                                compact
                            />
                        )}
                    </div>
                    {children}
                </div>
                <div className="hidden min-w-0 xl:col-start-3 xl:block">
                    <RightSidebar
                        peopleToConnect={peopleToConnect}
                        featuredOpportunities={featuredOpportunities}
                        upcomingEvents={upcomingEvents}
                        popularGroups={popularGroups}
                    />
                </div>
            </div>
        </CommunityLayout>
    );
}
