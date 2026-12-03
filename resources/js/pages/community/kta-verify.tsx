import { Head, Link } from '@inertiajs/react';
import { CheckCircle2, ShieldAlert } from 'lucide-react';
import KtaCard from '@/components/community/kta-card';
import CommunityLayout from '@/layouts/community-layout';
import type { CommunityMember } from '@/types/community';

interface KtaVerifyProps {
    searchedNumber: string;
    isValid: boolean;
    member: CommunityMember | null;
    verifyUrl?: string | null;
}

export default function CommunityKtaVerify({ searchedNumber, isValid, member, verifyUrl }: KtaVerifyProps) {
    return (
        <CommunityLayout activeNav="kta">
            <Head title={`Verifikasi KTA ${searchedNumber} — Grapadi Circle`} />

            <div className="mx-auto max-w-2xl space-y-5 py-4">
                {isValid && member ? (
                    <>
                        <KtaCard
                            name={member.name}
                            role={member.headline}
                            memberNumber={member.member_number || searchedNumber}
                            tierLabel={member.membership_tier_label}
                            memberSinceFormatted={member.member_since_formatted}
                            photoUrl={member.profile_photo_url}
                            verifyUrl={verifyUrl || (typeof window !== 'undefined' ? window.location.href : '')}
                            isVerified={member.is_verified_member}
                            showDownload={false}
                        />

                        <div className="rounded-[15px] border border-[#1d5b43] bg-[#111720] p-6">
                        <div className="flex items-center gap-3 border-b border-[#26313e] pb-4">
                            <CheckCircle2 className="size-8 shrink-0 text-[#19c78a]" />
                            <div>
                                <div className="text-[10px] font-black tracking-[1.2px] text-[#19c78a]">
                                    KTA RESMI TERVERIFIKASI
                                </div>
                                <h1 className="text-lg font-extrabold text-[#f2f5f8]">
                                    Anggota Aktif Grapadi Circle
                                </h1>
                            </div>
                        </div>

                        <div className="mt-5 flex items-center gap-4">
                            <div className="grid size-16 shrink-0 place-items-center overflow-hidden rounded-xl border border-[#3a4652] bg-gradient-to-br from-[#b4c2cd] to-[#344756] text-2xl font-black text-[#17202a]">
                                {member.profile_photo_url ? (
                                    <img
                                        src={member.profile_photo_url}
                                        alt={member.name}
                                        className="size-full object-cover"
                                    />
                                ) : (
                                    member.name.charAt(0).toUpperCase()
                                )}
                            </div>
                            <div className="min-w-0">
                                <div className="flex items-center gap-1.5">
                                    <h2 className="truncate text-lg font-extrabold text-[#f2f5f8]">{member.name}</h2>
                                    {member.is_verified_member && (
                                        <span className="inline-flex size-4 items-center justify-center rounded-full bg-[#ff8a00]/20 text-[10px] font-bold text-[#ff8a00]">
                                            ✓
                                        </span>
                                    )}
                                </div>
                                <p className="text-xs text-[#c1cbd5]">{member.headline}</p>
                                {member.city && <p className="text-[11px] text-[#8e9baa]">{member.city}</p>}
                            </div>
                        </div>

                        <div className="mt-5 grid grid-cols-2 gap-3">
                            <div className="rounded-lg border border-[#26313d] bg-[#0b1118] p-3">
                                <small className="block text-[10px] text-[#8e9baa]">Nomor KTA</small>
                                <b className="font-mono text-xs text-[#f2f5f8]">{member.member_number}</b>
                            </div>
                            <div className="rounded-lg border border-[#26313d] bg-[#0b1118] p-3">
                                <small className="block text-[10px] text-[#8e9baa]">Membership Tier</small>
                                <b className="text-xs text-[#ffad49]">{member.membership_tier_label}</b>
                            </div>
                            <div className="rounded-lg border border-[#26313d] bg-[#0b1118] p-3">
                                <small className="block text-[10px] text-[#8e9baa]">Member Since</small>
                                <b className="text-xs text-[#f2f5f8]">{member.member_since_formatted}</b>
                            </div>
                            <div className="rounded-lg border border-[#26313d] bg-[#0b1118] p-3">
                                <small className="block text-[10px] text-[#8e9baa]">Status Verifikasi</small>
                                <b className="text-xs text-[#19c78a]">
                                    {member.is_verified_member ? 'Verified ✓' : 'Active Member'}
                                </b>
                            </div>
                        </div>

                        <div className="mt-5 flex flex-wrap gap-2 border-t border-[#26313e] pt-4">
                            <Link
                                href={`/community/members/${member.id}`}
                                className="rounded-lg bg-[#ff8a00] px-4 py-2 text-xs font-extrabold text-[#161b20] hover:bg-[#ff9a16]"
                            >
                                Lihat Profil Member
                            </Link>
                            <Link
                                href="/community"
                                className="rounded-lg border border-[#354352] bg-[#18222d] px-4 py-2 text-xs font-bold text-[#eaf0f5]"
                            >
                                Kembali ke Komunitas
                            </Link>
                        </div>
                    </div>
                    </>
                ) : (
                    <div className="rounded-[15px] border border-red-900/50 bg-[#111720] p-6 text-center">
                        <ShieldAlert className="mx-auto size-10 text-red-400" />
                        <h1 className="mt-3 text-lg font-extrabold text-[#f2f5f8]">KTA Tidak Ditemukan</h1>
                        <p className="mt-1.5 text-xs text-[#8e9baa]">
                            Nomor anggota <span className="font-mono text-[#f2f5f8]">{searchedNumber}</span> tidak
                            terdaftar di database resmi Grapadi Circle.
                        </p>
                        <Link
                            href="/community"
                            className="mt-4 inline-block rounded-lg bg-[#ff8a00] px-4 py-2 text-xs font-extrabold text-[#161b20]"
                        >
                            Kembali ke Komunitas
                        </Link>
                    </div>
                )}
            </div>
        </CommunityLayout>
    );
}
