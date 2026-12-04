import { Head, useForm, usePage } from '@inertiajs/react';
import {
    ArrowRight,
    BookOpen,
    Briefcase,
    Building2,
    Calendar,
    CheckCircle2,
    Clock,
    Crown,
    Handshake,
    Lock,
    Rocket,
    Send,
    Upload,
    UserPlus,
    Users,
} from 'lucide-react';
import {
    CommunityActionButton,
    CommunityRegisterButton,
} from '@/components/community/community-auth';
import ProfileSidebar from '@/components/community/profile-sidebar';
import RightSidebar from '@/components/community/right-sidebar';
import CommunityLayout from '@/layouts/community-layout';
import { upgrade } from '@/routes/community/membership';
import type { CommunitySidebarProps } from '@/types/community';

interface UpgradeHistoryItem {
    id: number;
    duration_months: number;
    amount: number;
    status: 'pending' | 'approved' | 'rejected';
    notes: string | null;
    admin_note: string | null;
    payment_proof_url: string | null;
    created_at_formatted: string;
}

interface MembershipPageProps extends CommunitySidebarProps {
    monthlyPrice: number;
    freePostQuota: number;
    hasPendingUpgrade: boolean;
    upgrades: UpgradeHistoryItem[];
}

const formatRupiah = (value: number) =>
    new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(value);

export default function CommunityMembership({
    viewerProfile,
    peopleToConnect,
    featuredOpportunities,
    upcomingEvents,
    popularGroups,
    monthlyPrice,
    freePostQuota,
    hasPendingUpgrade,
    upgrades,
}: MembershipPageProps) {
    const { flash } = usePage<{ flash: { success?: string; error?: string } }>().props;

    const form = useForm<{
        duration_months: number;
        payment_proof: File | null;
        notes: string;
    }>({
        duration_months: 1,
        payment_proof: null,
        notes: '',
    });

    const isPremium = Boolean(viewerProfile?.is_premium);
    const usedPosts = viewerProfile?.free_posts_used ?? 0;
    const isQuotaExhausted = Boolean(viewerProfile && !isPremium && viewerProfile.can_post === false);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        form.submit(upgrade(), {
            forceFormData: true,
            preserveScroll: true,
            onSuccess: () => {
                form.reset('payment_proof', 'notes');
            },
        });
    };

    const userFlowSteps = [
        { icon: UserPlus, title: 'Registrasi Akun', desc: 'Buat akun gratis di Grapadi Circle' },
        { icon: Send, title: `Posting Gratis (${freePostQuota}x)`, desc: `Publikasikan bisnis, produk, jasa, atau peluang (maks. ${freePostQuota} posting)` },
        { icon: Lock, title: 'Kuota Habis', desc: `Setelah ${freePostQuota} posting, posting ke-${freePostQuota + 1} terkunci` },
        { icon: Crown, title: 'Upgrade Premium', desc: `Aktifkan membership ${formatRupiah(monthlyPrice)}/bulan` },
        { icon: Rocket, title: 'Posting & Berjejaring', desc: 'Posting lebih banyak, bangun koneksi, dan temukan peluang' },
    ];

    const platformFeatures = [
        { icon: Send, title: 'Posting & Publikasi', desc: 'Promosi bisnis, produk, jasa, dan properti' },
        { icon: Users, title: 'Networking', desc: 'Bangun koneksi dengan pelaku bisnis, investor, dan profesional' },
        { icon: Handshake, title: 'Peluang Kolaborasi', desc: 'Temukan partner, supplier, klien, dan peluang usaha' },
        { icon: BookOpen, title: 'Insight & Edukasi', desc: 'Konten bisnis, investasi, dan properti' },
        { icon: Calendar, title: 'Program Komunitas', desc: 'Webinar, diskusi, workshop, dan event' },
        { icon: Building2, title: 'Profil Bisnis', desc: 'Tampilkan profil usaha atau profesional secara kredibel' },
    ];

    return (
        <CommunityLayout activeNav="membership">
            <Head title="Membership & Upgrade — Grapadi Circle" />

            <div className={`grid min-w-0 grid-cols-1 items-start gap-4 ${viewerProfile ? 'xl:grid-cols-[240px_minmax(0,1fr)_280px]' : 'xl:grid-cols-[minmax(0,1fr)_280px]'}`}>
                {viewerProfile && (
                    <div className="hidden xl:block">
                        <ProfileSidebar viewerProfile={viewerProfile} />
                    </div>
                )}

                <section className="min-w-0 space-y-4">
                    {flash?.success && (
                        <div className="rounded-[13px] border border-emerald-500/40 bg-emerald-500/10 px-4 py-3 text-xs text-emerald-300">
                            {flash.success}
                        </div>
                    )}
                    {flash?.error && (
                        <div className="rounded-[13px] border border-red-500/40 bg-red-500/10 px-4 py-3 text-xs text-red-300">
                            {flash.error}
                        </div>
                    )}

                    <div className="rounded-[13px] border border-[#49321d] bg-[#141b24] bg-[radial-gradient(circle_at_100%_0%,#3b260f_0%,transparent_43%)] p-5">
                        <span className="text-[9px] font-black tracking-[1.1px] text-[#ffad49]">
                            GRAPADI CIRCLE MEMBERSHIP
                        </span>
                        <h1 className="mt-1 text-xl font-extrabold tracking-tight text-[#f2f5f8]">
                            Alur Membership &amp; Pilihan Keanggotaan
                        </h1>
                        <p className="mt-1 text-xs text-[#b3bec9]">
                            Mulai gratis dengan kuota {freePostQuota} posting awal sejak registrasi, atau aktifkan{' '}
                            <strong className="text-[#ffad49]">Premium Member ({formatRupiah(monthlyPrice)}/bulan)</strong>{' '}
                            untuk akses penuh dan posting tanpa batas yang wajar.
                        </p>

                        {viewerProfile && (
                            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#293541] bg-[#0d131b]/90 px-4 py-3">
                                <div>
                                    <div className="text-[10px] font-bold tracking-wider text-[#8e9baa] uppercase">
                                        Status &amp; Kuota Posting Anda
                                    </div>
                                    <div className="mt-0.5 flex items-center gap-2 text-sm font-bold text-[#f2f5f8]">
                                        <span>{viewerProfile.membership_tier_title}</span>
                                        {isPremium ? (
                                            <span className="rounded bg-emerald-500/20 px-2 py-0.5 text-[10px] font-bold text-emerald-300">
                                                Unlimited Wajar
                                                {viewerProfile.membership_expires_at_formatted
                                                    ? ` · Aktif s/d ${viewerProfile.membership_expires_at_formatted}`
                                                    : ''}
                                            </span>
                                        ) : isQuotaExhausted ? (
                                            <span className="rounded bg-red-500/20 px-2 py-0.5 text-[10px] font-bold text-red-300">
                                                Posting ke-{freePostQuota + 1} Terkunci ({usedPosts}/{freePostQuota})
                                            </span>
                                        ) : (
                                            <span className="rounded bg-[#ff8a00]/20 px-2 py-0.5 text-[10px] font-bold text-[#ffad49]">
                                                {viewerProfile.remaining_free_posts ?? 0}/{freePostQuota} Kuota Gratis Tersisa
                                            </span>
                                        )}
                                    </div>
                                </div>
                                {isQuotaExhausted && !hasPendingUpgrade && (
                                    <a
                                        href="#upgrade-form"
                                        className="rounded-lg bg-[#ff8a00] px-3.5 py-2 text-xs font-extrabold text-[#161b20] hover:bg-[#ff9a16]"
                                    >
                                        Upgrade ke Premium
                                    </a>
                                )}
                            </div>
                        )}
                    </div>

                    <div className="rounded-[13px] border border-[#26313e] bg-[#111720] p-4">
                        <h2 className="text-xs font-extrabold tracking-wider text-[#ffad49] uppercase">
                            Alur Pengguna
                        </h2>
                        <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-5">
                            {userFlowSteps.map((step, index) => {
                                const Icon = step.icon;
                                return (
                                    <div
                                        key={step.title}
                                        className="relative rounded-xl border border-[#26313d] bg-[#0d131b] p-3"
                                    >
                                        <div className="flex items-center justify-between">
                                            <span className="grid size-7 place-items-center rounded-lg bg-[#ff8a00]/15 text-[#ffad49]">
                                                <Icon className="size-4" />
                                            </span>
                                            <span className="text-[10px] font-bold text-[#6e7e8f]">0{index + 1}</span>
                                        </div>
                                        <div className="mt-2 text-xs font-bold text-[#f2f5f8]">{step.title}</div>
                                        <p className="mt-1 text-[10px] leading-relaxed text-[#8e9baa]">{step.desc}</p>
                                    </div>
                                );
                            })}
                        </div>
                    </div>

                    <div className="grid grid-cols-1 gap-3.5 lg:grid-cols-2">
                        <div className="rounded-[13px] border border-[#26313e] bg-[#111720] p-5">
                            <div className="flex items-center justify-between">
                                <span className="text-sm font-extrabold text-[#f2f5f8]">Free Member</span>
                                <span className="rounded-full border border-[#354352] bg-[#18222d] px-2.5 py-0.5 text-[11px] font-bold text-[#eaf0f5]">
                                    Rp0 (Gratis)
                                </span>
                            </div>
                            <ul className="mt-4 space-y-2.5 text-xs text-[#c1cbd5]">
                                {[
                                    'Daftar & gabung komunitas',
                                    'Buat profil anggota & KTA Digital',
                                    `${freePostQuota} posting gratis (total kuota awal)`,
                                    'Lihat posting & jaringan anggota',
                                ].map((item) => (
                                    <li key={item} className="flex items-start gap-2">
                                        <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-emerald-400" />
                                        <span>{item}</span>
                                    </li>
                                ))}
                            </ul>
                        </div>

                        <div className="rounded-[13px] border border-[#ff8a00]/50 bg-gradient-to-b from-[#1e1710] to-[#111720] p-5">
                            <div className="flex items-center justify-between">
                                <span className="inline-flex items-center gap-1.5 text-sm font-extrabold text-[#ffad49]">
                                    <Crown className="size-4" />
                                    Premium Member
                                </span>
                                <span className="rounded-full bg-[#ff8a00] px-2.5 py-0.5 text-[11px] font-extrabold text-[#161b20]">
                                    {formatRupiah(monthlyPrice)} / bulan
                                </span>
                            </div>
                            <ul className="mt-4 space-y-2.5 text-xs text-[#e2e8f0]">
                                {[
                                    'Posting tanpa batas yang wajar',
                                    'Profil bisnis lebih lengkap (kategori, website, WhatsApp)',
                                    'Promosi usaha, produk, jasa, dan properti',
                                    'Networking & kolaborasi bisnis',
                                    'Akses insight bisnis, investasi, dan properti',
                                    'Ikut program & kegiatan komunitas',
                                ].map((item) => (
                                    <li key={item} className="flex items-start gap-2">
                                        <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-[#ffad49]" />
                                        <span>{item}</span>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    </div>

                    <div className="rounded-[13px] border border-[#26313e] bg-[#111720] p-4">
                        <h2 className="text-xs font-extrabold tracking-wider text-[#ffad49] uppercase">
                            Fitur Utama di Platform
                        </h2>
                        <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
                            {platformFeatures.map((feature) => {
                                const Icon = feature.icon;
                                return (
                                    <div key={feature.title} className="rounded-xl border border-[#26313d] bg-[#0d131b] p-3">
                                        <div className="flex items-center gap-2">
                                            <Icon className="size-4 text-[#ff8a00]" />
                                            <span className="text-xs font-bold text-[#f2f5f8]">{feature.title}</span>
                                        </div>
                                        <p className="mt-1 text-[11px] leading-relaxed text-[#8e9baa]">{feature.desc}</p>
                                    </div>
                                );
                            })}
                        </div>
                    </div>

                    <div id="upgrade-form" className="rounded-[13px] border border-[#26313e] bg-[#111720] p-5">
                        <div className="flex items-center justify-between gap-2">
                            <div>
                                <h2 className="text-sm font-bold text-[#f2f5f8]">
                                    {isPremium ? 'Perpanjang Premium Member' : 'Aktivasi Premium Member'}
                                </h2>
                                <p className="mt-0.5 text-xs text-[#8e9baa]">
                                    Pilih durasi paket dan unggah bukti pembayaran untuk aktivasi keanggotaan.
                                </p>
                            </div>
                            <Briefcase className="size-5 text-[#ff8a00]" />
                        </div>

                        {!viewerProfile ? (
                            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#293541] bg-[#0d131b] p-4">
                                <p className="text-xs text-[#c1cbd5]">
                                    Silakan masuk atau daftar terlebih dahulu untuk mengajukan upgrade ke Premium Member.
                                </p>
                                <div className="flex gap-2">
                                    <CommunityActionButton
                                        className="rounded-lg border border-[#354352] px-3 py-2 text-xs font-bold text-white hover:border-[#ff8a00]"
                                    >
                                        Masuk
                                    </CommunityActionButton>
                                    <CommunityRegisterButton
                                        className="rounded-lg bg-[#ff8a00] px-3 py-2 text-xs font-extrabold text-[#161b20]"
                                    >
                                        Daftar Gratis
                                    </CommunityRegisterButton>
                                </div>
                            </div>
                        ) : hasPendingUpgrade ? (
                            <div className="mt-4 flex items-center gap-3 rounded-xl border border-amber-500/40 bg-amber-500/10 p-4 text-xs text-amber-200">
                                <Clock className="size-5 shrink-0 text-amber-400" />
                                <div>
                                    <strong>Pengajuan Anda sedang diverifikasi Admin.</strong> Kami akan mengaktifkan
                                    status Premium Member Anda segera setelah pembayaran dikonfirmasi.
                                </div>
                            </div>
                        ) : (
                            <form onSubmit={handleSubmit} className="mt-4 space-y-3.5">
                                <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                                    {[1, 3, 6, 12].map((months) => {
                                        const selected = form.data.duration_months === months;
                                        return (
                                            <button
                                                key={months}
                                                type="button"
                                                onClick={() => form.setData('duration_months', months)}
                                                className={`rounded-xl border p-3 text-left transition-colors ${
                                                    selected
                                                        ? 'border-[#ff8a00] bg-[#ff8a00]/15 text-[#f2f5f8]'
                                                        : 'border-[#293541] bg-[#0d131b] text-[#a7b2bf] hover:border-[#3d4d5e]'
                                                }`}
                                            >
                                                <div className="text-xs font-bold">{months} Bulan</div>
                                                <div className="mt-0.5 text-[11px] font-extrabold text-[#ffad49]">
                                                    {formatRupiah(months * monthlyPrice)}
                                                </div>
                                            </button>
                                        );
                                    })}
                                </div>

                                <div className="rounded-xl border border-[#293541] bg-[#0d131b] p-3 text-xs text-[#b3bec9]">
                                    <div className="font-bold text-[#f2f5f8]">Instruksi Pembayaran</div>
                                    <p className="mt-1">
                                        Total tagihan:{' '}
                                        <strong className="text-[#ffad49]">
                                            {formatRupiah(form.data.duration_months * monthlyPrice)}
                                        </strong>
                                        . Transfer ke rekening resmi Grapadi Circle lalu unggah bukti transfer di bawah
                                        ini.
                                    </p>
                                </div>

                                <div>
                                    <label className="mb-1.5 block text-xs font-bold text-[#c1cbd5]">
                                        Bukti Pembayaran (JPG/PNG/WEBP, maks. 4MB)
                                    </label>
                                    <label className="flex cursor-pointer items-center gap-2 rounded-xl border border-dashed border-[#354352] bg-[#0d131b] px-4 py-3 text-xs text-[#a7b2bf] hover:border-[#ff8a00]">
                                        <Upload className="size-4 text-[#ff8a00]" />
                                        <span>
                                            {form.data.payment_proof
                                                ? form.data.payment_proof.name
                                                : 'Pilih file bukti transfer...'}
                                        </span>
                                        <input
                                            type="file"
                                            accept="image/jpeg,image/png,image/webp"
                                            className="hidden"
                                            onChange={(e) =>
                                                form.setData('payment_proof', e.target.files?.[0] ?? null)
                                            }
                                        />
                                    </label>
                                    {form.errors.payment_proof && (
                                        <p className="mt-1 text-[11px] text-red-400">{form.errors.payment_proof}</p>
                                    )}
                                </div>

                                <div>
                                    <label className="mb-1.5 block text-xs font-bold text-[#c1cbd5]">
                                        Catatan (Opsional)
                                    </label>
                                    <input
                                        type="text"
                                        value={form.data.notes}
                                        onChange={(e) => form.setData('notes', e.target.value)}
                                        placeholder="Contoh: Transfer dari BCA a.n. Budi"
                                        className="w-full rounded-lg border border-[#293541] bg-[#0d131b] px-3 py-2 text-xs text-white placeholder-[#7f8d9c] outline-none focus:border-[#ff8a00]"
                                    />
                                </div>

                                <button
                                    type="submit"
                                    disabled={form.processing}
                                    className="inline-flex items-center gap-2 rounded-lg bg-[#ff8a00] px-4 py-2.5 text-xs font-extrabold text-[#161b20] hover:bg-[#ff9a16] disabled:opacity-50"
                                >
                                    <Crown className="size-4" />
                                    {form.processing ? 'Mengirim Pengajuan...' : 'Ajukan Aktivasi Premium'}
                                    <ArrowRight className="size-3.5" />
                                </button>
                            </form>
                        )}

                        {upgrades.length > 0 && (
                            <div className="mt-5 border-t border-[#26313d] pt-4">
                                <h3 className="text-xs font-bold text-[#f2f5f8]">Riwayat Pengajuan Upgrade</h3>
                                <div className="mt-2.5 space-y-2">
                                    {upgrades.map((item) => (
                                        <div
                                            key={item.id}
                                            className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[#26313d] bg-[#0d131b] px-3 py-2 text-xs"
                                        >
                                            <div>
                                                <span className="font-bold text-[#f2f5f8]">
                                                    {item.duration_months} Bulan · {formatRupiah(item.amount)}
                                                </span>
                                                <span className="ml-2 text-[10px] text-[#8e9baa]">
                                                    {item.created_at_formatted}
                                                </span>
                                                {item.admin_note && (
                                                    <p className="mt-0.5 text-[10px] text-[#a7b2bf]">
                                                        Catatan Admin: {item.admin_note}
                                                    </p>
                                                )}
                                            </div>
                                            <span
                                                className={`rounded px-2 py-0.5 text-[10px] font-bold uppercase ${
                                                    item.status === 'approved'
                                                        ? 'bg-emerald-500/20 text-emerald-300'
                                                        : item.status === 'rejected'
                                                          ? 'bg-red-500/20 text-red-300'
                                                          : 'bg-amber-500/20 text-amber-300'
                                                }`}
                                            >
                                                {item.status}
                                            </span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>
                </section>

                <div className="hidden xl:block">
                    <RightSidebar
                        peopleToConnect={peopleToConnect}
                        featuredOpportunities={featuredOpportunities}
                        upcomingEvents={upcomingEvents}
                        popularGroups={popularGroups}
                    />
                </div>
            </div>
        </CommunityLayout>
    );
}
