import { Link } from '@inertiajs/react';
import {
    BriefcaseBusiness,
    CalendarDays,
    House,
    Plus,
    UserRound,
} from 'lucide-react';
import { index as feed } from '@/routes/community';
import { index as events } from '@/routes/community/events';

type MobileNavSection =
    | 'feed'
    | 'opportunities'
    | 'events'
    | 'profile'
    | undefined;

interface MobileBottomNavProps {
    active: MobileNavSection;
    onCompose: () => void;
    onProfile: () => void;
}

const navItem =
    'flex min-h-12 min-w-0 flex-col items-center justify-center gap-1 rounded-lg px-0.5 text-[10px] font-semibold text-slate-400 transition-colors hover:text-white focus-visible:outline-2 focus-visible:outline-orange-400 aria-[current=page]:text-[#ffad49] aria-pressed:text-[#ffad49]';

export default function MobileBottomNav({
    active,
    onCompose,
    onProfile,
}: MobileBottomNavProps) {
    return (
        <nav
            data-test="community-mobile-nav"
            aria-label="Navigasi mobile komunitas"
            className="fixed inset-x-0 bottom-0 z-40 border-t border-[#303942] bg-[#171c22]/98 pb-[env(safe-area-inset-bottom)] backdrop-blur-xl xl:hidden"
        >
            <div className="mx-auto grid min-h-16 max-w-2xl grid-cols-5 items-center gap-0.5 px-2 sm:px-5">
                <Link
                    href={feed()}
                    aria-current={active === 'feed' ? 'page' : undefined}
                    className={navItem}
                >
                    <House aria-hidden="true" className="size-5" /> Feed
                </Link>
                <Link
                    href={feed({ query: { type: 'opportunity' } })}
                    aria-current={
                        active === 'opportunities' ? 'page' : undefined
                    }
                    className={navItem}
                >
                    <BriefcaseBusiness aria-hidden="true" className="size-5" />{' '}
                    Peluang
                </Link>
                <button
                    type="button"
                    aria-haspopup="dialog"
                    onClick={onCompose}
                    className="flex min-h-14 min-w-0 flex-col items-center justify-center gap-0.5 rounded-lg text-[10px] font-bold text-[#ffb565] focus-visible:outline-2 focus-visible:outline-orange-400"
                >
                    <span className="grid size-9 place-items-center rounded-xl bg-[#ff981f] text-[#16191e] shadow-sm shadow-orange-400/30 transition-colors hover:bg-orange-300">
                        <Plus aria-hidden="true" className="size-5" />
                    </span>
                    Posting
                </button>
                <Link
                    href={events()}
                    aria-current={active === 'events' ? 'page' : undefined}
                    className={navItem}
                >
                    <CalendarDays aria-hidden="true" className="size-5" />{' '}
                    Agenda
                </Link>
                <button
                    type="button"
                    aria-haspopup="dialog"
                    aria-pressed={active === 'profile'}
                    onClick={onProfile}
                    className={navItem}
                >
                    <UserRound aria-hidden="true" className="size-5" /> Profil
                </button>
            </div>
        </nav>
    );
}
