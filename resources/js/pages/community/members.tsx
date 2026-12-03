import { Head, Link, router, usePage } from '@inertiajs/react';
import { Search } from 'lucide-react';
import { useState } from 'react';
import ProfileSidebar from '@/components/community/profile-sidebar';
import CommunityLayout from '@/layouts/community-layout';
import type { PaginatedResponse, User } from '@/types';
import type { CommunityMember, CommunitySidebarProps } from '@/types/community';

interface MembersPageProps extends CommunitySidebarProps {
    members: PaginatedResponse<CommunityMember>;
    filters: {
        search: string;
        tier: string;
        network: string;
    };
}

export default function CommunityMembers({ members, filters, viewerProfile }: MembersPageProps) {
    const { auth } = usePage<{ auth: { user: User | null } }>().props;
    const [search, setSearch] = useState(filters.search);

    const applyFilter = (patch: Record<string, string | undefined>) => {
        router.get(
            '/community/members',
            {
                search: filters.search || undefined,
                tier: filters.tier || undefined,
                network: filters.network || undefined,
                ...patch,
            },
            { preserveState: true },
        );
    };

    const handleSearch = (e: React.FormEvent) => {
        e.preventDefault();
        applyFilter({ search: search.trim() || undefined });
    };

    const handleFollow = (memberId: number) => {
        if (!auth.user) {
            router.visit('/login');
            return;
        }
        router.post(`/community/members/${memberId}/follow`, {}, { preserveScroll: true });
    };

    return (
        <CommunityLayout activeNav="members">
            <Head title="Direktori Member — Grapadi Circle" />

            <div className="grid grid-cols-1 items-start gap-4 md:grid-cols-[240px_minmax(0,1fr)]">
                <div className="hidden md:block">
                    <ProfileSidebar
                        viewerProfile={viewerProfile}
                        activeSection={filters.network === 'following' ? 'network' : 'members'}
                    />
                </div>

                <section className="space-y-4">
                    <div className="rounded-[13px] border border-[#26313e] bg-[#111720] p-5">
                        <span className="text-[10px] font-black tracking-[1.2px] text-[#ffad49]">
                            GRAPADI CIRCLE · NETWORK
                        </span>
                        <h1 className="mt-1 text-xl font-extrabold text-[#f2f5f8]">Direktori Member</h1>
                        <p className="mt-1 text-xs text-[#8e9baa]">
                            Temukan pengusaha, investor, dan profesional terverifikasi di ekosistem GrapadiNews.
                        </p>

                        <div className="mt-4 flex flex-col gap-2.5 sm:flex-row">
                            <form onSubmit={handleSearch} className="relative flex flex-1 gap-2">
                                <div className="relative flex-1">
                                    <Search className="pointer-events-none absolute top-1/2 left-3 size-3.5 -translate-y-1/2 text-[#8e9baa]" />
                                    <input
                                        type="text"
                                        value={search}
                                        onChange={(e) => setSearch(e.target.value)}
                                        placeholder="Cari nama, jabatan, perusahaan, kota, atau nomor KTA..."
                                        className="w-full rounded-lg border border-[#2b3744] bg-[#0b1118] py-2 pr-3 pl-9 text-xs text-white placeholder-[#7f8d9c] outline-none focus:border-[#ff8a00]"
                                    />
                                </div>
                                <button
                                    type="submit"
                                    className="rounded-lg bg-[#ff8a00] px-4 py-2 text-xs font-extrabold text-[#161b20] hover:bg-[#ff9a16]"
                                >
                                    Cari
                                </button>
                            </form>

                            <select
                                value={filters.tier}
                                onChange={(e) => applyFilter({ tier: e.target.value || undefined })}
                                className="rounded-lg border border-[#2b3744] bg-[#0b1118] px-3 py-2 text-xs text-[#cbd4de]"
                            >
                                <option value="">Semua Tier</option>
                                <option value="free">Free Member</option>
                                <option value="pro">Premium Member</option>
                                <option value="founding">Founding Member</option>
                            </select>

                            {auth.user && (
                                <select
                                    value={filters.network}
                                    onChange={(e) => applyFilter({ network: e.target.value || undefined })}
                                    className="rounded-lg border border-[#2b3744] bg-[#0b1118] px-3 py-2 text-xs text-[#cbd4de]"
                                >
                                    <option value="">Semua Member</option>
                                    <option value="following">Diikuti (My Network)</option>
                                </select>
                            )}
                        </div>
                    </div>

                    {members.data.length > 0 ? (
                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                            {members.data.map((member) => (
                                <article
                                    key={member.id}
                                    className="flex flex-col justify-between rounded-[13px] border border-[#26313e] bg-[#111720] p-4"
                                >
                                    <div>
                                        <div className="flex items-start justify-between gap-2">
                                            <Link
                                                href={`/community/members/${member.id}`}
                                                className="grid size-12 shrink-0 place-items-center overflow-hidden rounded-full bg-gradient-to-br from-[#b4c2cd] to-[#344756] text-base font-black text-[#17202a]"
                                            >
                                                {member.profile_photo_url ? (
                                                    <img
                                                        src={member.profile_photo_url}
                                                        alt={member.name}
                                                        className="size-full object-cover"
                                                    />
                                                ) : (
                                                    member.name.charAt(0).toUpperCase()
                                                )}
                                            </Link>
                                            <span className="rounded border border-[#ff8a00]/30 bg-[#ff8a00]/10 px-2 py-0.5 text-[9px] font-black tracking-wide text-[#ffae49]">
                                                {member.membership_tier_label}
                                            </span>
                                        </div>

                                        <div className="mt-3 flex items-center gap-1.5">
                                            <Link
                                                href={`/community/members/${member.id}`}
                                                className="truncate text-sm font-bold text-[#f2f5f8] hover:text-[#ff8a00]"
                                            >
                                                {member.name}
                                            </Link>
                                            {member.is_verified_member && (
                                                <span className="inline-flex size-4 shrink-0 items-center justify-center rounded-full bg-[#ff8a00]/20 text-[10px] font-bold text-[#ff8a00]">
                                                    ✓
                                                </span>
                                            )}
                                        </div>

                                        <p className="mt-0.5 truncate text-[11px] text-[#8e9baa]">{member.headline}</p>
                                        {member.city && (
                                            <p className="mt-0.5 text-[10px] text-[#6d7c8d]">{member.city}</p>
                                        )}
                                        {member.member_number && (
                                            <Link
                                                href={`/kta/verify/${member.member_number}`}
                                                className="mt-2 inline-block font-mono text-[10px] text-[#93a0ae] hover:text-[#ffad49] hover:underline"
                                            >
                                                KTA: {member.member_number}
                                            </Link>
                                        )}
                                    </div>

                                    <div className="mt-4 flex items-center justify-between gap-2 border-t border-[#26313d] pt-3">
                                        <span className="text-[10px] text-[#8e9baa]">
                                            {member.followers_count ?? 0} Followers · {member.posts_count ?? 0} Posts
                                        </span>
                                        {auth.user?.id !== member.id && (
                                            <button
                                                type="button"
                                                onClick={() => handleFollow(member.id)}
                                                className={`rounded-md border px-2.5 py-1 text-[10px] font-extrabold transition-colors ${
                                                    member.is_following
                                                        ? 'border-[#19c78a]/40 bg-[#103026] text-[#19c78a]'
                                                        : 'border-[#344252] bg-[#18232e] text-[#ffad49] hover:border-[#ff8a00]'
                                                }`}
                                            >
                                                {member.is_following ? '✓ Following' : '+ Follow'}
                                            </button>
                                        )}
                                    </div>
                                </article>
                            ))}
                        </div>
                    ) : (
                        <div className="rounded-[13px] border border-dashed border-[#354352] bg-[#111720] p-8 text-center text-xs text-[#8492a1]">
                            Tidak ada member yang sesuai dengan pencarian.
                        </div>
                    )}

                    {(members.prev_page_url || members.next_page_url) && (
                        <div className="flex items-center justify-between rounded-[10px] border border-[#26313e] bg-[#111720] px-4 py-3 text-xs">
                            <span className="text-[#8e9baa]">
                                Halaman {members.current_page} dari {members.last_page}
                            </span>
                            <div className="flex gap-2">
                                {members.prev_page_url && (
                                    <Link
                                        href={members.prev_page_url}
                                        className="rounded-md border border-[#354352] bg-[#18222d] px-3 py-1.5 text-[11px] font-bold text-[#eaf0f5]"
                                    >
                                        ← Sebelumnya
                                    </Link>
                                )}
                                {members.next_page_url && (
                                    <Link
                                        href={members.next_page_url}
                                        className="rounded-md bg-[#ff8a00] px-3 py-1.5 text-[11px] font-extrabold text-[#161b20]"
                                    >
                                        Berikutnya →
                                    </Link>
                                )}
                            </div>
                        </div>
                    )}
                </section>
            </div>
        </CommunityLayout>
    );
}
