import { Link } from '@inertiajs/react';
import { Bell, Search, UserRound } from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { communityName } from '@/lib/community-brand';
import { index as feed } from '@/routes/community';
import type { User } from '@/types';

export function MobileAvatar({
    user,
    className,
}: {
    user: User | null;
    className?: string;
}) {
    return (
        <Avatar className={className ?? 'size-8'}>
            <AvatarImage src={user?.profile_photo_url ?? undefined} alt="" />
            <AvatarFallback className="bg-[#30404e] text-xs font-bold text-slate-100">
                {user ? (
                    user.name.charAt(0).toUpperCase()
                ) : (
                    <UserRound aria-hidden="true" className="size-4" />
                )}
            </AvatarFallback>
        </Avatar>
    );
}

interface MobileHeaderProps {
    user: User | null;
    onSearch: () => void;
    onNotifications: () => void;
    onProfile: () => void;
}

const iconButton =
    'grid size-11 shrink-0 place-items-center rounded-full text-slate-300 transition-colors hover:bg-[#222b34] hover:text-white focus-visible:outline-2 focus-visible:outline-orange-400';

export default function MobileHeader({
    user,
    onSearch,
    onNotifications,
    onProfile,
}: MobileHeaderProps) {
    return (
        <header
            data-test="community-mobile-header"
            className="sticky top-0 z-40 border-b border-[#27313a] bg-[#151a1f]/98 pt-[env(safe-area-inset-top)] xl:hidden"
        >
            <div className="mx-auto flex min-h-14 max-w-2xl items-center justify-between gap-1 px-3 sm:px-5">
                <Link
                    href={feed()}
                    className="flex min-w-0 items-center gap-2 rounded-lg focus-visible:outline-2 focus-visible:outline-orange-400"
                >
                    <span
                        aria-hidden="true"
                        className="grid size-8 shrink-0 place-items-center rounded-lg bg-linear-to-br from-[#ffa524] to-[#ff7000] font-black text-[#16191e]"
                    >
                        G
                    </span>
                    <span className="truncate text-sm leading-tight font-bold">
                        {communityName}
                    </span>
                </Link>
                <div className="flex items-center">
                    <button
                        type="button"
                        aria-label="Cari di komunitas"
                        aria-haspopup="dialog"
                        className={iconButton}
                        onClick={onSearch}
                    >
                        <Search aria-hidden="true" className="size-[19px]" />
                    </button>
                    <button
                        type="button"
                        aria-label="Notifikasi"
                        aria-haspopup="dialog"
                        className={iconButton}
                        onClick={onNotifications}
                    >
                        <Bell aria-hidden="true" className="size-[19px]" />
                    </button>
                    <button
                        type="button"
                        aria-label="Buka profil akun"
                        aria-haspopup="dialog"
                        className={iconButton}
                        onClick={onProfile}
                    >
                        <MobileAvatar user={user} className="size-7" />
                    </button>
                </div>
            </div>
        </header>
    );
}
