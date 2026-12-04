import { Link } from '@inertiajs/react';
import { ArrowUpRight, Crown } from 'lucide-react';
import { cn } from '@/lib/utils';
import { index as membership } from '@/routes/community/membership';
import type { CommunitySidebarProps } from '@/types/community';

interface MembershipOverviewProps {
    viewerProfile: CommunitySidebarProps['viewerProfile'];

    hasPendingUpgrade: boolean;
}

export function MembershipPanel({
    viewerProfile,

    hasPendingUpgrade,
}: MembershipOverviewProps) {
    const premium = viewerProfile?.is_premium === true;

    return (
        <section
            aria-label="Status keanggotaan"
            className={cn(
                'rounded-[13px] border border-[#26313e] bg-[#111720] p-4',
                premium &&
                    'border-[#604a2b] bg-linear-to-br from-[#30261a] to-[#1c2024]',
            )}
        >
            <div className="flex items-center justify-between gap-2">
                <h2 className="text-xs font-bold text-[#f2f5f8]">
                    Status keanggotaan
                </h2>
                <Link
                    href={membership()}
                    className="inline-flex items-center gap-0.5 text-xs font-semibold text-[#ffad49] hover:underline"
                >
                    Kelola{' '}
                    <ArrowUpRight aria-hidden="true" className="size-3" />
                </Link>
            </div>
            <div
                className={`mt-2.5 inline-flex items-center gap-1 rounded-md border px-2 py-1 text-[10px] font-bold ${premium ? 'border-amber-400/30 bg-amber-400/10 text-amber-200' : 'border-[#2e3e50] bg-[#1b2634] text-[#c0cbd6]'}`}
            >
                {premium && <Crown aria-hidden="true" className="size-3" />}
                {viewerProfile?.membership_tier_label ?? 'FREE MEMBER'}
            </div>

            {hasPendingUpgrade && (
                <p className="mt-2.5 text-[11px] text-amber-300">
                    Pembayaran menunggu verifikasi admin.
                </p>
            )}
        </section>
    );
}
