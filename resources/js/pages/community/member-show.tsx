import { Head, Link, router, usePage } from '@inertiajs/react';
import { CreditCard, MapPin, ShieldCheck } from 'lucide-react';
import { CommunityActionButton } from '@/components/community/community-auth';
import PostCard from '@/components/community/post-card';
import CommunityWorkspace from '@/layouts/community-workspace';
import type { PaginatedResponse, User } from '@/types';
import type { CommunityMember, CommunityPostItem } from '@/types/community';

interface MemberShowProps {
    member: CommunityMember;
    posts: PaginatedResponse<CommunityPostItem>;
}

export default function CommunityMemberShow({
    member,
    posts,
}: MemberShowProps) {
    const { auth } = usePage<{ auth: { user: User | null } }>().props;
    const isOwnProfile = auth.user?.id === member.id;

    const handleFollow = () => {
        router.post(
            `/community/members/${member.id}/follow`,
            {},
            { preserveScroll: true },
        );
    };

    return (
        <CommunityWorkspace activeNav="members">
            <Head title={`${member.name} — Grapadi Circle`} />

            <section className="space-y-4">
                <div className="overflow-hidden rounded-[13px] border border-[#26313e] bg-[#111720]">
                    <div className="h-28 bg-gradient-to-r from-[#2a3b4e] via-[#111923] to-[#4b2c12]" />
                    <div className="px-5 pb-5">
                        <div className="-mt-10 flex flex-wrap items-end justify-between gap-4">
                            <div className="grid size-20 place-items-center overflow-hidden rounded-full border-4 border-[#111720] bg-gradient-to-br from-[#b4c2cd] to-[#344756] text-2xl font-black text-[#17202a]">
                                {member.profile_photo_url ? (
                                    <img
                                        src={member.profile_photo_url}
                                        alt={member.name}
                                        className="size-full object-cover"
                                    />
                                ) : (
                                    member.name.charAt(0).toUpperCase()
                                )}
                            </div>

                            <div className="flex flex-wrap items-center gap-2">
                                {member.member_number && (
                                    <Link
                                        href={`/kta/verify/${member.member_number}`}
                                        className="inline-flex items-center gap-1.5 rounded-lg border border-[#354352] bg-[#18222d] px-3 py-1.5 text-[11px] font-bold text-[#eaf0f5] hover:border-[#ff8a00]"
                                    >
                                        <ShieldCheck className="size-3.5 text-[#19c78a]" />
                                        Lihat KTA
                                    </Link>
                                )}
                                {isOwnProfile ? (
                                    <Link
                                        href="/dashboard"
                                        className="inline-flex items-center gap-1.5 rounded-lg bg-[#ff8a00] px-3.5 py-1.5 text-[11px] font-extrabold text-[#161b20] hover:bg-[#ff9a16]"
                                    >
                                        <CreditCard className="size-3.5" />
                                        Dashboard Member
                                    </Link>
                                ) : (
                                    <CommunityActionButton
                                        onClick={handleFollow}
                                        className={`rounded-lg border px-4 py-1.5 text-xs font-extrabold transition-colors ${
                                            member.is_following
                                                ? 'border-[#19c78a]/40 bg-[#103026] text-[#19c78a]'
                                                : 'border-[#ff8a00] bg-[#ff8a00] text-[#161b20] hover:bg-[#ff9a16]'
                                        }`}
                                    >
                                        {member.is_following
                                            ? '✓ Following'
                                            : '+ Follow'}
                                    </CommunityActionButton>
                                )}
                            </div>
                        </div>

                        <div className="mt-3 flex flex-wrap items-center gap-2">
                            <h1 className="text-xl font-extrabold text-[#f2f5f8]">
                                {member.name}
                            </h1>
                            {member.is_verified_member && (
                                <span className="inline-flex items-center gap-1 rounded-full bg-[#ff8a00]/15 px-2 py-0.5 text-[10px] font-bold text-[#ffad49]">
                                    ✓ Verified
                                </span>
                            )}
                            <span className="rounded border border-[#ff8a00]/30 px-2 py-0.5 text-[10px] font-black text-[#ffae49]">
                                {member.membership_tier_label}
                            </span>
                        </div>

                        <p className="mt-1 text-xs text-[#c1cbd5]">
                            {member.headline}
                        </p>

                        <div className="mt-2 flex flex-wrap items-center gap-4 text-[11px] text-[#8e9baa]">
                            {member.city && (
                                <span className="inline-flex items-center gap-1">
                                    <MapPin className="size-3.5 text-[#ff8a00]" />
                                    {member.city}
                                </span>
                            )}
                            {member.member_number && (
                                <Link
                                    href={`/kta/verify/${member.member_number}`}
                                    className="font-mono hover:text-[#ffad49] hover:underline"
                                >
                                    KTA: {member.member_number}
                                </Link>
                            )}
                            <span>
                                Bergabung: {member.member_since_formatted}
                            </span>
                        </div>

                        {member.bio && (
                            <p className="mt-3 max-w-2xl text-xs leading-relaxed text-[#aab6c4]">
                                {member.bio}
                            </p>
                        )}

                        {member.is_premium &&
                            (member.business_category ||
                                member.business_website ||
                                member.business_whatsapp ||
                                member.business_description) && (
                                <div className="mt-3 rounded-xl border border-[#293541] bg-[#0d131b] p-3 text-xs">
                                    <div className="flex flex-wrap items-center justify-between gap-2">
                                        <span className="font-bold text-[#ffad49]">
                                            Profil Bisnis
                                        </span>
                                        {member.business_category && (
                                            <span className="rounded bg-[#ff8a00]/15 px-2 py-0.5 text-[10px] font-semibold text-[#ffad49]">
                                                {member.business_category}
                                            </span>
                                        )}
                                    </div>
                                    {member.business_description && (
                                        <p className="mt-1.5 leading-relaxed text-[#b3bec9]">
                                            {member.business_description}
                                        </p>
                                    )}
                                    <div className="mt-2 flex flex-wrap gap-4 text-[11px] text-[#8e9baa]">
                                        {member.business_website && (
                                            <a
                                                href={member.business_website}
                                                target="_blank"
                                                rel="noreferrer"
                                                className="text-[#ffad49] hover:underline"
                                            >
                                                {member.business_website}
                                            </a>
                                        )}
                                        {member.business_whatsapp && (
                                            <span>
                                                WA: {member.business_whatsapp}
                                            </span>
                                        )}
                                    </div>
                                </div>
                            )}

                        <div className="mt-4 flex flex-wrap gap-6 border-t border-[#26313d] pt-3 text-xs">
                            <div>
                                <b className="text-sm text-[#f2f5f8]">
                                    {member.followers_count ?? 0}
                                </b>{' '}
                                <span className="text-[#8e9baa]">
                                    Followers
                                </span>
                            </div>
                            <div>
                                <b className="text-sm text-[#f2f5f8]">
                                    {member.following_count ?? 0}
                                </b>{' '}
                                <span className="text-[#8e9baa]">
                                    Following
                                </span>
                            </div>
                            <div>
                                <b className="text-sm text-[#f2f5f8]">
                                    {member.posts_count ?? 0}
                                </b>{' '}
                                <span className="text-[#8e9baa]">Posts</span>
                            </div>
                        </div>
                    </div>
                </div>

                <h2 className="text-sm font-bold text-[#f2f5f8]">
                    Aktivitas &amp; Postingan Member
                </h2>
                {posts.data.length > 0 ? (
                    posts.data.map((post) => (
                        <PostCard key={post.id} post={post} />
                    ))
                ) : (
                    <div className="rounded-[13px] border border-dashed border-[#354352] bg-[#111720] p-8 text-center text-xs text-[#8492a1]">
                        Member ini belum mempublikasikan postingan di komunitas.
                    </div>
                )}
            </section>
        </CommunityWorkspace>
    );
}
