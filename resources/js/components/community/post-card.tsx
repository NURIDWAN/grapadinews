import { Link, router, useForm, usePage } from '@inertiajs/react';
import {
    Bookmark,
    Heart,
    MessageSquare,
    Pin,
    Share2,
    Trash2,
} from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';
import { useCommunityLogin } from '@/components/community/community-auth';
import type { User } from '@/types';
import type { CommunityPostItem } from '@/types/community';

interface PostCardProps {
    post: CommunityPostItem;
}

export default function PostCard({ post }: PostCardProps) {
    const { auth } = usePage<{ auth: { user: User | null } }>().props;
    const openLogin = useCommunityLogin();
    const [commentsOpen, setCommentsOpen] = useState(false);

    const commentForm = useForm({
        body: '',
    });

    const requireAuth = (action: () => void) => {
        if (!auth.user) {
            openLogin();
            return;
        }
        action();
    };

    const handleLike = () => {
        router.post(
            `/community/posts/${post.id}/like`,
            {},
            { preserveScroll: true },
        );
    };

    const handleSave = () => {
        requireAuth(() => {
            router.post(
                `/community/posts/${post.id}/save`,
                {},
                { preserveScroll: true },
            );
        });
    };

    const handleDelete = () => {
        if (window.confirm('Hapus postingan ini?')) {
            router.delete(`/community/posts/${post.id}`, {
                preserveScroll: true,
            });
        }
    };

    const handleCommentSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        requireAuth(() => {
            commentForm.post(`/community/posts/${post.id}/comments`, {
                preserveScroll: true,
                onSuccess: () => commentForm.reset(),
            });
        });
    };

    const handleShare = async () => {
        const shareUrl = `${window.location.origin}/community?search=${encodeURIComponent(post.title || post.author.name)}`;
        if (navigator.share) {
            try {
                await navigator.share({
                    title:
                        post.title ||
                        `Postingan ${post.author.name} di Grapadi Circle`,
                    text: post.body.slice(0, 120),
                    url: shareUrl,
                });
                return;
            } catch {
                // fallback to clipboard
            }
        }
        try {
            await navigator.clipboard.writeText(shareUrl);
            toast.success('Link postingan disalin.');
        } catch {
            toast.info('Salin URL dari browser untuk membagikan.');
        }
    };

    return (
        <article className="mb-3 min-w-0 rounded-[13px] border border-[#2c3641] bg-[#191f26] p-3 wrap-anywhere xl:border-[#26313e] xl:bg-[#111720] xl:p-4">
            <div className="flex items-start gap-2.5">
                <Link
                    href={`/community/members/${post.author.id}`}
                    className="grid size-9 shrink-0 place-items-center overflow-hidden rounded-full bg-gradient-to-br from-[#9aaebe] to-[#364755] text-xs font-bold text-[#15191e]"
                >
                    {post.author.profile_photo_url ? (
                        <img
                            src={post.author.profile_photo_url}
                            alt={post.author.name}
                            className="size-full object-cover"
                        />
                    ) : (
                        post.author.name.charAt(0).toUpperCase()
                    )}
                </Link>

                <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-1.5">
                        <Link
                            href={`/community/members/${post.author.id}`}
                            className="text-xs font-bold text-[#f2f5f8] hover:text-[#ff8a00]"
                        >
                            {post.author.name}
                        </Link>
                        {post.author.is_verified_member && (
                            <span
                                title="Verified Member"
                                className="inline-flex size-4 items-center justify-center rounded-full bg-[#ff8a00]/20 text-[10px] font-bold text-[#ff8a00]"
                            >
                                ✓
                            </span>
                        )}
                        {post.is_pinned && (
                            <span className="inline-flex items-center gap-1 rounded bg-[#ff8a00]/15 px-1.5 py-0.5 text-[9px] font-extrabold text-[#ffad49]">
                                <Pin className="size-2.5" /> PINNED
                            </span>
                        )}
                        {post.type === 'opportunity' &&
                            post.opportunity_category_label && (
                                <span className="rounded bg-[#103026] px-1.5 py-0.5 text-[9px] font-black tracking-wide text-[#19c78a]">
                                    {post.opportunity_category_label}
                                </span>
                            )}
                        {post.group && (
                            <Link
                                href={`/community/groups/${post.group.slug}`}
                                className="rounded bg-[#18232e] px-1.5 py-0.5 text-[9px] font-semibold text-[#93a0ae] hover:text-white"
                            >
                                in {post.group.name}
                            </Link>
                        )}
                    </div>
                    <small className="block text-[10px] text-[#8e9baa]">
                        {post.author.headline} · {post.created_at_human}
                    </small>
                </div>

                {post.can_delete && (
                    <button
                        type="button"
                        onClick={handleDelete}
                        title="Hapus postingan"
                        className="rounded p-1 text-[#8996a5] hover:bg-red-500/10 hover:text-red-400"
                    >
                        <Trash2 className="size-3.5" />
                    </button>
                )}
            </div>

            {post.title && (
                <h3 className="mt-3 text-sm font-bold text-[#f2f5f8]">
                    {post.title}
                </h3>
            )}

            {/<[a-z][\s\S]*>/i.test(post.body) ? (
                <div
                    className="prose prose-sm prose-invert mt-2.5 max-w-none text-[13px] leading-relaxed text-[#c1cbd5] prose-headings:text-[#f2f5f8] prose-a:text-[#ffad49] prose-strong:text-[#f2f5f8]"
                    dangerouslySetInnerHTML={{ __html: post.body }}
                />
            ) : (
                <div className="mt-2.5 space-y-2 text-[13px] leading-relaxed whitespace-pre-line text-[#c1cbd5]">
                    {post.body}
                </div>
            )}

            {post.image_url && (
                <div className="mt-3 overflow-hidden rounded-[9px] border border-[#26313e]">
                    <img
                        src={post.image_url}
                        alt={post.title || 'Lampiran komunitas'}
                        className="max-h-96 w-full object-cover"
                    />
                </div>
            )}

            {post.tags.length > 0 && (
                <div className="mt-3 flex flex-wrap gap-1.5">
                    {post.tags.map((tag) => (
                        <span
                            key={tag}
                            className="rounded-[5px] bg-[#2c2116] px-2 py-0.5 text-[10px] font-medium text-[#f0a34a]"
                        >
                            #{tag}
                        </span>
                    ))}
                </div>
            )}

            <div className="mt-3 flex flex-wrap items-center justify-between gap-x-2 border-t border-[#26313d] pt-1 [&>button]:min-h-9 xl:justify-start xl:gap-4 xl:pt-2.5 xl:[&>button]:min-h-0">
                <button
                    type="button"
                    onClick={handleLike}
                    className={`inline-flex items-center gap-1.5 text-[11px] font-semibold transition-colors ${
                        post.is_liked
                            ? 'text-[#ff8a00]'
                            : 'text-[#9aa7b5] hover:text-[#ff8a00]'
                    }`}
                >
                    <Heart
                        className={`size-3.5 ${post.is_liked ? 'fill-current' : ''}`}
                    />
                    <span>{post.likes_count}</span> Like
                </button>

                <button
                    type="button"
                    onClick={() => setCommentsOpen((v) => !v)}
                    className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#9aa7b5] transition-colors hover:text-[#ff8a00]"
                >
                    <MessageSquare className="size-3.5" />
                    <span>{post.comments_count}</span> Komentar
                </button>

                <div className="hidden flex-1 xl:block" />

                <button
                    type="button"
                    onClick={handleSave}
                    className={`inline-flex items-center gap-1 text-[11px] font-semibold transition-colors ${
                        post.is_saved
                            ? 'text-[#ff8a00]'
                            : 'text-[#9aa7b5] hover:text-[#ff8a00]'
                    }`}
                >
                    <Bookmark
                        className={`size-3.5 ${post.is_saved ? 'fill-current' : ''}`}
                    />
                    {post.is_saved ? 'Disimpan' : 'Simpan'}
                </button>

                <button
                    type="button"
                    onClick={handleShare}
                    className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#9aa7b5] transition-colors hover:text-[#ff8a00]"
                >
                    <Share2 className="size-3.5" />
                    Bagikan
                </button>
            </div>

            {commentsOpen && (
                <div className="mt-3 space-y-2.5 border-t border-[#26313d] pt-3">
                    {post.comments.length > 0 && (
                        <div className="space-y-2">
                            {post.comments.map((comment) => (
                                <div
                                    key={comment.id}
                                    className="flex items-start justify-between gap-2 rounded-lg bg-[#0d131b] px-3 py-2 text-xs"
                                >
                                    <div className="min-w-0">
                                        <div className="flex items-center gap-1.5">
                                            <Link
                                                href={`/community/members/${comment.author.id}`}
                                                className="font-bold text-[#f2f5f8] hover:text-[#ff8a00]"
                                            >
                                                {comment.author.name}
                                            </Link>
                                            {comment.author
                                                .is_verified_member && (
                                                <span className="text-[10px] font-bold text-[#ff8a00]">
                                                    ✓
                                                </span>
                                            )}
                                            <span className="text-[10px] text-[#7f8d9c]">
                                                · {comment.created_at_human}
                                            </span>
                                        </div>
                                        <p className="mt-0.5 text-[11px] text-[#c1cbd5]">
                                            {comment.body}
                                        </p>
                                    </div>
                                    {comment.can_delete && (
                                        <button
                                            type="button"
                                            onClick={() =>
                                                router.delete(
                                                    `/community/comments/${comment.id}`,
                                                    {
                                                        preserveScroll: true,
                                                    },
                                                )
                                            }
                                            className="shrink-0 text-[10px] text-[#8e9baa] hover:text-red-400"
                                        >
                                            Hapus
                                        </button>
                                    )}
                                </div>
                            ))}
                        </div>
                    )}

                    <form onSubmit={handleCommentSubmit} className="flex gap-2">
                        <input
                            type="text"
                            value={commentForm.data.body}
                            onChange={(e) =>
                                commentForm.setData('body', e.target.value)
                            }
                            placeholder={
                                auth.user
                                    ? 'Tulis komentar...'
                                    : 'Masuk untuk menulis komentar...'
                            }
                            className="flex-1 rounded-lg border border-[#293541] bg-[#0d131b] px-3 py-2 text-xs text-white placeholder-[#7f8d9c] outline-none focus:border-[#ff8a00]"
                            required
                        />
                        <button
                            type="submit"
                            disabled={commentForm.processing}
                            className="rounded-lg bg-[#ff8a00] px-3.5 py-2 text-[11px] font-extrabold text-[#161b20] hover:bg-[#ff9a16] disabled:opacity-60"
                        >
                            Kirim
                        </button>
                    </form>
                </div>
            )}
        </article>
    );
}
