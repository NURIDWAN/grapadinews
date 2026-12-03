import { Head, Link, useForm, usePage } from '@inertiajs/react';
import { CheckCircle2, Clock, Crown, Upload, Users } from 'lucide-react';
import InputError from '@/components/input-error';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import AppLayout from '@/layouts/app-layout';
import type { BreadcrumbItem } from '@/types';
import type { CommunityMember } from '@/types/community';

interface MembershipUpgradeItem {
    id: number;
    duration_months: number;
    amount: number;
    status: 'pending' | 'approved' | 'rejected';
    notes: string | null;
    admin_note: string | null;
    payment_proof_url: string | null;
    created_at_formatted: string;
}

interface MemberMembershipPageProps {
    member: CommunityMember;
    monthlyPrice: number;
    freePostQuota: number;
    hasPendingUpgrade: boolean;
    upgrades: MembershipUpgradeItem[];
}

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Dashboard', href: '/dashboard' },
    { title: 'Member & Upgrade', href: '/dashboard/membership' },
];

const formatRupiah = (value: number): string =>
    new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        minimumFractionDigits: 0,
    }).format(value);

export default function MemberMembershipPage({
    member,
    monthlyPrice,
    freePostQuota,
    hasPendingUpgrade,
    upgrades,
}: MemberMembershipPageProps) {
    const { flash } = usePage<{ flash: { success?: string; error?: string } }>().props;

    const upgradeForm = useForm<{
        duration_months: number;
        payment_proof: File | null;
        notes: string;
        from_dashboard: boolean;
    }>({
        duration_months: 1,
        payment_proof: null,
        notes: '',
        from_dashboard: true,
    });

    const handleUpgradeSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        upgradeForm.post('/community/membership/upgrade', {
            forceFormData: true,
            preserveScroll: true,
            onSuccess: () => {
                upgradeForm.reset('payment_proof', 'notes');
            },
        });
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Member & Upgrade — Grapadi Circle" />

            <div className="flex flex-col gap-6 p-4 md:p-6">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <div className="flex flex-wrap items-center gap-2">
                            <h1 className="text-2xl font-bold tracking-tight">Member &amp; Upgrade</h1>
                            <Badge variant={member.is_premium ? 'default' : 'secondary'}>
                                {member.membership_tier_label}
                            </Badge>
                            {member.member_number && (
                                <span className="font-mono text-xs text-muted-foreground">
                                    {member.member_number}
                                </span>
                            )}
                        </div>
                        <p className="mt-1 text-sm text-muted-foreground">
                            {member.is_premium
                                ? `Membership Premium aktif${member.membership_expires_at_formatted ? ` s/d ${member.membership_expires_at_formatted}` : ''} · Posting tanpa batas yang wajar.`
                                : `Kuota posting gratis tersisa: ${member.remaining_free_posts ?? 0}/${member.free_posts_limit ?? freePostQuota} posting.`}
                        </p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                        <Link href="/kta">
                            <Button variant="outline" size="sm">
                                Kelola KTA Digital
                            </Button>
                        </Link>
                        <Link href="/community">
                            <Button variant="outline" size="sm">
                                <Users className="mr-1.5 h-4 w-4" />
                                Buka Grapadi Circle
                            </Button>
                        </Link>
                    </div>
                </div>

                {flash?.success && (
                    <div className="rounded-lg border border-emerald-500/40 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-600 dark:text-emerald-300">
                        {flash.success}
                    </div>
                )}
                {flash?.error && (
                    <div className="rounded-lg border border-red-500/40 bg-red-500/10 px-4 py-3 text-sm text-red-600 dark:text-red-300">
                        {flash.error}
                    </div>
                )}

                <div className="grid gap-4 md:grid-cols-2">
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
                            <CardTitle className="text-base">Free Member</CardTitle>
                            <Badge variant="secondary">Rp0 (Gratis)</Badge>
                        </CardHeader>
                        <CardContent>
                            <ul className="space-y-2.5 text-sm text-muted-foreground">
                                {[
                                    'Daftar & gabung komunitas',
                                    'Buat profil anggota & KTA Digital',
                                    `${freePostQuota} posting gratis (total kuota awal)`,
                                    'Lihat posting & jaringan anggota',
                                ].map((item) => (
                                    <li key={item} className="flex items-center gap-2">
                                        <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-500" />
                                        <span>{item}</span>
                                    </li>
                                ))}
                            </ul>
                        </CardContent>
                    </Card>

                    <Card className="border-amber-500/50 bg-amber-500/5">
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
                            <CardTitle className="inline-flex items-center gap-1.5 text-base text-amber-600 dark:text-amber-400">
                                <Crown className="h-4 w-4" />
                                Premium Member
                            </CardTitle>
                            <Badge className="bg-amber-600 text-white">{formatRupiah(monthlyPrice)} / bulan</Badge>
                        </CardHeader>
                        <CardContent>
                            <ul className="space-y-2.5 text-sm text-muted-foreground">
                                {[
                                    'Posting tanpa batas yang wajar',
                                    'Profil bisnis lebih lengkap (kategori, website, WhatsApp)',
                                    'Promosi usaha, produk, jasa, dan properti',
                                    'Networking & kolaborasi bisnis',
                                    'Akses insight bisnis, investasi, dan properti',
                                    'Ikut program & kegiatan komunitas',
                                ].map((item) => (
                                    <li key={item} className="flex items-center gap-2">
                                        <CheckCircle2 className="h-4 w-4 shrink-0 text-amber-500" />
                                        <span>{item}</span>
                                    </li>
                                ))}
                            </ul>
                        </CardContent>
                    </Card>
                </div>

                <Card>
                    <CardHeader>
                        <CardTitle>
                            {member.is_premium ? 'Perpanjang Premium Member' : 'Aktivasi Premium Member'}
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-5">
                        {hasPendingUpgrade ? (
                            <div className="flex items-center gap-3 rounded-lg border border-amber-500/40 bg-amber-500/10 p-4 text-sm text-amber-700 dark:text-amber-200">
                                <Clock className="h-5 w-5 shrink-0 text-amber-500" />
                                <div>
                                    <strong>Pengajuan upgrade Anda sedang diverifikasi Admin.</strong> Status Premium
                                    Member akan aktif setelah pembayaran dikonfirmasi.
                                </div>
                            </div>
                        ) : (
                            <form onSubmit={handleUpgradeSubmit} className="space-y-4">
                                <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                                    {[1, 3, 6, 12].map((months) => {
                                        const selected = upgradeForm.data.duration_months === months;
                                        return (
                                            <button
                                                key={months}
                                                type="button"
                                                onClick={() => upgradeForm.setData('duration_months', months)}
                                                className={`rounded-lg border p-3.5 text-left transition-colors ${
                                                    selected
                                                        ? 'border-amber-600 bg-amber-600/10'
                                                        : 'hover:border-muted-foreground/40'
                                                }`}
                                            >
                                                <div className="text-sm font-bold">{months} Bulan</div>
                                                <div className="mt-0.5 text-xs font-extrabold text-amber-600">
                                                    {formatRupiah(months * monthlyPrice)}
                                                </div>
                                            </button>
                                        );
                                    })}
                                </div>

                                <div className="grid gap-4 sm:grid-cols-2">
                                    <div className="grid gap-1.5">
                                        <Label htmlFor="upgrade_proof">Bukti Pembayaran (JPG/PNG/WEBP, maks. 4MB)</Label>
                                        <label className="flex cursor-pointer items-center gap-2 rounded-md border border-dashed px-3 py-2.5 text-xs text-muted-foreground hover:border-amber-600">
                                            <Upload className="h-4 w-4 text-amber-600" />
                                            <span className="truncate">
                                                {upgradeForm.data.payment_proof
                                                    ? upgradeForm.data.payment_proof.name
                                                    : 'Pilih file bukti transfer...'}
                                            </span>
                                            <input
                                                id="upgrade_proof"
                                                type="file"
                                                accept="image/jpeg,image/png,image/webp"
                                                className="hidden"
                                                onChange={(e) =>
                                                    upgradeForm.setData('payment_proof', e.target.files?.[0] ?? null)
                                                }
                                            />
                                        </label>
                                        <InputError message={upgradeForm.errors.payment_proof} />
                                    </div>

                                    <div className="grid gap-1.5">
                                        <Label htmlFor="upgrade_notes">Catatan (Opsional)</Label>
                                        <Input
                                            id="upgrade_notes"
                                            type="text"
                                            value={upgradeForm.data.notes}
                                            onChange={(e) => upgradeForm.setData('notes', e.target.value)}
                                            placeholder="Contoh: Transfer BCA a.n. Budi"
                                        />
                                    </div>
                                </div>

                                <div className="flex items-center justify-between gap-2 border-t pt-4">
                                    <span className="text-sm text-muted-foreground">
                                        Total Pembayaran:{' '}
                                        <strong className="text-foreground">
                                            {formatRupiah(upgradeForm.data.duration_months * monthlyPrice)}
                                        </strong>
                                    </span>
                                    <Button
                                        type="submit"
                                        disabled={upgradeForm.processing}
                                        className="bg-amber-600 text-white hover:bg-amber-700"
                                    >
                                        <Crown className="mr-2 h-4 w-4" />
                                        {upgradeForm.processing ? 'Mengirim...' : 'Ajukan Aktivasi Premium'}
                                    </Button>
                                </div>
                            </form>
                        )}

                        {upgrades.length > 0 && (
                            <div className="space-y-2 border-t pt-4">
                                <div className="text-sm font-bold">Riwayat Pengajuan Upgrade</div>
                                {upgrades.map((item) => (
                                    <div
                                        key={item.id}
                                        className="flex flex-wrap items-center justify-between gap-2 rounded-md border px-3 py-2.5 text-xs"
                                    >
                                        <div>
                                            <span className="font-semibold">
                                                {item.duration_months} Bulan · {formatRupiah(item.amount)}
                                            </span>
                                            <span className="ml-2 text-muted-foreground">
                                                {item.created_at_formatted}
                                            </span>
                                            {item.admin_note && (
                                                <p className="mt-0.5 text-[11px] text-muted-foreground">
                                                    Catatan Admin: {item.admin_note}
                                                </p>
                                            )}
                                        </div>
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
                                ))}
                            </div>
                        )}
                    </CardContent>
                </Card>
            </div>
        </AppLayout>
    );
}
