import { Form, Link, router, usePage } from '@inertiajs/react';
import {
    BriefcaseBusiness,
    CalendarDays,
    House,
    Layers,
    Users,
} from 'lucide-react';
import { useEffect, useState, type ReactNode } from 'react';
import CommunityAuthDialog, {
    CommunityActionButton,
    CommunityAuthContext,
    CommunityRegisterButton,
    type CommunityAuthMode,
} from '@/components/community/community-auth';
import MobileBottomNav from '@/components/community/mobile-bottom-nav';
import MobileFullscreenPanel from '@/components/community/mobile-fullscreen-panel';
import MobileHeader from '@/components/community/mobile-header';
import MobileNotifications from '@/components/community/mobile-notifications';
import MobileProfileDrawer from '@/components/community/mobile-profile-drawer';
import PublicFooter from '@/components/public-footer';
import { Toaster } from '@/components/toaster';
import { useCompactCommunity } from '@/hooks/use-compact-community';
import { communityName } from '@/lib/community-brand';
import { index as feed } from '@/routes/community';
import { index as events } from '@/routes/community/events';
import { index as groups } from '@/routes/community/groups';
import { index as members } from '@/routes/community/members';
import type { User } from '@/types';
import type { CommunitySidebarProps } from '@/types/community';

const navigation = [
    { key: 'feed', label: 'Community', href: feed(), icon: House },
    {
        key: 'opportunities',
        label: 'Peluang',
        href: feed({ query: { type: 'opportunity' } }),
        icon: BriefcaseBusiness,
    },
    { key: 'members', label: 'Anggota', href: members(), icon: Users },
    { key: 'events', label: 'Agenda', href: events(), icon: CalendarDays },
    { key: 'groups', label: 'Grup', href: groups(), icon: Layers },
] as const;

interface CommunityLayoutProps {
    children: ReactNode;
    activeNav?: (typeof navigation)[number]['key'] | 'kta' | 'membership';
    search?: ReactNode;
    secondaryNavigation?: ReactNode;
    onCompose?: () => void;
    openLoginOnLoad?: boolean;
}

export default function CommunityLayout({
    children,
    activeNav = 'feed',
    search,
    secondaryNavigation,
    onCompose,
    openLoginOnLoad = false,
}: CommunityLayoutProps) {
    const {
        auth: { user },
        vapidPublicKey,
        viewerProfile,
    } = usePage<{
        auth: { user: User | null };
        vapidPublicKey: string;
        viewerProfile?: CommunitySidebarProps['viewerProfile'];
    }>().props;
    const isCompact = useCompactCommunity();
    const [panel, setPanel] = useState<
        'search' | 'notifications' | 'profile' | CommunityAuthMode | null
    >(openLoginOnLoad ? 'login' : null);
    const closePanel = () => setPanel(null);

    useEffect(
        () =>
            router.on('navigate', () =>
                setPanel((current) =>
                    current === 'login' && openLoginOnLoad ? current : null,
                ),
            ),
        [openLoginOnLoad],
    );

    const handleCompose = () => {
        if (!user) {
            setPanel('login');
        } else if (onCompose) {
            onCompose();
        } else {
            router.visit(feed({ query: { compose: 1 } }));
        }
    };

    const activeMobileNav =
        panel === 'profile' || activeNav === 'kta' || activeNav === 'membership'
            ? 'profile'
            : activeNav === 'feed' ||
                activeNav === 'opportunities' ||
                activeNav === 'events'
              ? activeNav
              : undefined;

    return (
        <CommunityAuthContext value={setPanel}>
            <div className="dark flex min-h-screen flex-col bg-[#151a1f] text-[#f2f5f8] xl:bg-[#080b10]">
                <MobileHeader
                    user={user}
                    onSearch={() => setPanel('search')}
                    onNotifications={() => setPanel('notifications')}
                    onProfile={() => setPanel('profile')}
                />
                <header
                    data-test="community-desktop-header"
                    className="sticky top-0 z-40 hidden border-b border-[#202a35] bg-[#0b1017] xl:block"
                >
                    <div className="mx-auto grid max-w-[1272px] grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-x-6 px-4">
                        <Link
                            href={feed()}
                            className="flex h-[66px] items-center gap-2.5 justify-self-start font-bold tracking-tight"
                        >
                            <span
                                aria-hidden="true"
                                className="grid size-8 place-items-center rounded-lg bg-linear-to-br from-[#ffa524] to-[#ff7000] text-lg font-black text-[#16191e]"
                            >
                                G
                            </span>
                            <span className="leading-tight">
                                {communityName}
                            </span>
                        </Link>
                        <nav
                            aria-label="Navigasi komunitas"
                            className="flex h-[66px] items-stretch gap-3"
                        >
                            {navigation.map(
                                ({ key, label, href, icon: Icon }) => (
                                    <Link
                                        key={key}
                                        href={href}
                                        aria-current={
                                            activeNav === key
                                                ? 'page'
                                                : undefined
                                        }
                                        className={`flex shrink-0 items-center justify-center gap-1.5 border-b-2 px-2 py-3 text-xs font-semibold whitespace-nowrap transition-colors ${
                                            activeNav === key
                                                ? 'border-[#ff8a00] text-white'
                                                : 'border-transparent text-[#aeb8c5] hover:text-white'
                                        }`}
                                    >
                                        <Icon
                                            aria-hidden="true"
                                            className="size-4"
                                        />
                                        {label}
                                    </Link>
                                ),
                            )}
                        </nav>
                        <div className="flex min-w-0 items-center justify-end gap-6">
                            {search && (
                                <div className="w-48 min-w-0">{search}</div>
                            )}
                            {!user && (
                                <div className="flex shrink-0 items-center gap-3">
                                    <CommunityActionButton className="text-xs font-semibold hover:text-amber-300">
                                        Masuk
                                    </CommunityActionButton>
                                    <CommunityRegisterButton className="rounded-lg bg-amber-400 px-3 py-2 text-xs font-bold text-[#18130a] hover:bg-amber-300">
                                        Daftar
                                    </CommunityRegisterButton>
                                </div>
                            )}
                        </div>
                    </div>
                </header>

                {secondaryNavigation && (
                    <div className="hidden border-b border-[#202a35] bg-[#0d131b] xl:block">
                        <div className="mx-auto max-w-[1272px] px-4">
                            {secondaryNavigation}
                        </div>
                    </div>
                )}

                <main className="mx-auto w-full min-w-0 max-w-2xl flex-1 px-3 pt-3 pb-[calc(5rem+env(safe-area-inset-bottom))] sm:px-5 xl:max-w-[1272px] xl:px-4 xl:py-6">
                    {children}
                </main>
                <div className="hidden xl:block">
                    <PublicFooter
                        brand={{
                            name: communityName,
                            href: feed.url(),
                            description:
                                'Komunitas bisnis, investasi, dan properti.',
                        }}
                    />
                </div>
                <MobileBottomNav
                    active={activeMobileNav}
                    onCompose={handleCompose}
                    onProfile={() => setPanel('profile')}
                />
                {isCompact && (
                    <>
                        <MobileProfileDrawer
                            user={user}
                            viewerProfile={viewerProfile}
                            open={panel === 'profile'}
                            onClose={closePanel}
                        />
                        <MobileFullscreenPanel
                            open={panel === 'notifications'}
                            onClose={closePanel}
                            title="Notifikasi"
                            description="Preferensi notifikasi berita GrapadiNews untuk perangkat ini."
                        >
                            {panel === 'notifications' && (
                                <MobileNotifications
                                    vapidPublicKey={vapidPublicKey}
                                />
                            )}
                        </MobileFullscreenPanel>
                        <MobileFullscreenPanel
                            open={panel === 'search'}
                            onClose={closePanel}
                            title="Pencarian"
                            description="Cari postingan atau anggota Grapadi Circle."
                        >
                            {search ?? (
                                <Form
                                    action={feed()}
                                    role="search"
                                    className="flex min-w-0 gap-2"
                                >
                                    <input
                                        name="search"
                                        type="search"
                                        aria-label="Cari postingan komunitas"
                                        placeholder="Cari postingan…"
                                        className="min-h-11 min-w-0 flex-1 rounded-xl border border-[#303a44] bg-[#1b2229] px-3 text-sm outline-none focus:border-orange-400"
                                    />
                                    <button
                                        type="submit"
                                        className="min-h-11 rounded-xl bg-[#ff981f] px-3 text-sm font-bold text-[#16191e]"
                                    >
                                        Cari
                                    </button>
                                </Form>
                            )}
                            <Link
                                href={members()}
                                className="mt-4 inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-[#ffad49]"
                            >
                                <Users aria-hidden="true" className="size-4" />{' '}
                                Cari di direktori anggota
                            </Link>
                        </MobileFullscreenPanel>
                    </>
                )}
                {!user && (
                    <CommunityAuthDialog
                        mode={
                            panel === 'login' || panel === 'register'
                                ? panel
                                : null
                        }
                        onClose={closePanel}
                    />
                )}
                <Toaster />
            </div>
        </CommunityAuthContext>
    );
}
