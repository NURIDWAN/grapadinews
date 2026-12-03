<?php

namespace Database\Factories;

use App\Enums\CommunityPostType;
use App\Models\CommunityPost;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<CommunityPost>
 */
class CommunityPostFactory extends Factory
{
    public function definition(): array
    {
        return [
            'user_id' => User::factory(),
            'community_group_id' => null,
            'type' => CommunityPostType::General,
            'opportunity_category' => null,
            'title' => null,
            'body' => fake()->paragraphs(2, true),
            'image' => null,
            'tags' => ['BusinessInsight', 'GrapadiCircle'],
            'is_pinned' => false,
            'is_hidden' => false,
        ];
    }

    public function opportunity(string $category = 'partnership'): static
    {
        return $this->state(fn (array $attributes) => [
            'type' => CommunityPostType::Opportunity,
            'opportunity_category' => $category,
            'title' => fake()->sentence(5),
            'tags' => ['BusinessOpportunity', 'Partnership'],
        ]);
    }
}
