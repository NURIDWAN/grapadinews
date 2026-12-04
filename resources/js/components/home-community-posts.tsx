import { Link } from '@inertiajs/react';
import {
    ArrowRight,
    ArrowUpRight,
    ChevronRight,
    Ellipsis,
    Heart,
    MessageCircle,
    MessagesSquare,
    Plus,
    UsersRound,
} from 'lucide-react';
import LazyImage from '@/components/lazy-image';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { communityName } from '@/lib/community-brand';
import { index as feed } from '@/routes/community';
import { show as memberProfile } from '@/routes/community/members';
import type { CommunityPostPreview } from '@/types/community';

function HomeCommunityPost({ post }: { post: CommunityPostPreview }) {
    const postUrl = `${feed.url({ query: { post: post.id } })}#feed`;

    return (
        <article className="flex h-full min-h-80 min-w-0 flex-col gap-2.5 rounded-xl border border-[#343c44] bg-[#23292f] p-3 transition-colors hover:border-orange-400/45">
            <div className="flex min-w-0 items-center gap-2">
                <Avatar className="size-8 shrink-0">
                    <AvatarImage
                        src={post.author.profile_photo_url ?? undefined}
                        alt=""
                    />
                    <AvatarFallback className="bg-slate-700 text-sm font-semibold text-slate-100">
                        {post.author.name.trim().charAt(0).toUpperCase()}
                    </AvatarFallback>
                </Avatar>
                <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-gray-100">
                        {post.author.name}
                    </p>
                    <time
                        dateTime={post.created_at}
                        className="block text-xs text-gray-400"
                    >
                        {post.created_at_human}
                    </time>
                </div>
                <DropdownMenu>
                    <DropdownMenuTrigger
                        type="button"
                        aria-label={`Opsi postingan ${post.author.name}`}
                        className="grid size-8 shrink-0 place-items-center rounded-lg text-gray-300 hover:bg-white/5 focus-visible:outline-2 focus-visible:outline-orange-400"
                    >
                        <Ellipsis aria-hidden="true" className="size-4" />
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                        <DropdownMenuItem asChild>
                            <Link href={postUrl}>Buka postingan</Link>
                        </DropdownMenuItem>
                        <DropdownMenuItem asChild>
                            <Link href={memberProfile(post.author.id)}>
                                Lihat profil penulis
                            </Link>
                        </DropdownMenuItem>
                    </DropdownMenuContent>
                </DropdownMenu>
            </div>
            <Link
                href={postUrl}
                className="group flex min-w-0 flex-1 flex-col gap-3 rounded-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-400"
            >
                <p className="text-xs font-medium text-orange-300">
                    {post.type_label}
                </p>
                <div className="min-w-0 flex-1 space-y-1">
                    {post.title && (
                        <h3 className="line-clamp-2 text-sm font-semibold wrap-anywhere text-gray-100 group-hover:text-orange-200">
                            {post.title}
                        </h3>
                    )}
                    {post.excerpt && (
                        <p className="line-clamp-3 text-sm leading-snug wrap-anywhere text-gray-200">
                            {post.excerpt}
                        </p>
                    )}
                </div>
                <div className="relative grid aspect-[2/1] w-full place-items-center overflow-hidden rounded-lg bg-[#2a3138]">
                    {post.image_url ? (
                        <LazyImage
                            src={post.image_url}
                            alt=""
                            containerClassName="absolute inset-0"
                        />
                    ) : (
                        <div className="flex flex-col items-center gap-1.5 text-xs text-gray-300">
                            <MessagesSquare
                                aria-hidden="true"
                                className="size-7 text-slate-500"
                            />
                            {post.type_label === 'Diskusi'
                                ? 'Diskusi komunitas'
                                : post.type_label}
                        </div>
                    )}
                </div>
                <div className="mt-1.5 flex items-center gap-3 border-t border-white/10 pt-3 text-xs text-gray-300">
                    <span className="inline-flex items-center gap-1">
                        <Heart aria-hidden="true" className="size-3.5" />
                        {post.likes_count}
                        <span className="sr-only"> suka</span>
                    </span>
                    <span className="inline-flex items-center gap-1">
                        <MessageCircle
                            aria-hidden="true"
                            className="size-3.5"
                        />
                        {post.comments_count}
                        <span className="sr-only"> komentar</span>
                    </span>
                    <ArrowUpRight
                        aria-hidden="true"
                        className="ml-auto size-3.5 group-hover:text-orange-300"
                    />
                </div>
            </Link>
        </article>
    );
}

export default function HomeCommunityPosts({
    posts,
}: {
    posts: CommunityPostPreview[];
}) {
    if (!posts.length) {
        return null;
    }

    return (
        <section
            aria-labelledby="home-community-heading"
            className="w-full px-2 pt-8 sm:px-4"
        >
            <div className="min-w-0 rounded-2xl border border-[#303740] bg-[#1d2227] p-2.5 sm:p-4">
                <div className="mb-2 flex flex-wrap items-center justify-between gap-x-2">
                    <h2
                        id="home-community-heading"
                        className="flex min-w-0 items-center gap-1.5 text-base font-bold text-orange-300 md:text-lg"
                    >
                        <UsersRound
                            aria-hidden="true"
                            className="size-4 shrink-0"
                        />
                        {communityName}
                    </h2>
                    <Link
                        href={feed()}
                        className="inline-flex min-h-8 items-center gap-1 rounded-lg text-xs font-medium text-orange-300 hover:text-orange-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-400"
                    >
                        Lihat semua
                        <ChevronRight aria-hidden="true" className="size-3.5" />
                    </Link>
                </div>
                <p className="mb-3 text-sm text-gray-400">
                    Diskusi dan berbagi wawasan bersama komunitas.
                </p>
                <ul
                    aria-label="Postingan terbaru"
                    className="grid min-w-0 snap-x snap-mandatory auto-cols-[min(76%,19rem)] grid-flow-col gap-2.5 overflow-x-auto overscroll-x-contain [scrollbar-width:none] md:auto-cols-[calc((100%-1.5rem)/3)] md:gap-3 lg:grid-cols-4"
                >
                    {posts.map((post) => (
                        <li key={post.id} className="min-w-0 snap-start">
                            <HomeCommunityPost post={post} />
                        </li>
                    ))}
                </ul>
                <div className="mt-4 hidden flex-wrap items-center justify-between gap-3 rounded-lg border border-orange-400/35 bg-orange-400/5 p-3 md:flex">
                    <div>
                        <h3 className="text-sm font-bold text-gray-100">
                            Punya topik menarik?
                        </h3>
                        <p className="mt-0.5 text-sm text-gray-300">
                            Mulai diskusi bersama anggota {communityName}.
                        </p>
                    </div>
                    <Link
                        href={feed({ query: { compose: 1 } })}
                        className="inline-flex min-h-9 items-center gap-1.5 rounded-lg bg-[#ff981f] px-3 text-sm font-semibold text-[#16191e] hover:bg-orange-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-400"
                    >
                        <Plus aria-hidden="true" className="size-4" /> Buat
                        diskusi
                    </Link>
                </div>
                <Link
                    href={feed()}
                    className="mt-3 flex min-h-10 items-center justify-center gap-1.5 rounded-lg bg-[#ff981f] px-3 text-sm font-semibold text-[#16191e] hover:bg-orange-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-400 md:hidden"
                >
                    Jelajahi Grapadi Circle{' '}
                    <ArrowRight aria-hidden="true" className="size-4" />
                </Link>
            </div>
        </section>
    );
}
