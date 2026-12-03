<?php

namespace Database\Factories;

use App\Models\CommunityEvent;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<CommunityEvent>
 */
class CommunityEventFactory extends Factory
{
    public function definition(): array
    {
        $startsAt = fake()->dateTimeBetween('+2 days', '+30 days');

        return [
            'title' => fake()->sentence(3),
            'description' => fake()->paragraph(),
            'event_type' => fake()->randomElement(['Online', 'Webinar', 'Offline', 'Hybrid']),
            'location_or_link' => 'Zoom Meeting · 19.30 WIB',
            'starts_at' => $startsAt,
            'ends_at' => null,
            'is_published' => true,
        ];
    }
}
