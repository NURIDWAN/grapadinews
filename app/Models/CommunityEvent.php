<?php

namespace App\Models;

use App\Concerns\HasSlug;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;

class CommunityEvent extends Model
{
    use HasFactory, HasSlug;

    protected string $slugSource = 'title';

    protected $fillable = [
        'title',
        'slug',
        'description',
        'event_type',
        'location_or_link',
        'starts_at',
        'ends_at',
        'is_published',
        'created_by',
    ];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'starts_at' => 'datetime',
            'ends_at' => 'datetime',
            'is_published' => 'boolean',
        ];
    }

    /**
     * @return BelongsTo<User, $this>
     */
    public function creator(): BelongsTo
    {
        return $this->belongsTo(User::class, 'created_by');
    }

    /**
     * @return BelongsToMany<User, $this>
     */
    public function attendees(): BelongsToMany
    {
        return $this->belongsToMany(User::class, 'community_event_user')
            ->withPivot('created_at');
    }

    /**
     * @param  Builder<CommunityEvent>  $query
     * @return Builder<CommunityEvent>
     */
    public function scopePublished(Builder $query): Builder
    {
        return $query->where('is_published', true);
    }

    /**
     * @param  Builder<CommunityEvent>  $query
     * @return Builder<CommunityEvent>
     */
    public function scopeUpcoming(Builder $query): Builder
    {
        return $query->where('starts_at', '>=', now()->startOfDay())
            ->orderBy('starts_at');
    }

    public function getRouteKeyName(): string
    {
        return 'slug';
    }
}
