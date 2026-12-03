<?php

namespace App\Models;

use App\Enums\CommunityPostType;
use App\Enums\OpportunityCategory;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;

class CommunityPost extends Model
{
    use HasFactory;

    protected $fillable = [
        'user_id',
        'community_group_id',
        'type',
        'opportunity_category',
        'title',
        'body',
        'image',
        'tags',
        'is_pinned',
        'is_hidden',
    ];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'type' => CommunityPostType::class,
            'opportunity_category' => OpportunityCategory::class,
            'tags' => 'array',
            'is_pinned' => 'boolean',
            'is_hidden' => 'boolean',
        ];
    }

    /**
     * @return BelongsTo<User, $this>
     */
    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    /**
     * @return BelongsTo<CommunityGroup, $this>
     */
    public function group(): BelongsTo
    {
        return $this->belongsTo(CommunityGroup::class, 'community_group_id');
    }

    /**
     * @return BelongsToMany<User, $this>
     */
    public function likes(): BelongsToMany
    {
        return $this->belongsToMany(User::class, 'community_post_likes')
            ->withPivot('created_at');
    }

    /**
     * @return HasMany<CommunityPostComment, $this>
     */
    public function comments(): HasMany
    {
        return $this->hasMany(CommunityPostComment::class);
    }

    /**
     * @return BelongsToMany<User, $this>
     */
    public function saves(): BelongsToMany
    {
        return $this->belongsToMany(User::class, 'community_post_saves')
            ->withPivot('created_at');
    }

    /**
     * @param  Builder<CommunityPost>  $query
     * @return Builder<CommunityPost>
     */
    public function scopeVisible(Builder $query): Builder
    {
        return $query->where('is_hidden', false);
    }

    /**
     * @param  Builder<CommunityPost>  $query
     * @return Builder<CommunityPost>
     */
    public function scopeOpportunities(Builder $query): Builder
    {
        return $query->where('type', CommunityPostType::Opportunity);
    }
}
