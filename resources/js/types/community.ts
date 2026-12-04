export interface CommunityMember {
    id: number;
    name: string;
    member_number: string | null;
    headline: string;
    job_title: string | null;
    company: string | null;
    city: string | null;
    bio: string | null;
    profile_photo_url: string | null;
    membership_tier: 'free' | 'pro' | 'founding';
    membership_tier_label: string;
    membership_tier_title: string;
    is_premium?: boolean;
    free_posts_used?: number;
    free_posts_limit?: number;
    remaining_free_posts?: number | null;
    can_post?: boolean;
    membership_expires_at_formatted?: string | null;
    business_category?: string | null;
    business_website?: string | null;
    business_whatsapp?: string | null;
    business_description?: string | null;
    is_verified_member: boolean;
    member_since_formatted: string;
    is_following?: boolean;
    followers_count?: number | null;
    following_count?: number | null;
    connections_count?: number | null;
    posts_count?: number | null;
    email?: string;
}

export interface CommunityComment {
    id: number;
    body: string;
    created_at_human: string;
    can_delete: boolean;
    author: {
        id: number;
        name: string;
        profile_photo_url: string | null;
        is_verified_member: boolean;
    };
}

export interface CommunityPostItem {
    id: number;
    type: 'general' | 'opportunity' | 'event_share';
    type_label: string;
    opportunity_category: 'partnership' | 'business' | 'product_service' | 'property' | 'investment' | 'other' | null;
    opportunity_category_label: string | null;
    title: string | null;
    body: string;
    image_url: string | null;
    tags: string[];
    is_pinned: boolean;
    is_hidden?: boolean;
    created_at_human: string;
    created_at: string;
    likes_count: number;
    comments_count: number;
    is_liked: boolean;
    is_saved: boolean;
    can_delete: boolean;
    author: CommunityMember;
    group: {
        id: number;
        name: string;
        slug: string;
    } | null;
    comments: CommunityComment[];
}

export type CommunityPostPreview = Pick<
    CommunityPostItem,
    | 'id'
    | 'title'
    | 'type_label'
    | 'image_url'
    | 'created_at'
    | 'created_at_human'
    | 'likes_count'
    | 'comments_count'
> & {
    excerpt: string;
    author: Pick<CommunityMember, 'id' | 'name' | 'profile_photo_url'>;
};

export interface CommunityGroupSummary {
    id: number;
    name: string;
    slug: string;
    description?: string | null;
    accent_color: string;
    members_count: number;
    posts_count?: number;
    is_joined: boolean;
    is_active?: boolean;
}

export interface CommunityEventSummary {
    id: number;
    title: string;
    slug: string;
    description?: string | null;
    event_type: string;
    location_or_link: string | null;
    starts_at_formatted?: string;
    day: string;
    month: string;
    year?: string;
    time: string;
    is_upcoming?: boolean;
    attendees_count: number;
    is_attending: boolean;
}

export interface FeaturedOpportunity {
    id: number;
    category_label: string;
    title: string;
    author_name: string;
    created_at_human: string;
}

export interface CommunitySidebarProps {
    viewerProfile: (CommunityMember & {
        connections_count: number;
        followers_count: number;
        following_count: number;
        posts_count: number;
    }) | null;
    peopleToConnect: CommunityMember[];
    featuredOpportunities: FeaturedOpportunity[];
    upcomingEvents: CommunityEventSummary[];
    popularGroups: CommunityGroupSummary[];
    allGroups: { id: number; name: string; slug: string }[];
}

export interface CommunityWorkspaceProps extends CommunitySidebarProps {
    monthlyPrice: number;
    freePostQuota: number;
    hasPendingUpgrade: boolean;
    [key: string]: unknown;
}
