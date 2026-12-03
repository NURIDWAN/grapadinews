import { Link } from '@inertiajs/react';
import type { ReactNode } from 'react';
import PublicFooter from '@/components/public-footer';
import PublicHeader from '@/components/public-header';
import { Toaster } from '@/components/toaster';

interface CommunityLayoutProps {
    children: ReactNode;
    activeNav?: 'feed' | 'members' | 'opportunities' | 'events' | 'groups' | 'kta' | 'membership';
}

export default function CommunityLayout({
    children,
    activeNav = 'feed',
}: CommunityLayoutProps) {
    const subNavItems = [
        { key: 'feed', label: '● Community Feed', href: '/community' },
        { key: 'opportunities', label: 'Peluang Bisnis', href: '/community?type=opportunity' },
        { key: 'members', label: 'Direktori Member', href: '/community/members' },
        { key: 'events', label: 'Agenda', href: '/community/events' },
        { key: 'groups', label: 'Grup Diskusi', href: '/community/groups' },
    ];

    return (
        <div className="flex min-h-screen flex-col bg-[#0D0D0D] text-[#f2f5f8]">
            <PublicHeader />

            {/* Community Sub-Navbar */}
            <div className="border-b border-[#202a35] bg-[#111720]/90">
                <div className="mx-auto flex max-w-[1240px] items-center px-4 py-2.5">
                    <nav className="flex items-center gap-5 overflow-x-auto">
                        {subNavItems.map((item) => {
                            const isActive = activeNav === item.key;

                            return (
                                <Link
                                    key={item.key}
                                    href={item.href}
                                    className={`text-[11px] whitespace-nowrap transition-colors ${
                                        isActive
                                            ? 'font-extrabold text-[#ff8a00]'
                                            : 'text-[#93a0ae] hover:text-white'
                                    }`}
                                >
                                    {item.label}
                                </Link>
                            );
                        })}
                    </nav>
                </div>
            </div>

            <main className="mx-auto w-full max-w-[1240px] flex-1 px-4 py-6 pb-12">{children}</main>

            <PublicFooter />
            <Toaster />
        </div>
    );
}
