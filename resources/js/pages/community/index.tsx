import { Head, Link, router, usePage } from '@inertiajs/react';
import { ArrowRight, CreditCard } from 'lucide-react';
import { useState } from 'react';
import { JoinCommunityCard } from '@/components/community/community-invitations';
import {
    FeedSkeleton,
    MobileCommunityBanner,
    MobileComposer,
} from '@/components/community/mobile-feed-intro';
import MobileFullscreenPanel from '@/components/community/mobile-fullscreen-panel';
import PostCard from '@/components/community/post-card';
import PostComposer from '@/components/community/post-composer';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogTitle,
} from '@/components/ui/dialog';
import { useCompactCommunity } from '@/hooks/use-compact-community';
import CommunityWorkspace, {
    communityFeedTypes,
} from '@/layouts/community-workspace';
import { communityName } from '@/lib/community-brand';
import { index as feed } from '@/routes/community';
import { show as kta } from '@/routes/community/kta';
import { index as membership } from '@/routes/community/membership';
import type { PaginatedResponse, User } from '@/types';
import type {
    CommunityPostItem,
    CommunityWorkspaceProps,
} from '@/types/community';

interface CommunityIndexProps extends CommunityWorkspaceProps {
    posts: PaginatedResponse<CommunityPostItem>;
    composeRequested: boolean;
    guestComposeRequested: boolean;
    filters: {
        sort: string;
        type: string;
        category: string;
        search: string;
        saved: boolean;
        post: number | null;
    };
}

export default function CommunityIndex({
    posts,
    filters,
    viewerProfile,
    allGroups,

    composeRequested,
    guestComposeRequested,
}: CommunityIndexProps) {
    const {
        auth: { user },
    } = usePage<{ auth: { user: User | null } }>().props;
    const isCompact = useCompactCommunity();
    const defaultPostType =
        filters.type === 'opportunity' || filters.type === 'event_share'
            ? filters.type
            : 'general';
    const [composerAction, setComposerAction] = useState<{
        type: CommunityPostItem['type'];
        selectPhoto: boolean;
    } | null>(null);
    const [composeLinkDismissed, setComposeLinkDismissed] = useState(false);
    const [feedLoading, setFeedLoading] = useState(false);
    const compose =
        composerAction ??
        (composeRequested && !composeLinkDismissed
            ? { type: defaultPostType, selectPhoto: false }
            : null);
    const openComposer = (
        type: CommunityPostItem['type'],
        selectPhoto = false,
    ) => {
        setComposerAction({ type, selectPhoto });
    };
    const closeComposer = () => {
        setComposerAction(null);
        setComposeLinkDismissed(true);
    };
    const composeDescription =
        'Tulis postingan, unggah foto, atau bagikan peluang dan agenda komunitas.';
    const composeContent = compose && (
        <PostComposer
            groups={allGroups}
            defaultType={compose.type}
            viewerProfile={viewerProfile}
            fullscreen
            selectPhotoOnOpen={compose.selectPhoto}
            onClose={closeComposer}
        />
    );
    const activeNav = filters.type === 'opportunity' ? 'opportunities' : 'feed';
    const feedCategory = filters.category === 'promotion' ? 'promotion' : '';
    const activeFeedType = communityFeedTypes.find(
        ({ type, category }) =>
            type === filters.type && category === feedCategory,
    );
    const feedHeading = filters.post
        ? 'Postingan komunitas'
        : filters.saved
          ? 'Postingan tersimpan'
          : filters.type && activeFeedType
            ? activeFeedType.label
            : 'Community Feed';
    const query = {
        sort: filters.sort === 'latest' ? undefined : filters.sort,
        type: filters.type || undefined,
        category: filters.category || undefined,
        search: filters.search || undefined,
        saved: filters.saved ? '1' : undefined,
    };

    const updateFilters = (patch: Record<string, string | undefined>) => {
        router.get(
            feed.url(),
            { ...query, ...patch },
            {
                preserveState: true,
                preserveScroll: true,
                onStart: () => setFeedLoading(true),
                onFinish: () => setFeedLoading(false),
            },
        );
    };

    const sortOptions = [
        { value: 'latest', label: 'Terbaru' },
        ...(viewerProfile ? [{ value: 'following', label: 'Mengikuti' }] : []),
        { value: 'popular', label: 'Populer' },
    ];

    return (
        <CommunityWorkspace
            activeNav={activeNav}
            feedQuery={query}
            activeFeedLabel={activeFeedType?.label}
            onCompose={() => openComposer(defaultPostType)}
            openLoginOnLoad={guestComposeRequested}
            mobileBanner={
                user ? (
                    <MobileCommunityBanner />
                ) : (
                    <JoinCommunityCard heading="h1" />
                )
            }
        >
            <Head title={communityName} />
            <section className="min-w-0">
                <div className="mb-4 xl:hidden">
                    <MobileComposer user={user} onCompose={openComposer} />
                </div>
                <div className="hidden flow-root xl:block">
                    <section className="relative mb-3.5 isolate overflow-hidden rounded-[13px] border border-[#49321d] bg-[#141b24] bg-[radial-gradient(ellipse_at_top_right,#432a15,transparent_62%)] p-4 sm:p-5 md:p-6">
                        <div
                            aria-hidden="true"
                            className="pointer-events-none absolute -right-8 -bottom-24 -z-10 size-56 rounded-full border border-[#ff8a00]/25 shadow-[0_0_0_18px_#ff8a000a,0_0_0_36px_#ff8a0005]"
                        />
                        <p className="text-[10px] font-extrabold tracking-widest text-[#ffad49] uppercase">
                            Grapadi Circle
                        </p>
                        <h1 className="mt-1.5 max-w-sm text-[22px] leading-tight font-extrabold tracking-tight text-white sm:text-[26px]">
                            Good business grows through good connections.
                        </h1>
                        <p className="mt-2 max-w-lg text-xs leading-relaxed text-[#b8c4d0]">
                            Bangun relasi, bagikan insight, dan temukan peluang
                            kolaborasi.
                        </p>
                        <div className="mt-3 grid grid-cols-2 gap-2 sm:mt-4 sm:flex sm:flex-wrap sm:items-center">
                            <a
                                href="#feed"
                                className="inline-flex min-h-9 items-center justify-center gap-1.5 rounded-lg bg-[#ff8a00] px-2 text-center text-xs font-bold text-[#171a20] hover:bg-orange-300 sm:px-3"
                            >
                                Jelajahi feed{' '}
                                <ArrowRight
                                    aria-hidden="true"
                                    className="size-3.5"
                                />
                            </a>
                            <Link
                                href={membership()}
                                className="inline-flex min-h-9 items-center justify-center rounded-lg border border-[#3a4653] bg-[#17212c] px-2 text-center text-xs font-bold text-[#eaf0f5] hover:border-[#ff8a00] sm:px-3"
                            >
                                Keanggotaan
                            </Link>
                            {viewerProfile && (
                                <Link
                                    href={kta()}
                                    className="hidden min-h-9 items-center gap-1 rounded-lg border border-[#3a4653] bg-[#17212c] px-3 text-xs font-bold text-[#eaf0f5] hover:border-[#ff8a00] sm:inline-flex"
                                >
                                    <CreditCard
                                        aria-hidden="true"
                                        className="size-3.5"
                                    />{' '}
                                    KTA Digital
                                </Link>
                            )}
                        </div>
                    </section>

                    <PostComposer
                        groups={allGroups}
                        defaultType={defaultPostType}
                        viewerProfile={viewerProfile}
                    />
                </div>

                {isCompact ? (
                    <MobileFullscreenPanel
                        open={compose !== null}
                        onClose={closeComposer}
                        title="Buat postingan"
                        description={composeDescription}
                    >
                        {composeContent}
                    </MobileFullscreenPanel>
                ) : (
                    <Dialog
                        open={compose !== null}
                        onOpenChange={(open) => {
                            if (!open) closeComposer();
                        }}
                    >
                        <DialogContent className="dark max-h-[calc(100dvh-2rem)] overflow-y-auto rounded-2xl border-[#35424f] bg-[#191f26] text-[#f2f5f8] sm:max-w-2xl">
                            <DialogTitle>Buat postingan</DialogTitle>
                            <DialogDescription>
                                {composeDescription}
                            </DialogDescription>
                            {composeContent}
                        </DialogContent>
                    </Dialog>
                )}

                <div id="feed" className="my-4 min-w-0 scroll-mt-24 space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2">
                        <h2 className="text-sm font-bold text-[#f2f5f8]">
                            {feedHeading}
                        </h2>
                        <div
                            role="group"
                            aria-label="Urutkan feed"
                            className="ml-auto flex flex-wrap items-center justify-end gap-1"
                        >
                            {sortOptions.map(({ value, label }) => (
                                <button
                                    key={value}
                                    type="button"
                                    aria-pressed={filters.sort === value}
                                    onClick={() =>
                                        updateFilters({ sort: value })
                                    }
                                    className="rounded-full border border-[#293541] bg-[#111720] px-2.5 py-1.5 text-[11px] font-semibold text-[#aab6c4] hover:text-white aria-pressed:border-[#ff8a00]/60 aria-pressed:bg-[#251b11] aria-pressed:text-[#ffad49]"
                                >
                                    {label}
                                </button>
                            ))}
                        </div>
                    </div>
                    <div
                        role="group"
                        aria-label="Kategori feed mobile"
                        className="flex min-w-0 gap-1.5 overflow-x-auto overscroll-x-contain py-0.5 [scrollbar-width:none] xl:hidden"
                    >
                        {communityFeedTypes.map(({ type, category, label }) => (
                            <button
                                key={label}
                                type="button"
                                aria-pressed={activeFeedType?.label === label}
                                onClick={() =>
                                    updateFilters({
                                        type: type || undefined,
                                        category: category || undefined,
                                    })
                                }
                                className="inline-flex min-h-9 shrink-0 items-center rounded-full border border-[#303a44] bg-[#222a32] px-3 text-xs font-semibold whitespace-nowrap text-slate-300 transition-colors hover:text-white focus-visible:outline-2 focus-visible:outline-orange-400 aria-pressed:border-[#ff981f] aria-pressed:bg-[#ff981f] aria-pressed:text-[#16191e]"
                            >
                                {label}
                            </button>
                        ))}
                    </div>
                    {(filters.type ||
                        filters.search ||
                        filters.saved ||
                        filters.post) && (
                        <div className="flex min-w-0 flex-wrap items-center gap-2 xl:justify-end">
                            {filters.type === 'opportunity' && (
                                <select
                                    aria-label="Filter kategori peluang"
                                    value={filters.category}
                                    onChange={(e) =>
                                        updateFilters({
                                            category:
                                                e.target.value || undefined,
                                        })
                                    }
                                    className="max-w-full rounded-lg border border-[#293541] bg-[#111720] px-2.5 py-1.5 text-[11px] text-[#cbd4de]"
                                >
                                    <option value="">Semua Kategori</option>
                                    <option value="promotion">
                                        Promosi bisnis & properti
                                    </option>
                                    <option value="partnership">
                                        Partnership
                                    </option>
                                    <option value="business">
                                        Promosi usaha
                                    </option>
                                    <option value="product_service">
                                        Produk & jasa
                                    </option>
                                    <option value="property">Property</option>
                                    <option value="investment">
                                        Investment
                                    </option>
                                    <option value="other">Lainnya</option>
                                </select>
                            )}
                            <Link
                                href={feed()}
                                className="rounded-md px-2 py-1.5 text-xs font-medium text-amber-300 hover:bg-white/5"
                            >
                                {filters.post
                                    ? 'Lihat semua postingan'
                                    : 'Reset filter'}
                            </Link>
                        </div>
                    )}
                </div>

                {isCompact && feedLoading ? (
                    <FeedSkeleton />
                ) : posts.data.length > 0 ? (
                    <div>
                        {posts.data.map((post) => (
                            <PostCard key={post.id} post={post} />
                        ))}

                        {(posts.prev_page_url || posts.next_page_url) && (
                            <div className="mt-4 flex items-center justify-between rounded-[10px] border border-[#26313e] bg-[#111720] px-4 py-3 text-xs">
                                <span className="text-[#8e9baa]">
                                    Halaman {posts.current_page} dari{' '}
                                    {posts.last_page}
                                </span>
                                <div className="flex gap-2">
                                    {posts.prev_page_url && (
                                        <Link
                                            href={posts.prev_page_url}
                                            className="rounded-md border border-[#354352] bg-[#18222d] px-3 py-1.5 text-[11px] font-bold text-[#eaf0f5]"
                                        >
                                            ← Sebelumnya
                                        </Link>
                                    )}
                                    {posts.next_page_url && (
                                        <Link
                                            href={posts.next_page_url}
                                            className="rounded-md bg-[#ff8a00] px-3 py-1.5 text-[11px] font-extrabold text-[#161b20]"
                                        >
                                            Muat lainnya →
                                        </Link>
                                    )}
                                </div>
                            </div>
                        )}
                    </div>
                ) : (
                    <div className="rounded-[13px] border border-dashed border-[#354352] bg-[#111720] p-8 text-center text-xs text-[#8492a1]">
                        {filters.post
                            ? 'Postingan ini sudah tidak tersedia.'
                            : 'Belum ada postingan pada tampilan ini. Jadilah yang pertama berbagi insight!'}
                    </div>
                )}
            </section>
        </CommunityWorkspace>
    );
}
