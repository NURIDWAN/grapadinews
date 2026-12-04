<?php

namespace App\Models;

// use Illuminate\Contracts\Auth\MustVerifyEmail;
use App\Enums\MembershipTier;
use App\Services\MemberNumberService;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Laravel\Fortify\TwoFactorAuthenticatable;
use Spatie\Permission\Traits\HasRoles;

class User extends Authenticatable
{
    /** @use HasFactory<\Database\Factories\UserFactory> */
    use HasFactory, HasRoles, Notifiable, TwoFactorAuthenticatable;

    public const MEMBER_ROLE = 'member';

    public const AUTHOR_ROLE = 'author';

    public const COMMUNITY_ROLE = self::MEMBER_ROLE;

    public const EDITORIAL_ROLES = ['admin', self::AUTHOR_ROLE, 'editor', 'contributor'];

    public const ACCOUNT_ROLES = ['admin', self::AUTHOR_ROLE, self::MEMBER_ROLE];

    /**
     * The attributes that are mass assignable.
     *
     * @var list<string>
     */
    protected $fillable = [
        'name',
        'email',
        'password',
        'points',
        'bio',
        'profile_photo',
        'member_number',
        'job_title',
        'company',
        'city',
        'membership_tier',
        'free_posts_used',
        'membership_expires_at',
        'is_verified_member',
        'member_since',
        'business_category',
        'business_website',
        'business_whatsapp',
        'business_description',
    ];

    /**
     * The attributes that should be hidden for serialization.
     *
     * @var list<string>
     */
    protected $hidden = [
        'password',
        'two_factor_secret',
        'two_factor_recovery_codes',
        'remember_token',
    ];

    protected static function booted(): void
    {
        static::creating(function (User $user): void {
            if (empty($user->membership_tier)) {
                $user->membership_tier = MembershipTier::Free;
            }

            if (empty($user->member_since)) {
                $user->member_since = now();
            }
        });

        static::created(function (User $user): void {
            MemberNumberService::assignToUser($user);
        });
    }

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'email_verified_at' => 'datetime',
            'password' => 'hashed',
            'two_factor_confirmed_at' => 'datetime',
            'points' => 'integer',
            'membership_tier' => MembershipTier::class,
            'free_posts_used' => 'integer',
            'membership_expires_at' => 'datetime',
            'is_verified_member' => 'boolean',
            'member_since' => 'datetime',
        ];
    }

    /**
     * @return HasMany<Post, $this>
     */
    public function posts(): HasMany
    {
        return $this->hasMany(Post::class);
    }

    /**
     * @return HasMany<PointLog, $this>
     */
    public function pointLogs(): HasMany
    {
        return $this->hasMany(PointLog::class);
    }

    /**
     * @return HasMany<RedemptionRequest, $this>
     */
    public function redemptionRequests(): HasMany
    {
        return $this->hasMany(RedemptionRequest::class);
    }

    /**
     * @return HasMany<Comment, $this>
     */
    public function comments(): HasMany
    {
        return $this->hasMany(Comment::class);
    }

    /**
     * @return HasMany<CommunityPost, $this>
     */
    public function communityPosts(): HasMany
    {
        return $this->hasMany(CommunityPost::class);
    }

    /**
     * @return BelongsToMany<CommunityGroup, $this>
     */
    public function communityGroups(): BelongsToMany
    {
        return $this->belongsToMany(CommunityGroup::class, 'community_group_user')
            ->withPivot('created_at');
    }

    /**
     * @return BelongsToMany<CommunityPost, $this>
     */
    public function savedCommunityPosts(): BelongsToMany
    {
        return $this->belongsToMany(CommunityPost::class, 'community_post_saves')
            ->withPivot('created_at');
    }

    /**
     * @return BelongsToMany<CommunityEvent, $this>
     */
    public function communityEvents(): BelongsToMany
    {
        return $this->belongsToMany(CommunityEvent::class, 'community_event_user')
            ->withPivot('created_at');
    }

    /**
     * @return BelongsToMany<User, $this>
     */
    public function followers(): BelongsToMany
    {
        return $this->belongsToMany(User::class, 'member_follows', 'following_id', 'follower_id')
            ->withPivot('created_at');
    }

    /**
     * @return BelongsToMany<User, $this>
     */
    public function following(): BelongsToMany
    {
        return $this->belongsToMany(User::class, 'member_follows', 'follower_id', 'following_id')
            ->withPivot('created_at');
    }

    /**
     * @return HasMany<MembershipUpgrade, $this>
     */
    public function membershipUpgrades(): HasMany
    {
        return $this->hasMany(MembershipUpgrade::class);
    }

    public function displayHeadline(): string
    {
        if ($this->job_title && $this->company) {
            return "{$this->job_title} · {$this->company}";
        }

        return $this->job_title ?: ($this->company ?: 'Member Grapadi Circle');
    }
}
