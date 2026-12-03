import { Head, Link, useForm } from '@inertiajs/react';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Textarea } from '@/components/ui/textarea';
import AppLayout from '@/layouts/app-layout';
import type { BreadcrumbItem } from '@/types';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Admin Dashboard', href: '/admin' },
    { title: 'Community Events', href: '/admin/community/events' },
    { title: 'Create Event', href: '/admin/community/events/create' },
];

export default function AdminCommunityEventCreate() {
    const form = useForm({
        title: '',
        description: '',
        event_type: 'Online',
        location_or_link: '',
        starts_at: '',
        ends_at: '',
        is_published: true,
    });

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        form.post('/admin/community/events');
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Create Community Event" />
            <div className="flex h-full flex-1 flex-col gap-6 p-4 md:p-6">
                <Card className="max-w-2xl">
                    <CardHeader>
                        <CardTitle>Create Community Event</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div className="grid gap-2">
                                <Label htmlFor="title">Title</Label>
                                <Input
                                    id="title"
                                    value={form.data.title}
                                    onChange={(e) => form.setData('title', e.target.value)}
                                    required
                                />
                                <InputError message={form.errors.title} />
                            </div>

                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                <div className="grid gap-2">
                                    <Label>Event Type</Label>
                                    <Select
                                        value={form.data.event_type}
                                        onValueChange={(value) => form.setData('event_type', value)}
                                    >
                                        <SelectTrigger>
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="Online">Online</SelectItem>
                                            <SelectItem value="Webinar">Webinar</SelectItem>
                                            <SelectItem value="Offline">Offline</SelectItem>
                                            <SelectItem value="Hybrid">Hybrid</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>

                                <div className="grid gap-2">
                                    <Label htmlFor="location_or_link">Location / Link Label</Label>
                                    <Input
                                        id="location_or_link"
                                        value={form.data.location_or_link}
                                        onChange={(e) => form.setData('location_or_link', e.target.value)}
                                        placeholder="Online · 19.30 WIB"
                                    />
                                </div>
                            </div>

                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                <div className="grid gap-2">
                                    <Label htmlFor="starts_at">Starts At</Label>
                                    <Input
                                        id="starts_at"
                                        type="datetime-local"
                                        value={form.data.starts_at}
                                        onChange={(e) => form.setData('starts_at', e.target.value)}
                                        required
                                    />
                                    <InputError message={form.errors.starts_at} />
                                </div>

                                <div className="grid gap-2">
                                    <Label htmlFor="ends_at">Ends At (Optional)</Label>
                                    <Input
                                        id="ends_at"
                                        type="datetime-local"
                                        value={form.data.ends_at}
                                        onChange={(e) => form.setData('ends_at', e.target.value)}
                                    />
                                </div>
                            </div>

                            <div className="grid gap-2">
                                <Label htmlFor="description">Description</Label>
                                <Textarea
                                    id="description"
                                    value={form.data.description}
                                    onChange={(e) => form.setData('description', e.target.value)}
                                    rows={3}
                                />
                            </div>

                            <div className="flex items-center gap-3">
                                <Switch
                                    id="is_published"
                                    checked={form.data.is_published}
                                    onCheckedChange={(checked) => form.setData('is_published', checked)}
                                />
                                <Label htmlFor="is_published">Published</Label>
                            </div>

                            <div className="flex gap-2">
                                <Button type="submit" disabled={form.processing} className="bg-amber-600 hover:bg-amber-700">
                                    Save Event
                                </Button>
                                <Link href="/admin/community/events">
                                    <Button type="button" variant="outline">
                                        Cancel
                                    </Button>
                                </Link>
                            </div>
                        </form>
                    </CardContent>
                </Card>
            </div>
        </AppLayout>
    );
}
