import { Head, Link, router } from '@inertiajs/react';
import PostCard from '@/components/community/post-card';
import PostComposer from '@/components/community/post-composer';
import ProfileSidebar from '@/components/community/profile-sidebar';
import RightSidebar from '@/components/community/right-sidebar';
import CommunityLayout from '@/layouts/community-layout';
import type { PaginatedResponse } from '@/types';
import type { CommunityPostItem, CommunitySidebarProps } from '@/types/community';

interface CommunityIndexProps extends CommunitySidebarProps {
    posts: PaginatedResponse<CommunityPostItem>;
    filters: {
        sort: string;
        type: string;
        category: string;
        search: string;
        saved: boolean;
    };
}

export default function CommunityIndex({
    posts,
    filters,
    viewerProfile,
    peopleToConnect,
    featuredOpportunities,
    upcomingEvents,
    popularGroups,
    allGroups,
}: CommunityIndexProps) {
    const activeNav = filters.type === 'opportunity' ? 'opportunities' : 'feed';
    const activeSection = filters.saved
        ? 'saved'
        : filters.type === 'opportunity'
          ? 'opportunities'
          : 'feed';

    const updateFilters = (patch: Record<string, string | undefined>) => {
        router.get(
            '/community',
            {
                sort: filters.sort || undefined,
                type: filters.type || undefined,
                category: filters.category || undefined,
                search: filters.search || undefined,
                saved: filters.saved ? '1' : undefined,
                ...patch,
            },
            { preserveState: true, preserveScroll: true },
        );
    };

    return (
        <CommunityLayout activeNav={activeNav}>
            <Head title="Grapadi Circle — Member Community" />

            <div className="grid grid-cols-1 items-start gap-4 md:grid-cols-[220px_minmax(0,1fr)] lg:grid-cols-[240px_minmax(0,1fr)_280px]">
                <div className="hidden md:block">
                    <ProfileSidebar viewerProfile={viewerProfile} activeSection={activeSection} />
                </div>

                <section className="min-w-0">
                    <div className="relative mb-3.5 overflow-hidden rounded-[13px] border border-[#49321d] bg-[#141b24] bg-[radial-gradient(circle_at_100%_0%,#3b260f_0%,transparent_43%)] p-5">
                        <span className="text-[9px] font-black tracking-[1.1px] text-[#ffad49]">
                            WELCOME TO GRAPADI CIRCLE
                        </span>
                        <h1 className="my-1.5 text-2xl leading-tight font-extrabold tracking-tight text-[#f2f5f8]">
                            Good business grows
                            <br />
                            through good connections.
                        </h1>
                        <p className="max-w-lg text-xs text-[#b3bec9]">
                            Ruang komunitas untuk pengusaha, investor, dan profesional berbagi insight, membangun relasi,
                            serta menemukan peluang kolaborasi.
                        </p>
                        <div className="mt-3.5 flex flex-wrap gap-2">
                            <a
                                href="#feed"
                                className="rounded-lg bg-[#ff8a00] px-3.5 py-2 text-[11px] font-extrabold text-[#161b20] hover:bg-[#ff9a16]"
                            >
                                Jelajahi komunitas
                            </a>
                            <Link
                                href="/community/members"
                                className="rounded-lg border border-[#354352] bg-[#18222d] px-3.5 py-2 text-[11px] font-extrabold text-[#eaf0f5] hover:border-[#ff8a00]"
                            >
                                Temukan member
                            </Link>
                        </div>
                        <div className="pointer-events-none absolute right-4 -bottom-16 size-44 rounded-full border border-[#ff8a00]/20 shadow-[0_0_0_20px_rgba(255,138,0,0.03),0_0_0_40px_rgba(255,138,0,0.02)]" />
                    </div>

                    <PostComposer
                        groups={allGroups}
                        defaultType={filters.type === 'opportunity' ? 'opportunity' : 'general'}
                        viewerProfile={viewerProfile}
                    />

                    <div id="feed" className="my-4 flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                            <h2 className="text-sm font-bold text-[#f2f5f8]">
                                {filters.saved
                                    ? 'Saved Posts'
                                    : filters.type === 'opportunity'
                                      ? 'Business Opportunities'
                                      : 'Community Feed'}
                            </h2>
                            {(filters.type || filters.search || filters.saved) && (
                                <Link
                                    href="/community"
                                    className="rounded border border-[#293541] px-2 py-0.5 text-[10px] text-[#ffad49] hover:border-[#ff8a00]"
                                >
                                    Reset filter
                                </Link>
                            )}
                        </div>

                        <div className="flex items-center gap-2">
                            {filters.type === 'opportunity' && (
                                <select
                                    aria-label="Filter kategori peluang"
                                    value={filters.category}
                                    onChange={(e) => updateFilters({ category: e.target.value || undefined })}
                                    className="rounded-lg border border-[#293541] bg-[#111720] px-2.5 py-1.5 text-[11px] text-[#cbd4de]"
                                >
                                    <option value="">Semua Kategori</option>
                                    <option value="partnership">Partnership</option>
                                    <option value="property">Property</option>
                                    <option value="investment">Investment</option>
                                    <option value="other">Lainnya</option>
                                </select>
                            )}
                            <select
                                aria-label="Urutkan feed"
                                value={filters.sort}
                                onChange={(e) => updateFilters({ sort: e.target.value })}
                                className="rounded-lg border border-[#293541] bg-[#111720] px-2.5 py-1.5 text-[11px] text-[#cbd4de]"
                            >
                                <option value="latest">Terbaru</option>
                                <option value="popular">Populer</option>
                                {viewerProfile && <option value="following">Diikuti</option>}
                            </select>
                        </div>
                    </div>

                    {posts.data.length > 0 ? (
                        <div>
                            {posts.data.map((post) => (
                                <PostCard key={post.id} post={post} />
                            ))}

                            {(posts.prev_page_url || posts.next_page_url) && (
                                <div className="mt-4 flex items-center justify-between rounded-[10px] border border-[#26313e] bg-[#111720] px-4 py-3 text-xs">
                                    <span className="text-[#8e9baa]">
                                        Halaman {posts.current_page} dari {posts.last_page}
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
                            Belum ada postingan pada tampilan ini. Jadilah yang pertama berbagi insight!
                        </div>
                    )}
                </section>

                <div className="md:col-start-2 lg:col-start-auto">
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
