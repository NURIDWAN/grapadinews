import { Link, usePage } from '@inertiajs/react';
import AppLogoIcon from '@/components/app-logo-icon';

const socialIcons: Record<string, React.ReactNode> = {
    twitter: (
        <svg className="size-4" fill="currentColor" viewBox="0 0 24 24">
            <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
        </svg>
    ),
    instagram: (
        <svg className="size-4" fill="currentColor" viewBox="0 0 24 24">
            <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.052.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98C8.333 23.986 8.741 24 12 24c3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C16.67.014 16.259 0 12 0zm0 5.838a6.162 6.162 0 1 0 0 12.324 6.162 6.162 0 0 0 0-12.324zM12 16a4 4 0 1 1 0-8 4 4 0 0 1 0 8zm6.406-11.845a1.44 1.44 0 1 0 0 2.881 1.44 1.44 0 0 0 0-2.881z" />
        </svg>
    ),
    facebook: (
        <svg className="size-4" fill="currentColor" viewBox="0 0 24 24">
            <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
        </svg>
    ),
    youtube: (
        <svg className="size-4" fill="currentColor" viewBox="0 0 24 24">
            <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
        </svg>
    ),
    tiktok: (
        <svg className="size-4" fill="currentColor" viewBox="0 0 24 24">
            <path d="M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93-.01 2.92.01 5.84-.02 8.75-.08 1.4-.54 2.79-1.35 3.94-1.31 1.92-3.58 3.17-5.91 3.21-1.43.08-2.86-.31-4.08-1.03-2.02-1.19-3.44-3.37-3.65-5.71-.02-.5-.03-1-.01-1.49.18-1.9 1.12-3.72 2.58-4.96 1.66-1.44 3.98-2.13 6.15-1.72.02 1.48-.04 2.96-.04 4.44-.99-.32-2.15-.23-3.02.37-.63.41-1.11 1.04-1.36 1.75-.21.51-.15 1.07-.14 1.61.24 1.64 1.82 3.02 3.5 2.87 1.12-.01 2.19-.66 2.77-1.61.19-.33.4-.67.41-1.06.1-1.79.06-3.57.07-5.36.01-4.03-.01-8.05.02-12.07z" />
        </svg>
    ),
    linkedin: (
        <svg className="size-4" fill="currentColor" viewBox="0 0 24 24">
            <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
        </svg>
    ),
};

export default function PublicFooter({
    brand,
}: {
    brand?: { name: string; href: string; description: string };
}) {
    const { webSettings, navCategories } = usePage().props as {
        webSettings?: {
            site_name: string;
            site_logo: string | null;
            site_tagline: string;
            footer_text: string;
            social_facebook: string | null;
            social_instagram: string | null;
            social_twitter: string | null;
            social_youtube: string | null;
            social_tiktok: string | null;
            social_linkedin: string | null;
        };
        navCategories: { name: string; slug: string }[];
    };

    const socialLinks = [
        {
            key: 'facebook',
            url: webSettings?.social_facebook,
            label: 'Facebook',
        },
        {
            key: 'instagram',
            url: webSettings?.social_instagram,
            label: 'Instagram',
        },
        { key: 'twitter', url: webSettings?.social_twitter, label: 'Twitter' },
        { key: 'youtube', url: webSettings?.social_youtube, label: 'YouTube' },
        { key: 'tiktok', url: webSettings?.social_tiktok, label: 'TikTok' },
        {
            key: 'linkedin',
            url: webSettings?.social_linkedin,
            label: 'LinkedIn',
        },
    ].filter((link) => link.url);

    const siteName = brand?.name ?? (webSettings?.site_name || 'GrapadiNews');
    const siteLogo = brand ? null : webSettings?.site_logo;
    const footerText =
        brand?.description ??
        (webSettings?.footer_text ||
            'Platform berita dan artikel terkini, terpercaya, dan informatif untuk generasi digital Indonesia.');

    return (
        <footer className="border-t border-gray-800 bg-gray-900 text-gray-300">
            <div className="mx-auto max-w-7xl px-4 py-12">
                <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-4">
                    {/* Brand */}
                    <div className="lg:col-span-1 text-center md:text-left">
                        <Link href={brand?.href ?? '/'} className="flex items-center justify-center md:justify-start gap-2">
                            {siteLogo ? (
                                <img
                                    src={siteLogo}
                                    alt={siteName}
                                    className="h-8 w-auto object-contain"
                                />
                            ) : (
                                <div aria-hidden="true" className="flex size-8 items-center justify-center rounded-md bg-amber-700 font-black text-white">
                                    {brand ? siteName.charAt(0) : <AppLogoIcon className="size-5 fill-current" />}
                                </div>
                            )}
                            <span className="text-lg font-bold text-white">
                                {siteName}
                            </span>
                        </Link>
                        <p className="mt-3 text-sm leading-relaxed text-gray-400">
                            {footerText}
                        </p>
                        <div className="mt-4 w-28 mx-auto md:mx-0">
                            <a href="https://id.seedbacklink.com/" target="_blank" rel="noopener noreferrer">
                                <img
                                    title="Seedbacklink"
                                    src="https://id.seedbacklink.com/wp-content/uploads/2023/11/Badge-Seedbacklink_Artboard-1-webp-version.webp"
                                    alt="Seedbacklink"
                                    className="w-full h-auto"
                                />
                            </a>
                        </div>
                    </div>

                    {/* Information + Categories: 2 cols on mobile */}
                    <div className="grid grid-cols-2 gap-6 md:contents text-center md:text-left">
                        <div>
                            <h3 className="mb-3 text-sm font-semibold tracking-wider text-white uppercase">
                                Informasi
                            </h3>
                            <ul className="space-y-2">
                                <li>
                                    <Link
                                        href="/tentang-kami"
                                        className="text-sm text-gray-400 transition-colors hover:text-amber-400"
                                    >
                                        Tentang Kami
                                    </Link>
                                </li>
                                <li>
                                    <Link
                                        href="/disclaimer"
                                        className="text-sm text-gray-400 transition-colors hover:text-amber-400"
                                    >
                                        Disclaimer
                                    </Link>
                                </li>
                                <li>
                                    <Link
                                        href="/kerjasama"
                                        className="text-sm text-gray-400 transition-colors hover:text-amber-400"
                                    >
                                        Kerjasama
                                    </Link>
                                </li>
                                <li>
                                    <Link
                                        href="/community"
                                        className="text-sm text-gray-400 transition-colors hover:text-amber-400"
                                    >
                                        Grapadi Circle
                                    </Link>
                                </li>
                            </ul>
                        </div>

                        <div>
                            <h3 className="mb-3 text-sm font-semibold tracking-wider text-white uppercase">
                                Kategori
                            </h3>
                            <ul className="space-y-2">
                                {navCategories?.map((cat) => (
                                    <li key={cat.slug}>
                                        <Link
                                            href={`/category/${cat.slug}`}
                                            className="text-sm text-gray-400 transition-colors hover:text-amber-400"
                                        >
                                            {cat.name}
                                        </Link>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    </div>

                    {/* Social / Contact */}
                    <div className="text-center md:text-left">
                        <h3 className="mb-3 text-sm font-semibold tracking-wider text-white uppercase">
                            Ikuti Kami
                        </h3>
                        <div className="flex justify-center md:justify-start gap-3">
                            {socialLinks.length > 0 ? (
                                socialLinks.map((link) => (
                                    <a
                                        key={link.key}
                                        href={link.url!}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="flex size-9 items-center justify-center rounded-full bg-gray-800 text-gray-400 transition-colors hover:bg-amber-700 hover:text-white"
                                        aria-label={link.label}
                                    >
                                        {socialIcons[link.key]}
                                    </a>
                                ))
                            ) : (
                                <span className="text-sm text-gray-500">
                                    Belum ada link sosial media.
                                </span>
                            )}
                        </div>
                    </div>
                </div>
            </div>

            {/* Bottom bar */}
            <div className="border-t border-gray-800">
                <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-4 py-4 sm:flex-row">
                    <p className="text-xs text-gray-500 text-center sm:text-left">
                        &copy; {new Date().getFullYear()} {siteName}. All rights
                        reserved.
                    </p>

                </div>
            </div>
        </footer>
    );
}
