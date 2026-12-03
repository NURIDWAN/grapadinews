import { Head, router, usePage } from '@inertiajs/react';
import { Eye, EyeOff, Pin, Search, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import AppLayout from '@/layouts/app-layout';
import type { BreadcrumbItem, PaginatedResponse } from '@/types';
import type { CommunityPostItem } from '@/types/community';

interface AdminCommunityPostsProps {
    posts: PaginatedResponse<CommunityPostItem>;
    filters: {
        search: string;
    };
}

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Admin Dashboard', href: '/admin' },
    { title: 'Community Posts', href: '/admin/community/posts' },
];

export default function AdminCommunityPostsIndex({ posts, filters }: AdminCommunityPostsProps) {
    const { flash } = usePage<{ flash: { success?: string } }>().props;
    const [search, setSearch] = useState(filters.search);

    const handleSearch = (e: React.FormEvent) => {
        e.preventDefault();
        router.get(
            '/admin/community/posts',
            { search: search.trim() || undefined },
            { preserveState: true },
        );
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Moderate Community Posts" />
            <div className="flex h-full flex-1 flex-col gap-6 p-4 md:p-6">
                {flash.success && (
                    <Alert>
                        <AlertDescription>{flash.success}</AlertDescription>
                    </Alert>
                )}

                <div>
                    <h1 className="text-2xl font-bold tracking-tight">Community Posts Moderation</h1>
                    <p className="text-sm text-muted-foreground">Pin, sembunyikan, atau hapus postingan komunitas.</p>
                </div>

                <form onSubmit={handleSearch} className="flex max-w-md items-center gap-2">
                    <div className="relative flex-1">
                        <Search className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                        <Input
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder="Cari konten atau nama member..."
                            className="pl-9"
                        />
                    </div>
                    <Button type="submit" variant="outline">
                        Search
                    </Button>
                </form>

                <Card>
                    <CardHeader>
                        <CardTitle>All Community Posts ({posts.total})</CardTitle>
                    </CardHeader>
                    <CardContent className="p-0">
                        <div className="overflow-x-auto">
                            <table className="w-full min-w-[680px] text-sm">
                                <thead className="bg-muted/50 [&_tr]:border-b">
                                    <tr className="border-b">
                                        <th className="h-12 px-4 text-left font-medium text-muted-foreground">Author</th>
                                        <th className="h-12 px-4 text-left font-medium text-muted-foreground">Content</th>
                                        <th className="h-12 px-4 text-left font-medium text-muted-foreground">Type</th>
                                        <th className="h-12 px-4 text-left font-medium text-muted-foreground">Status</th>
                                        <th className="h-12 px-4 text-right font-medium text-muted-foreground">Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="[&_tr:last-child]:border-0">
                                    {posts.data.map((post) => (
                                        <tr key={post.id} className="border-b hover:bg-muted/50">
                                            <td className="p-4">
                                                <div className="font-medium">{post.author.name}</div>
                                                <div className="text-xs text-muted-foreground">{post.created_at_human}</div>
                                            </td>
                                            <td className="max-w-md p-4">
                                                {post.title && <div className="font-semibold">{post.title}</div>}
                                                <div className="line-clamp-2 text-xs text-muted-foreground">{post.body}</div>
                                            </td>
                                            <td className="p-4">
                                                <Badge variant="outline">{post.type_label}</Badge>
                                            </td>
                                            <td className="p-4">
                                                <div className="flex flex-wrap gap-1">
                                                    {post.is_pinned && <Badge>Pinned</Badge>}
                                                    {post.is_hidden ? (
                                                        <Badge variant="destructive">Hidden</Badge>
                                                    ) : (
                                                        <Badge variant="secondary">Visible</Badge>
                                                    )}
                                                </div>
                                            </td>
                                            <td className="p-4 text-right">
                                                <div className="flex justify-end gap-1">
                                                    <Button
                                                        variant="ghost"
                                                        size="icon"
                                                        className="h-8 w-8"
                                                        title="Toggle Pin"
                                                        onClick={() =>
                                                            router.patch(`/admin/community/posts/${post.id}/pin`, {}, { preserveScroll: true })
                                                        }
                                                    >
                                                        <Pin className={`h-4 w-4 ${post.is_pinned ? 'text-amber-500' : ''}`} />
                                                    </Button>
                                                    <Button
                                                        variant="ghost"
                                                        size="icon"
                                                        className="h-8 w-8"
                                                        title={post.is_hidden ? 'Show Post' : 'Hide Post'}
                                                        onClick={() =>
                                                            router.patch(`/admin/community/posts/${post.id}/hide`, {}, { preserveScroll: true })
                                                        }
                                                    >
                                                        {post.is_hidden ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}
                                                    </Button>
                                                    <Button
                                                        variant="ghost"
                                                        size="icon"
                                                        className="h-8 w-8 text-destructive"
                                                        title="Delete Post"
                                                        onClick={() => {
                                                            if (window.confirm('Hapus postingan ini?')) {
                                                                router.delete(`/admin/community/posts/${post.id}`, { preserveScroll: true });
                                                            }
                                                        }}
                                                    >
                                                        <Trash2 className="h-4 w-4" />
                                                    </Button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </CardContent>
                </Card>
            </div>
        </AppLayout>
    );
}
