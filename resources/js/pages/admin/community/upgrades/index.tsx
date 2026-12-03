import { Head, Link, router, usePage } from '@inertiajs/react';
import { CheckCircle2, ExternalLink, XCircle } from 'lucide-react';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import AppLayout from '@/layouts/app-layout';
import type { BreadcrumbItem, PaginatedResponse } from '@/types';

interface AdminUpgradeRow {
    id: number;
    duration_months: number;
    amount: number;
    status: 'pending' | 'approved' | 'rejected';
    notes: string | null;
    admin_note: string | null;
    payment_proof_url: string | null;
    created_at_formatted: string;
    reviewed_at_formatted: string | null;
    reviewer_name: string | null;
    user: {
        id: number;
        name: string;
        email: string;
        member_number: string | null;
        membership_tier: string;
    };
}

interface AdminMembershipUpgradesProps {
    upgrades: PaginatedResponse<AdminUpgradeRow>;
    filters: {
        status: string;
    };
}

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Admin Dashboard', href: '/admin' },
    { title: 'Upgrade Membership', href: '/admin/community/upgrades' },
];

const formatRupiah = (value: number) =>
    new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(value);

export default function AdminMembershipUpgrades({ upgrades, filters }: AdminMembershipUpgradesProps) {
    const { flash } = usePage<{ flash: { success?: string; error?: string } }>().props;

    const applyFilter = (status: string) => {
        router.get(
            '/admin/community/upgrades',
            { status: status === 'all' ? undefined : status },
            { preserveState: true, preserveScroll: true },
        );
    };

    const handleApprove = (id: number) => {
        router.patch(`/admin/community/upgrades/${id}/approve`, {}, { preserveScroll: true });
    };

    const handleReject = (id: number) => {
        const reason = window.prompt('Alasan penolakan (opsional):', 'Bukti pembayaran tidak valid.');
        if (reason === null) {
            return;
        }
        router.patch(`/admin/community/upgrades/${id}/reject`, { admin_note: reason }, { preserveScroll: true });
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Upgrade Membership — Admin" />

            <div className="space-y-4 p-4">
                {flash?.success && (
                    <Alert>
                        <AlertDescription>{flash.success}</AlertDescription>
                    </Alert>
                )}
                {flash?.error && (
                    <Alert variant="destructive">
                        <AlertDescription>{flash.error}</AlertDescription>
                    </Alert>
                )}

                <Card>
                    <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-2">
                        <CardTitle>Pengajuan Upgrade Premium Member</CardTitle>
                        <div className="flex items-center gap-2">
                            <Select value={filters.status || 'all'} onValueChange={applyFilter}>
                                <SelectTrigger className="w-44">
                                    <SelectValue placeholder="Filter status" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">Semua Status</SelectItem>
                                    <SelectItem value="pending">Pending</SelectItem>
                                    <SelectItem value="approved">Approved</SelectItem>
                                    <SelectItem value="rejected">Rejected</SelectItem>
                                </SelectContent>
                            </Select>
                            <Link href="/admin/community/members">
                                <Button variant="outline" size="sm">
                                    Daftar Member
                                </Button>
                            </Link>
                        </div>
                    </CardHeader>
                    <CardContent>
                        <div className="space-y-3">
                            {upgrades.data.length === 0 ? (
                                <p className="py-8 text-center text-sm text-muted-foreground">
                                    Belum ada pengajuan upgrade membership.
                                </p>
                            ) : (
                                upgrades.data.map((item) => (
                                    <div
                                        key={item.id}
                                        className="flex flex-col justify-between gap-3 rounded-lg border p-4 sm:flex-row sm:items-center"
                                    >
                                        <div className="space-y-1">
                                            <div className="flex flex-wrap items-center gap-2">
                                                <span className="font-semibold">{item.user.name}</span>
                                                <span className="text-xs text-muted-foreground">
                                                    ({item.user.email})
                                                </span>
                                                <Badge
                                                    variant={
                                                        item.status === 'approved'
                                                            ? 'default'
                                                            : item.status === 'rejected'
                                                              ? 'destructive'
                                                              : 'secondary'
                                                    }
                                                >
                                                    {item.status}
                                                </Badge>
                                            </div>
                                            <div className="text-xs text-muted-foreground">
                                                Paket: <strong>{item.duration_months} Bulan</strong> ·{' '}
                                                <strong>{formatRupiah(item.amount)}</strong> · Diajukan{' '}
                                                {item.created_at_formatted}
                                            </div>
                                            {item.notes && (
                                                <div className="text-xs text-muted-foreground">
                                                    Catatan member: {item.notes}
                                                </div>
                                            )}
                                            {item.payment_proof_url && (
                                                <a
                                                    href={item.payment_proof_url}
                                                    target="_blank"
                                                    rel="noreferrer"
                                                    className="inline-flex items-center gap-1 text-xs font-medium text-amber-500 hover:underline"
                                                >
                                                    Lihat Bukti Pembayaran
                                                    <ExternalLink className="size-3" />
                                                </a>
                                            )}
                                        </div>

                                        {item.status === 'pending' ? (
                                            <div className="flex shrink-0 items-center gap-2">
                                                <Button
                                                    size="sm"
                                                    onClick={() => handleApprove(item.id)}
                                                    className="bg-emerald-600 text-white hover:bg-emerald-700"
                                                >
                                                    <CheckCircle2 className="mr-1.5 size-4" />
                                                    Approve
                                                </Button>
                                                <Button
                                                    size="sm"
                                                    variant="destructive"
                                                    onClick={() => handleReject(item.id)}
                                                >
                                                    <XCircle className="mr-1.5 size-4" />
                                                    Reject
                                                </Button>
                                            </div>
                                        ) : (
                                            <div className="text-right text-xs text-muted-foreground">
                                                {item.reviewed_at_formatted && (
                                                    <div>Diproses: {item.reviewed_at_formatted}</div>
                                                )}
                                                {item.reviewer_name && <div>Oleh: {item.reviewer_name}</div>}
                                            </div>
                                        )}
                                    </div>
                                ))
                            )}
                        </div>
                    </CardContent>
                </Card>
            </div>
        </AppLayout>
    );
}
