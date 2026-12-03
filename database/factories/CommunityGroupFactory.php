<?php

namespace Database\Factories;

use App\Models\CommunityGroup;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<CommunityGroup>
 */
class CommunityGroupFactory extends Factory
{
    public function definition(): array
    {
        return [
            'name' => fake()->unique()->words(2, true),
            'description' => fake()->sentence(),
            'accent_color' => fake()->randomElement(['#2b3b4c', '#473523', '#234237', '#3b2e4a']),
            'is_active' => true,
        ];
    }
}
