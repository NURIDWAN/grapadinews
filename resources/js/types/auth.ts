export type User = {
    id: number;
    name: string;
    email: string;
    avatar?: string;
    bio?: string | null;
    profile_photo?: string | null;
    profile_photo_url?: string | null;
    member_number?: string | null;
    job_title?: string | null;
    company?: string | null;
    city?: string | null;
    membership_tier?: 'free' | 'pro' | 'founding';
    is_verified_member?: boolean;
    member_since?: string | null;
    email_verified_at: string | null;
    two_factor_enabled?: boolean;
    roles: string[];
    permissions: string[];
    can_access_editorial: boolean;
    points: number;
    created_at: string;
    updated_at: string;
    [key: string]: unknown;
};

export type Auth = {
    user: User;
};

export type TwoFactorSetupData = {
    svg: string;
    url: string;
};

export type TwoFactorSecretKey = {
    secretKey: string;
};
