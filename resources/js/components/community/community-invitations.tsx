import { Link } from '@inertiajs/react';
import {
    ArrowRight,
    Check,
    ChevronRight,
    Crown,
    UsersRound,
} from 'lucide-react';
import { CommunityRegisterButton } from '@/components/community/community-auth';
import { index as membership } from '@/routes/community/membership';

const numberFormat = new Intl.NumberFormat('id-ID');

export function JoinCommunityCard({
    heading: Heading = 'h2',
}: {
    heading?: 'h1' | 'h2';
}) {
    return (
        <section
            aria-label="Gabung Grapadi Circle"
            className="rounded-2xl border border-[#303a44] bg-[#191f26] p-3.5 xl:rounded-[13px] xl:p-4"
        >
            <div className="flex items-center gap-2.5">
                <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-[#ff8a00]/15 text-[#ffad49]">
                    <UsersRound aria-hidden="true" className="size-5" />
                </span>
                <div className="min-w-0">
                    <Heading className="text-sm font-extrabold text-white">
                        Grapadi Circle
                    </Heading>
                    <p className="text-xs text-slate-400">
                        Bisnis, investasi, dan properti
                    </p>
                </div>
            </div>
            <p className="mt-2.5 text-xs leading-relaxed text-slate-200">
                Berbagi insight, perluas jaringan, dan temukan peluang
                kolaborasi.
            </p>
            <CommunityRegisterButton className="mt-3 inline-flex min-h-10 w-full items-center justify-center gap-2 rounded-lg bg-[#ff981f] px-2.5 text-center text-xs font-bold text-[#16191e] transition-colors hover:bg-orange-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-400 sm:w-auto xl:w-full">
                Gabung Komunitas
                <ArrowRight aria-hidden="true" className="size-3.5 shrink-0" />
            </CommunityRegisterButton>
        </section>
    );
}

export function PremiumPromotionCard({
    monthlyPrice,
    compact = false,
}: {
    monthlyPrice: number;
    compact?: boolean;
}) {
    const price = `Rp${numberFormat.format(monthlyPrice)}/bulan`;
    const premiumSurface =
        'rounded-xl border border-[#604a2b] bg-linear-to-br from-[#30261a] to-[#1c2024]';

    if (compact) {
        return (
            <Link
                href={membership()}
                aria-label="Lihat paket Grapadi Circle Premium"
                className={`${premiumSurface} flex min-h-12 items-center gap-2.5 px-3 py-2 transition-colors hover:border-amber-300 focus-visible:outline-2 focus-visible:outline-amber-300`}
            >
                <Crown
                    aria-hidden="true"
                    className="size-4 shrink-0 text-amber-300"
                />
                <span className="min-w-0 flex-1 text-xs font-bold text-amber-100">
                    Grapadi Circle Premium
                </span>
                <span className="shrink-0 text-[11px] font-semibold text-amber-200">
                    {price}
                </span>
                <ChevronRight
                    aria-hidden="true"
                    className="size-3.5 shrink-0 text-amber-300"
                />
            </Link>
        );
    }

    return (
        <section
            aria-label="Grapadi Circle Premium"
            className={`${premiumSurface} p-4`}
        >
            <h2 className="flex items-center gap-2 text-sm font-extrabold text-amber-100">
                <Crown
                    aria-hidden="true"
                    className="size-4 shrink-0 text-amber-300"
                />
                Grapadi Circle Premium
            </h2>
            <ul className="mt-3 space-y-1.5 text-xs leading-snug text-slate-200">
                {[
                    'Posting tanpa batas yang wajar',
                    'Profil bisnis lebih lengkap',
                    'Promosi usaha dan properti',
                ].map((benefit) => (
                    <li key={benefit} className="flex items-start gap-2">
                        <Check
                            aria-hidden="true"
                            className="size-3.5 shrink-0 text-emerald-300"
                        />
                        {benefit}
                    </li>
                ))}
            </ul>
            <Link
                href={membership()}
                className="mt-3 flex min-h-10 items-center justify-center gap-1.5 rounded-lg border border-amber-400/55 px-2 text-center text-xs font-bold text-amber-100 transition-colors hover:bg-amber-300 hover:text-amber-950 focus-visible:outline-2 focus-visible:outline-amber-300"
            >
                Lihat paket · {price}
            </Link>
        </section>
    );
}
