import { Link, usePage } from '@inertiajs/react';
import { ArrowRight, Heart, MessageCircle, UsersRound } from 'lucide-react';
import LazyImage from '@/components/lazy-image';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { communityName } from '@/lib/community-brand';
import { index as feed } from '@/routes/community';
import type { CommunityPostPreview } from '@/types/community';

function CommunityPreviewCard({ post }: { post: CommunityPostPreview }) {
    const postUrl = feed({ query: { post: post.id } });

    return (
        <article className="group flex h-[19rem] min-w-0 snap-start flex-col overflow-hidden rounded-xl border border-[#303740] bg-[#1d2227] transition-colors hover:border-orange-400/45 hover:bg-[#222930] motion-reduce:transition-none">
            <Link
                href={postUrl}
                className="flex min-h-0 flex-1 flex-col focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-orange-400"
            >
                <div className="flex items-center gap-2.5 px-3.5 pt-3.5">
                    <Avatar className="size-8 shrink-0">
                        <AvatarImage
                            src={post.author.profile_photo_url ?? undefined}
                            alt=""
                        />
                        <AvatarFallback className="bg-[#303943] text-xs font-semibold text-slate-100">
                            {post.author.name.trim().charAt(0).toUpperCase()}
                        </AvatarFallback>
                    </Avatar>
                    <div className="min-w-0 flex-1">
                        <p className="truncate text-xs font-semibold text-gray-100">
                            {post.author.name}
                        </p>
                        <time
                            dateTime={post.created_at}
                            className="block text-[11px] text-gray-500"
                        >
                            {post.created_at_human}
                        </time>
                    </div>
                </div>

                <div className="flex min-h-0 flex-1 flex-col gap-2 px-3.5 py-3">
                    <span className="w-fit rounded-full bg-orange-400/10 px-2 py-0.5 text-[10px] font-semibold text-orange-300">
                        {post.type_label}
                    </span>
                    {post.title && (
                        <h3 className="line-clamp-2 text-sm font-bold leading-snug text-gray-100 group-hover:text-orange-200">
                            {post.title}
                        </h3>
                    )}
                    <p className="line-clamp-4 text-xs leading-relaxed text-gray-300">
                        {post.excerpt}
                    </p>
                    {post.image_url && (
                        <div className="relative mt-auto h-16 overflow-hidden rounded-lg bg-[#2a3138]">
                            <LazyImage
                                src={post.image_url}
                                alt={post.title || 'Gambar postingan komunitas'}
                                containerClassName="absolute inset-0"
                            />
                        </div>
                    )}
                </div>

                <div className="flex items-center gap-3 border-t border-white/10 px-3.5 py-2.5 text-[11px] text-gray-400">
                    <span className="inline-flex items-center gap-1">
                        <Heart aria-hidden="true" className="size-3.5" />
                        {post.likes_count}
                        <span className="sr-only"> suka</span>
                    </span>
                    <span className="inline-flex items-center gap-1">
                        <MessageCircle aria-hidden="true" className="size-3.5" />
                        {post.comments_count}
                        <span className="sr-only"> komentar</span>
                    </span>
                    <span className="ml-auto text-orange-300">Baca</span>
                </div>
            </Link>
        </article>
    );
}

function CommunityPreviewSkeleton() {
    return (
        <div className="grid gap-3 md:grid-cols-3">
            {[1, 2, 3].map((item) => (
                <div
                    key={item}
                    className="h-[19rem] animate-pulse rounded-xl border border-[#303740] bg-[#1d2227] p-4 motion-reduce:animate-none"
                >
                    <div className="h-8 w-2/3 rounded bg-white/10" />
                    <div className="mt-6 h-3 w-1/3 rounded bg-white/10" />
                    <div className="mt-3 h-3 w-full rounded bg-white/10" />
                    <div className="mt-2 h-3 w-5/6 rounded bg-white/10" />
                </div>
            ))}
        </div>
    );
}

export default function HomeCommunityPosts({
    posts,
}: {
    posts: CommunityPostPreview[];
}) {
    const { auth } = usePage<{ auth: { user: { roles?: string[] } | null } }>().props;
    const hasCommunityAccess = Boolean(
        auth.user?.roles?.some((role) =>
            ['member', 'author', 'admin', 'editor', 'contributor'].includes(role),
        ),
    );

    return (
        <section aria-labelledby="home-community-heading" className="w-full px-2 pt-8 sm:px-4">
            <div className="min-w-0 rounded-2xl border border-[#303740] bg-[#181d22] p-3 sm:p-5">
                <header className="flex flex-wrap items-start justify-between gap-3">
                    <div className="flex min-w-0 items-start gap-3">
                        <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-orange-400/10 text-orange-300">
                            <UsersRound aria-hidden="true" className="size-5" />
                        </span>
                        <div className="min-w-0">
                            <h2 id="home-community-heading" className="text-base font-bold text-gray-100 sm:text-lg">
                                {communityName}
                            </h2>
                            <p className="mt-0.5 text-xs text-gray-400 sm:text-sm">
                                Ruang berbagi insight, peluang, dan koneksi.
                            </p>
                        </div>
                    </div>
                    <Link
                        href={feed()}
                        className="inline-flex min-h-8 items-center gap-1 rounded-lg px-2 text-xs font-semibold text-orange-300 transition-colors hover:bg-orange-400/10 hover:text-orange-200 focus-visible:outline-2 focus-visible:outline-orange-400"
                    >
                        Lihat Komunitas
                        <ArrowRight aria-hidden="true" className="size-3.5" />
                    </Link>
                </header>

                <div className="mt-4">
                    {posts.length > 0 ? (
                        <div className="flex gap-3 overflow-x-auto overscroll-x-contain pb-1 [scrollbar-width:none] md:grid md:grid-cols-3 md:overflow-visible">
                            {posts.slice(0, 3).map((post) => (
                                <div key={post.id} className="w-[min(82vw,19rem)] shrink-0 md:w-auto">
                                    <CommunityPreviewCard post={post} />
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div className="rounded-xl border border-dashed border-[#394653] px-4 py-8 text-center text-sm text-gray-400">
                            Belum ada postingan komunitas terbaru.
                        </div>
                    )}
                </div>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-4">
                    <div>
                        <p className="text-sm font-semibold text-gray-100">
                            Bergabung dalam percakapan
                        </p>
                        <p className="mt-0.5 text-xs text-gray-400">
                            Temukan insight dan peluang baru bersama komunitas.
                        </p>
                    </div>
                    <Link
                        href={feed(hasCommunityAccess ? { query: { compose: 1 } } : undefined)}
                        className="inline-flex min-h-9 items-center gap-1.5 rounded-lg bg-[#ff981f] px-3.5 text-xs font-bold text-[#16191e] transition-colors hover:bg-orange-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-400"
                    >
                        {auth.user ? (hasCommunityAccess ? 'Buat Postingan' : 'Buka Komunitas') : 'Gabung Circle'}
                        <ArrowRight aria-hidden="true" className="size-3.5" />
                    </Link>
                </div>
            </div>
        </section>
    );
}

export { CommunityPreviewSkeleton };
