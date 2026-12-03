import { Head, Link, router, usePage } from '@inertiajs/react';
import { Edit, Plus, Trash2 } from 'lucide-react';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import AppLayout from '@/layouts/app-layout';
import type { BreadcrumbItem, PaginatedResponse } from '@/types';

interface AdminEventRow {
    id: number;
    title: string;
    slug: string;
    event_type: string;
    location_or_link: string | null;
    starts_at_formatted: string;
    is_published: boolean;
    attendees_count: number;
}

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Admin Dashboard', href: '/admin' },
    { title: 'Community Events', href: '/admin/community/events' },
];

export default function AdminCommunityEventsIndex({ events }: { events: PaginatedResponse<AdminEventRow> }) {
    const { flash } = usePage<{ flash: { success?: string } }>().props;

    const handleDelete = (slug: string) => {
        if (window.confirm('Hapus agenda ini?')) {
            router.delete(`/admin/community/events/${slug}`);
        }
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Manage Community Events" />
            <div className="flex h-full flex-1 flex-col gap-6 p-4 md:p-6">
                {flash.success && (
                    <Alert>
                        <AlertDescription>{flash.success}</AlertDescription>
                    </Alert>
                )}

                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <h1 className="text-2xl font-bold tracking-tight">Community Events</h1>
                        <p className="text-sm text-muted-foreground">Kelola agenda &amp; webinar Grapadi Circle.</p>
                    </div>
                    <Link href="/admin/community/events/create">
                        <Button className="bg-amber-600 text-white hover:bg-amber-700">
                            <Plus className="mr-2 h-4 w-4" />
                            New Event
                        </Button>
                    </Link>
                </div>

                <Card>
                    <CardHeader>
                        <CardTitle>All Events ({events.total})</CardTitle>
                    </CardHeader>
                    <CardContent className="p-0">
                        <div className="overflow-x-auto">
                            <table className="w-full min-w-[640px] text-sm">
                                <thead className="bg-muted/50 [&_tr]:border-b">
                                    <tr className="border-b">
                                        <th className="h-12 px-4 text-left font-medium text-muted-foreground">Title</th>
                                        <th className="h-12 px-4 text-left font-medium text-muted-foreground">Type</th>
                                        <th className="h-12 px-4 text-left font-medium text-muted-foreground">Schedule</th>
                                        <th className="h-12 px-4 text-left font-medium text-muted-foreground">RSVP</th>
                                        <th className="h-12 px-4 text-left font-medium text-muted-foreground">Status</th>
                                        <th className="h-12 px-4 text-right font-medium text-muted-foreground">Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="[&_tr:last-child]:border-0">
                                    {events.data.map((event) => (
                                        <tr key={event.id} className="border-b hover:bg-muted/50">
                                            <td className="p-4 font-medium">{event.title}</td>
                                            <td className="p-4">{event.event_type}</td>
                                            <td className="p-4 text-muted-foreground">{event.starts_at_formatted}</td>
                                            <td className="p-4 text-muted-foreground">{event.attendees_count}</td>
                                            <td className="p-4">
                                                <Badge variant={event.is_published ? 'default' : 'secondary'}>
                                                    {event.is_published ? 'Published' : 'Draft'}
                                                </Badge>
                                            </td>
                                            <td className="p-4 text-right">
                                                <div className="flex justify-end gap-2">
                                                    <Link href={`/admin/community/events/${event.slug}/edit`}>
                                                        <Button variant="ghost" size="icon" className="h-8 w-8">
                                                            <Edit className="h-4 w-4" />
                                                        </Button>
                                                    </Link>
                                                    <Button
                                                        variant="ghost"
                                                        size="icon"
                                                        className="h-8 w-8 text-destructive"
                                                        onClick={() => handleDelete(event.slug)}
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
