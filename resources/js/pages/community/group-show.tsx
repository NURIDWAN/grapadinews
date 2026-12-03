import { Head, Link, router, usePage } from '@inertiajs/react';
import PostCard from '@/components/community/post-card';
import PostComposer from '@/components/community/post-composer';
import ProfileSidebar from '@/components/community/profile-sidebar';
import RightSidebar from '@/components/community/right-sidebar';
import CommunityLayout from '@/layouts/community-layout';
import type { PaginatedResponse, User } from '@/types';
import type { CommunityGroupSummary, CommunityPostItem, CommunitySidebarProps } from '@/types/community';

interface GroupShowProps extends CommunitySidebarProps {
    group: CommunityGroupSummary;
    posts: PaginatedResponse<CommunityPostItem>;
}

export default function CommunityGroupShow({
    group,
    posts,
    viewerProfile,
    peopleToConnect,
    featuredOpportunities,
    upcomingEvents,
    popularGroups,
    allGroups,
}: GroupShowProps) {
    const { auth } = usePage<{ auth: { user: User | null } }>().props;

    const handleJoin = () => {
        if (!auth.user) {
            router.visit('/login');
            return;
        }
        router.post(`/community/groups/${group.slug}/join`, {}, { preserveScroll: true });
    };

    return (
        <CommunityLayout activeNav="groups">
            <Head title={`${group.name} — Grapadi Circle`} />

            <div className="grid grid-cols-1 items-start gap-4 md:grid-cols-[220px_minmax(0,1fr)] lg:grid-cols-[240px_minmax(0,1fr)_280px]">
                <div className="hidden md:block">
                    <ProfileSidebar viewerProfile={viewerProfile} activeSection="groups" />
                </div>

                <section className="min-w-0">
                    <div className="mb-3.5 rounded-[13px] border border-[#26313e] bg-[#111720] p-5">
                        <div className="flex flex-wrap items-center justify-between gap-3">
                            <div className="flex items-center gap-3">
                                <div
                                    style={{ backgroundColor: group.accent_color || '#2b3b4c' }}
                                    className="grid size-12 shrink-0 place-items-center rounded-xl text-lg font-black text-white"
                                >
                                    {group.name.charAt(0).toUpperCase()}
                                </div>
                                <div>
                                    <h1 className="text-lg font-extrabold text-[#f2f5f8]">{group.name}</h1>
                                    <div className="text-[11px] text-[#8e9baa]">{group.members_count} members</div>
                                </div>
                            </div>

                            <button
                                type="button"
                                onClick={handleJoin}
                                className={`rounded-lg border px-4 py-2 text-xs font-extrabold transition-colors ${
                                    group.is_joined
                                        ? 'border-[#19c78a]/40 bg-[#103026] text-[#19c78a]'
                                        : 'border-[#ff8a00] bg-[#ff8a00] text-[#161b20] hover:bg-[#ff9a16]'
                                }`}
                            >
                                {group.is_joined ? '✓ Joined' : '+ Join Group'}
                            </button>
                        </div>

                        {group.description && (
                            <p className="mt-3 text-xs leading-relaxed text-[#b3bec9]">{group.description}</p>
                        )}
                    </div>

                    <PostComposer
                        groups={allGroups}
                        defaultGroupId={group.id}
                        viewerProfile={viewerProfile}
                    />

                    {posts.data.length > 0 ? (
                        <div>
                            {posts.data.map((post) => (
                                <PostCard key={post.id} post={post} />
                            ))}
                        </div>
                    ) : (
                        <div className="rounded-[13px] border border-dashed border-[#354352] bg-[#111720] p-8 text-center text-xs text-[#8492a1]">
                            Belum ada diskusi di grup ini.{' '}
                            <Link href="/community/groups" className="text-[#ff8a00] hover:underline">
                                Lihat grup lainnya
                            </Link>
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
