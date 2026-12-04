import { usePage } from '@inertiajs/react';
import ProfileSidebar from '@/components/community/profile-sidebar';
import type { CommunitySidebarProps } from '@/types/community';

export default function PublicCommunityCard() {
    const { viewerProfile } =
        usePage<Pick<CommunitySidebarProps, 'viewerProfile'>>().props;

    return <ProfileSidebar viewerProfile={viewerProfile} />;
}
