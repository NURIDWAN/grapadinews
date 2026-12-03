import { Head, Link, router, usePage } from '@inertiajs/react';
import { Edit, Plus, Trash2 } from 'lucide-react';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import AppLayout from '@/layouts/app-layout';
import type { BreadcrumbItem, PaginatedResponse } from '@/types';
import type { CommunityGroupSummary } from '@/types/community';

interface AdminGroupsIndexProps {
    groups: PaginatedResponse<CommunityGroupSummary>;
}

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Admin Dashboard', href: '/admin' },
    { title: 'Community Groups', href: '/admin/community/groups' },
];

export default function AdminCommunityGroupsIndex({ groups }: AdminGroupsIndexProps) {
    const { flash } = usePage<{ flash: { success?: string } }>().props;

    const handleDelete = (slug: string) => {
        if (window.confirm('Hapus grup komunitas ini?')) {
            router.delete(`/admin/community/groups/${slug}`);
        }
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Manage Community Groups" />
            <div className="flex h-full flex-1 flex-col gap-6 p-4 md:p-6">
                {flash.success && (
                    <Alert>
                        <AlertDescription>{flash.success}</AlertDescription>
                    </Alert>
                )}

                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <h1 className="text-2xl font-bold tracking-tight">Community Groups</h1>
                        <p className="text-sm text-muted-foreground">Kelola grup diskusi di Grapadi Circle.</p>
                    </div>
                    <Link href="/admin/community/groups/create">
                        <Button className="bg-amber-600 text-white hover:bg-amber-700">
                            <Plus className="mr-2 h-4 w-4" />
                            New Group
                        </Button>
                    </Link>
                </div>

                <Card>
                    <CardHeader>
                        <CardTitle>All Groups ({groups.total})</CardTitle>
                    </CardHeader>
                    <CardContent className="p-0">
                        <div className="overflow-x-auto">
                            <table className="w-full min-w-[560px] text-sm">
                                <thead className="bg-muted/50 [&_tr]:border-b">
                                    <tr className="border-b">
                                        <th className="h-12 px-4 text-left font-medium text-muted-foreground">Name</th>
                                        <th className="h-12 px-4 text-left font-medium text-muted-foreground">Members</th>
                                        <th className="h-12 px-4 text-left font-medium text-muted-foreground">Posts</th>
                                        <th className="h-12 px-4 text-left font-medium text-muted-foreground">Status</th>
                                        <th className="h-12 px-4 text-right font-medium text-muted-foreground">Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="[&_tr:last-child]:border-0">
                                    {groups.data.map((group) => (
                                        <tr key={group.id} className="border-b hover:bg-muted/50">
                                            <td className="p-4 font-medium">{group.name}</td>
                                            <td className="p-4 text-muted-foreground">{group.members_count}</td>
                                            <td className="p-4 text-muted-foreground">{group.posts_count ?? 0}</td>
                                            <td className="p-4">
                                                <Badge variant={group.is_active ? 'default' : 'secondary'}>
                                                    {group.is_active ? 'Active' : 'Inactive'}
                                                </Badge>
                                            </td>
                                            <td className="p-4 text-right">
                                                <div className="flex justify-end gap-2">
                                                    <Link href={`/admin/community/groups/${group.slug}/edit`}>
                                                        <Button variant="ghost" size="icon" className="h-8 w-8">
                                                            <Edit className="h-4 w-4" />
                                                        </Button>
                                                    </Link>
                                                    <Button
                                                        variant="ghost"
                                                        size="icon"
                                                        className="h-8 w-8 text-destructive"
                                                        onClick={() => handleDelete(group.slug)}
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
