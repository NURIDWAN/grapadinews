import { Head, Link, router, usePage } from '@inertiajs/react';
import ProfileSidebar from '@/components/community/profile-sidebar';
import CommunityLayout from '@/layouts/community-layout';
import type { User } from '@/types';
import type { CommunityGroupSummary, CommunitySidebarProps } from '@/types/community';

interface GroupsPageProps extends CommunitySidebarProps {
    groups: CommunityGroupSummary[];
}

export default function CommunityGroups({ groups, viewerProfile }: GroupsPageProps) {
    const { auth } = usePage<{ auth: { user: User | null } }>().props;

    const handleJoin = (slug: string) => {
        if (!auth.user) {
            router.visit('/login');
            return;
        }
        router.post(`/community/groups/${slug}/join`, {}, { preserveScroll: true });
    };

    return (
        <CommunityLayout activeNav="groups">
            <Head title="Grup Diskusi — Grapadi Circle" />

            <div className="grid grid-cols-1 items-start gap-4 md:grid-cols-[240px_minmax(0,1fr)]">
                <div className="hidden md:block">
                    <ProfileSidebar viewerProfile={viewerProfile} activeSection="groups" />
                </div>

                <section className="space-y-4">
                    <div className="rounded-[13px] border border-[#26313e] bg-[#111720] p-5">
                        <span className="text-[10px] font-black tracking-[1.2px] text-[#ffad49]">
                            GRAPADI CIRCLE · GROUPS
                        </span>
                        <h1 className="mt-1 text-xl font-extrabold text-[#f2f5f8]">Grup Diskusi Komunitas</h1>
                        <p className="mt-1 text-xs text-[#8e9baa]">
                            Bergabung ke grup tematik untuk berdiskusi lebih fokus bersama sesama praktisi dan pelaku usaha.
                        </p>
                    </div>

                    {groups.length > 0 ? (
                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                            {groups.map((group) => (
                                <article
                                    key={group.id}
                                    className="flex flex-col justify-between rounded-[13px] border border-[#26313e] bg-[#111720] p-5"
                                >
                                    <div>
                                        <div className="flex items-center gap-3">
                                            <div
                                                style={{ backgroundColor: group.accent_color || '#2b3b4c' }}
                                                className="grid size-11 shrink-0 place-items-center rounded-xl text-base font-black text-white"
                                            >
                                                {group.name.charAt(0).toUpperCase()}
                                            </div>
                                            <div>
                                                <Link
                                                    href={`/community/groups/${group.slug}`}
                                                    className="text-sm font-bold text-[#f2f5f8] hover:text-[#ff8a00]"
                                                >
                                                    {group.name}
                                                </Link>
                                                <div className="text-[11px] text-[#8e9baa]">
                                                    {group.members_count} members · {group.posts_count ?? 0} posts
                                                </div>
                                            </div>
                                        </div>

                                        {group.description && (
                                            <p className="mt-3 text-xs leading-relaxed text-[#b3bec9]">
                                                {group.description}
                                            </p>
                                        )}
                                    </div>

                                    <div className="mt-4 flex items-center justify-between border-t border-[#26313d] pt-3">
                                        <Link
                                            href={`/community/groups/${group.slug}`}
                                            className="text-xs font-bold text-[#ffad49] hover:underline"
                                        >
                                            Buka Diskusi →
                                        </Link>
                                        <button
                                            type="button"
                                            onClick={() => handleJoin(group.slug)}
                                            className={`rounded-lg border px-3.5 py-1.5 text-[11px] font-extrabold transition-colors ${
                                                group.is_joined
                                                    ? 'border-[#19c78a]/40 bg-[#103026] text-[#19c78a]'
                                                    : 'border-[#ff8a00] bg-[#ff8a00] text-[#161b20] hover:bg-[#ff9a16]'
                                            }`}
                                        >
                                            {group.is_joined ? '✓ Joined' : '+ Join Group'}
                                        </button>
                                    </div>
                                </article>
                            ))}
                        </div>
                    ) : (
                        <div className="rounded-[13px] border border-dashed border-[#354352] bg-[#111720] p-8 text-center text-xs text-[#8492a1]">
                            Belum ada grup diskusi aktif.
                        </div>
                    )}
                </section>
            </div>
        </CommunityLayout>
    );
}
