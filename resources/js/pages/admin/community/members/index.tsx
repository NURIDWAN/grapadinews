import { Head, Link, router, usePage } from '@inertiajs/react';
import { CheckCircle2, Search } from 'lucide-react';
import { useState } from 'react';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import AppLayout from '@/layouts/app-layout';
import type { BreadcrumbItem, PaginatedResponse } from '@/types';
import type { CommunityMember } from '@/types/community';

interface AdminCommunityMembersProps {
    members: PaginatedResponse<CommunityMember>;
    filters: {
        search: string;
        tier: string;
    };
    tiers: { value: string; label: string }[];
}

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Admin Dashboard', href: '/admin' },
    { title: 'Community Members', href: '/admin/community/members' },
];

export default function AdminCommunityMembers({ members, filters, tiers }: AdminCommunityMembersProps) {
    const { flash } = usePage<{ flash: { success?: string; error?: string } }>().props;
    const [search, setSearch] = useState(filters.search);

    const applyFilters = (patch: Record<string, string | undefined>) => {
        router.get(
            '/admin/community/members',
            { ...filters, ...patch, page: undefined },
            { preserveState: true, preserveScroll: true },
        );
    };

    const handleSearch = (e: React.FormEvent) => {
        e.preventDefault();
        applyFilters({ search: search.trim() || undefined });
    };

    const updateMembership = (member: CommunityMember, tier: string, isVerified: boolean) => {
        router.patch(
            `/admin/community/members/${member.id}`,
            {
                membership_tier: tier,
                is_verified_member: isVerified,
                job_title: member.job_title,
                company: member.company,
                city: member.city,
            },
            { preserveScroll: true },
        );
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Community Members & KTA" />
            <div className="flex h-full flex-1 flex-col gap-6 p-4 md:p-6">
                {flash.success && (
                    <Alert>
                        <AlertDescription>{flash.success}</AlertDescription>
                    </Alert>
                )}

                <div>
                    <h1 className="text-2xl font-bold tracking-tight">Community Members &amp; KTA</h1>
                    <p className="text-sm text-muted-foreground">
                        Kelola tier membership (Free / Pro / Founding) dan status verifikasi member Grapadi Circle.
                    </p>
                </div>

                <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                    <form onSubmit={handleSearch} className="flex flex-1 items-center gap-2">
                        <div className="relative flex-1">
                            <Search className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                            <Input
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                placeholder="Cari nama, email, perusahaan, atau nomor KTA..."
                                className="pl-9"
                            />
                        </div>
                        <Button type="submit" variant="outline">
                            Search
                        </Button>
                    </form>

                    <Select
                        value={filters.tier || 'all'}
                        onValueChange={(value) => applyFilters({ tier: value === 'all' ? undefined : value })}
                    >
                        <SelectTrigger className="w-[180px]">
                            <SelectValue placeholder="Semua Tier" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="all">Semua Tier</SelectItem>
                            {tiers.map((tier) => (
                                <SelectItem key={tier.value} value={tier.value}>
                                    {tier.label}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                </div>

                <Card>
                    <CardHeader>
                        <CardTitle>Total Members ({members.total})</CardTitle>
                    </CardHeader>
                    <CardContent className="p-0">
                        <div className="overflow-x-auto">
                            <table className="w-full min-w-[720px] text-sm">
                                <thead className="bg-muted/50 [&_tr]:border-b">
                                    <tr className="border-b">
                                        <th className="h-12 px-4 text-left font-medium text-muted-foreground">Member</th>
                                        <th className="h-12 px-4 text-left font-medium text-muted-foreground">Nomor KTA</th>
                                        <th className="h-12 px-4 text-left font-medium text-muted-foreground">Tier</th>
                                        <th className="h-12 px-4 text-left font-medium text-muted-foreground">Verified</th>
                                        <th className="h-12 px-4 text-right font-medium text-muted-foreground">Aksi</th>
                                    </tr>
                                </thead>
                                <tbody className="[&_tr:last-child]:border-0">
                                    {members.data.map((member) => (
                                        <tr key={member.id} className="border-b transition-colors hover:bg-muted/50">
                                            <td className="p-4">
                                                <div className="font-medium">{member.name}</div>
                                                <div className="text-xs text-muted-foreground">
                                                    {member.headline} {member.email ? `· ${member.email}` : ''}
                                                </div>
                                            </td>
                                            <td className="p-4 font-mono text-xs">{member.member_number || '—'}</td>
                                            <td className="p-4">
                                                <Select
                                                    value={member.membership_tier}
                                                    onValueChange={(value) =>
                                                        updateMembership(member, value, member.is_verified_member)
                                                    }
                                                >
                                                    <SelectTrigger className="h-8 w-[160px] text-xs">
                                                        <SelectValue />
                                                    </SelectTrigger>
                                                    <SelectContent>
                                                        {tiers.map((tier) => (
                                                            <SelectItem key={tier.value} value={tier.value}>
                                                                {tier.label}
                                                            </SelectItem>
                                                        ))}
                                                    </SelectContent>
                                                </Select>
                                            </td>
                                            <td className="p-4">
                                                <Button
                                                    type="button"
                                                    size="sm"
                                                    variant={member.is_verified_member ? 'default' : 'outline'}
                                                    className={
                                                        member.is_verified_member
                                                            ? 'bg-emerald-600 text-white hover:bg-emerald-700'
                                                            : ''
                                                    }
                                                    onClick={() =>
                                                        updateMembership(
                                                            member,
                                                            member.membership_tier,
                                                            !member.is_verified_member,
                                                        )
                                                    }
                                                >
                                                    <CheckCircle2 className="mr-1.5 h-3.5 w-3.5" />
                                                    {member.is_verified_member ? 'Verified' : 'Unverified'}
                                                </Button>
                                            </td>
                                            <td className="p-4 text-right">
                                                {member.member_number && (
                                                    <Link href={`/kta/verify/${member.member_number}`}>
                                                        <Badge variant="outline">Cek KTA</Badge>
                                                    </Link>
                                                )}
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
