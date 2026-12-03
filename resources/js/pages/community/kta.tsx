import { Head, Link, useForm } from '@inertiajs/react';
import { Copy, ExternalLink, Save } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';
import KtaCard from '@/components/community/kta-card';
import InputError from '@/components/input-error';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import AppLayout from '@/layouts/app-layout';
import type { BreadcrumbItem } from '@/types';
import type { CommunityMember } from '@/types/community';

interface KtaPageProps {
    member: CommunityMember;
    memberSinceIso: string | null;
    verifyUrl: string;
}

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Dashboard', href: '/dashboard' },
    { title: 'KTA Digital', href: '/kta' },
];

export default function CommunityKta({ member, verifyUrl }: KtaPageProps) {
    const [photoPreview, setPhotoPreview] = useState<string | null>(member.profile_photo_url);

    const form = useForm<{
        name: string;
        job_title: string;
        company: string;
        city: string;
        bio: string;
        business_category: string;
        business_website: string;
        business_whatsapp: string;
        business_description: string;
        profile_photo: File | null;
    }>({
        name: member.name || '',
        job_title: member.job_title || '',
        company: member.company || '',
        city: member.city || '',
        bio: member.bio || '',
        business_category: member.business_category || '',
        business_website: member.business_website || '',
        business_whatsapp: member.business_whatsapp || '',
        business_description: member.business_description || '',
        profile_photo: null,
    });

    const previewRole =
        form.data.job_title && form.data.company
            ? `${form.data.job_title} · ${form.data.company}`
            : form.data.job_title || form.data.company || 'Member Grapadi Circle';

    const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) {
            return;
        }
        form.setData('profile_photo', file);
        const reader = new FileReader();
        reader.onload = () => setPhotoPreview(reader.result as string);
        reader.readAsDataURL(file);
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        form.post('/kta', {
            forceFormData: true,
            preserveScroll: true,
            onSuccess: () => toast.success('Data KTA Digital berhasil disimpan.'),
        });
    };

    const copyVerifyLink = async () => {
        try {
            await navigator.clipboard.writeText(verifyUrl);
            toast.success('Link verifikasi KTA disalin.');
        } catch {
            toast.info(verifyUrl);
        }
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="KTA Digital — Grapadi Circle" />

            <div className="flex h-full flex-1 flex-col gap-6 p-4 md:p-6">
                <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <span className="text-[11px] font-bold tracking-wider text-amber-500 uppercase">
                            Grapadi Circle · Member Area
                        </span>
                        <h1 className="text-2xl font-bold tracking-tight">Kartu Tanda Anggota Digital</h1>
                        <p className="text-sm text-muted-foreground">
                            Lengkapi data profil Anda untuk memperbarui KTA secara langsung dan unduh sebagai gambar PNG.
                        </p>
                    </div>
                    <Badge variant="outline" className="w-fit border-emerald-600/40 bg-emerald-500/10 text-emerald-500">
                        ● TERVERIFIKASI DATABASE
                    </Badge>
                </div>

                <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[360px_minmax(0,1fr)]">
                    <Card>
                        <CardHeader>
                            <CardTitle>Data Kartu Anggota</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <form onSubmit={handleSubmit} className="space-y-4">
                                <div className="grid gap-2">
                                    <Label htmlFor="name">Nama lengkap</Label>
                                    <Input
                                        id="name"
                                        type="text"
                                        value={form.data.name}
                                        onChange={(e) => form.setData('name', e.target.value)}
                                        required
                                    />
                                    <InputError message={form.errors.name} />
                                </div>

                                <div className="grid gap-2">
                                    <Label htmlFor="job_title">Jabatan / profesi</Label>
                                    <Input
                                        id="job_title"
                                        type="text"
                                        value={form.data.job_title}
                                        onChange={(e) => form.setData('job_title', e.target.value)}
                                        placeholder="Contoh: Founder, Investment Analyst"
                                    />
                                    <InputError message={form.errors.job_title} />
                                </div>

                                <div className="grid gap-2">
                                    <Label htmlFor="company">Perusahaan / organisasi</Label>
                                    <Input
                                        id="company"
                                        type="text"
                                        value={form.data.company}
                                        onChange={(e) => form.setData('company', e.target.value)}
                                        placeholder="Contoh: Grapadi International"
                                    />
                                    <InputError message={form.errors.company} />
                                </div>

                                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                                    <div className="grid gap-2">
                                        <Label htmlFor="city">Kota / domisili</Label>
                                        <Input
                                            id="city"
                                            type="text"
                                            value={form.data.city}
                                            onChange={(e) => form.setData('city', e.target.value)}
                                            placeholder="Jakarta"
                                        />
                                        <InputError message={form.errors.city} />
                                    </div>
                                    <div className="grid gap-2">
                                        <Label>Jenis member</Label>
                                        <Input
                                            type="text"
                                            value={member.membership_tier_label}
                                            readOnly
                                            className="cursor-not-allowed bg-muted font-semibold text-amber-500"
                                        />
                                    </div>
                                </div>

                                <div className="grid gap-2">
                                    <Label htmlFor="bio">Bio singkat</Label>
                                    <Textarea
                                        id="bio"
                                        rows={3}
                                        value={form.data.bio}
                                        onChange={(e) => form.setData('bio', e.target.value)}
                                        placeholder="Bidang keahlian atau fokus bisnis Anda..."
                                    />
                                    <InputError message={form.errors.bio} />
                                </div>

                                <div className="grid gap-2">
                                    <Label htmlFor="photoInput">Foto profil (opsional)</Label>
                                    <Input
                                        id="photoInput"
                                        type="file"
                                        accept="image/jpeg,image/png,image/webp"
                                        onChange={handlePhotoChange}
                                    />
                                    <InputError message={form.errors.profile_photo} />
                                </div>

                                <div className="space-y-3 rounded-lg border p-3.5">
                                    <div className="flex items-center justify-between gap-2">
                                        <div>
                                            <div className="text-xs font-bold">Profil Bisnis Lengkap</div>
                                            <div className="text-[11px] text-muted-foreground">
                                                Tampilkan profil usaha secara kredibel di direktori member.
                                            </div>
                                        </div>
                                        {!member.is_premium && (
                                            <Link
                                                href="/community/membership"
                                                className="rounded bg-amber-600 px-2.5 py-1 text-[11px] font-bold text-white hover:bg-amber-700"
                                            >
                                                Khusus Premium
                                            </Link>
                                        )}
                                    </div>

                                    {member.is_premium ? (
                                        <div className="space-y-3">
                                            <div className="grid gap-2 sm:grid-cols-2">
                                                <div className="grid gap-1.5">
                                                    <Label htmlFor="business_category">Kategori Usaha</Label>
                                                    <Input
                                                        id="business_category"
                                                        type="text"
                                                        value={form.data.business_category}
                                                        onChange={(e) =>
                                                            form.setData('business_category', e.target.value)
                                                        }
                                                        placeholder="Properti / F&B / Konsultan"
                                                    />
                                                    <InputError message={form.errors.business_category} />
                                                </div>
                                                <div className="grid gap-1.5">
                                                    <Label htmlFor="business_whatsapp">WhatsApp Bisnis</Label>
                                                    <Input
                                                        id="business_whatsapp"
                                                        type="text"
                                                        value={form.data.business_whatsapp}
                                                        onChange={(e) =>
                                                            form.setData('business_whatsapp', e.target.value)
                                                        }
                                                        placeholder="081234567890"
                                                    />
                                                    <InputError message={form.errors.business_whatsapp} />
                                                </div>
                                            </div>
                                            <div className="grid gap-1.5">
                                                <Label htmlFor="business_website">Website Usaha</Label>
                                                <Input
                                                    id="business_website"
                                                    type="url"
                                                    value={form.data.business_website}
                                                    onChange={(e) => form.setData('business_website', e.target.value)}
                                                    placeholder="https://perusahaananda.com"
                                                />
                                                <InputError message={form.errors.business_website} />
                                            </div>
                                            <div className="grid gap-1.5">
                                                <Label htmlFor="business_description">Deskripsi Usaha</Label>
                                                <Textarea
                                                    id="business_description"
                                                    rows={3}
                                                    value={form.data.business_description}
                                                    onChange={(e) =>
                                                        form.setData('business_description', e.target.value)
                                                    }
                                                    placeholder="Jelaskan layanan, produk, atau portofolio usaha Anda..."
                                                />
                                                <InputError message={form.errors.business_description} />
                                            </div>
                                        </div>
                                    ) : (
                                        <p className="text-xs text-muted-foreground">
                                            Upgrade ke Premium Member (Rp10.000/bulan) untuk membuka kategori usaha,
                                            tautan website, WhatsApp bisnis, dan deskripsi usaha lengkap.
                                        </p>
                                    )}
                                </div>

                                <Button
                                    type="submit"
                                    disabled={form.processing}
                                    className="w-full bg-amber-600 text-white hover:bg-amber-700"
                                >
                                    <Save className="mr-2 size-4" />
                                    {form.processing ? 'Menyimpan...' : 'Simpan Profil KTA'}
                                </Button>

                                <p className="text-xs leading-relaxed text-muted-foreground">
                                    Nomor anggota <strong className="text-foreground">{member.member_number}</strong> dan
                                    jenis membership dikelola resmi oleh sistem GrapadiNews.
                                </p>
                            </form>
                        </CardContent>
                    </Card>

                    <div className="order-first space-y-4 lg:order-last">
                        <KtaCard
                            name={form.data.name}
                            role={previewRole}
                            memberNumber={member.member_number || 'GC-2026-000001'}
                            tierLabel={member.membership_tier_label}
                            memberSinceFormatted={member.member_since_formatted}
                            photoUrl={photoPreview}
                            verifyUrl={verifyUrl}
                            isVerified={member.is_verified_member}
                        />

                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                            <Card>
                                <CardContent className="p-4">
                                    <p className="text-xs text-muted-foreground">Membership</p>
                                    <p className="mt-1 text-sm font-semibold">{member.membership_tier_title}</p>
                                </CardContent>
                            </Card>
                            <Card>
                                <CardContent className="p-4">
                                    <p className="text-xs text-muted-foreground">Member ID</p>
                                    <p className="mt-1 font-mono text-sm font-semibold">{member.member_number}</p>
                                </CardContent>
                            </Card>
                            <Card>
                                <CardContent className="p-4">
                                    <p className="text-xs text-muted-foreground">Status Verifikasi</p>
                                    <p
                                        className={`mt-1 text-sm font-semibold ${
                                            member.is_verified_member ? 'text-emerald-500' : 'text-foreground'
                                        }`}
                                    >
                                        {member.is_verified_member ? 'Verified Member ✓' : 'Active Member'}
                                    </p>
                                </CardContent>
                            </Card>
                        </div>

                        <Card>
                            <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-2 space-y-0 pb-3">
                                <CardTitle className="text-base">Tentang KTA &amp; QR Verifikasi</CardTitle>
                                <div className="flex flex-wrap gap-2">
                                    <Button type="button" variant="outline" size="sm" onClick={copyVerifyLink}>
                                        <Copy className="mr-1.5 size-3.5" />
                                        Salin Link Verifikasi
                                    </Button>
                                    {member.member_number && (
                                        <Link href={`/kta/verify/${member.member_number}`}>
                                            <Button type="button" variant="outline" size="sm">
                                                <ExternalLink className="mr-1.5 size-3.5" />
                                                Buka Halaman Verifikasi
                                            </Button>
                                        </Link>
                                    )}
                                </div>
                            </CardHeader>
                            <CardContent>
                                <p className="text-xs leading-relaxed text-muted-foreground">
                                    KTA digital menjadi identitas resmi anggota Grapadi Circle. QR Code pada kartu
                                    memuat tautan verifikasi resmi{' '}
                                    <span className="font-mono text-foreground">{verifyUrl}</span> yang dapat dipindai
                                    untuk memastikan keaslian dan status keanggotaan Anda.
                                </p>
                            </CardContent>
                        </Card>
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}
