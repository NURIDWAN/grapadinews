<?php

namespace Database\Seeders;

use App\Enums\CommunityPostType;
use App\Enums\MembershipTier;
use App\Enums\OpportunityCategory;
use App\Models\CommunityEvent;
use App\Models\CommunityGroup;
use App\Models\CommunityPost;
use App\Models\User;
use App\Services\MemberNumberService;
use Illuminate\Database\Seeder;

class CommunitySeeder extends Seeder
{
    public function run(): void
    {
        User::query()->whereNull('member_number')->each(function (User $user): void {
            MemberNumberService::assignToUser($user);
        });

        $admin = User::query()->first();

        $groupsData = [
            [
                'name' => 'Business Growth',
                'slug' => 'business-growth',
                'description' => 'Diskusi strategi pertumbuhan bisnis, ekspansi pasar, dan kolaborasi antar pelaku usaha.',
                'accent_color' => '#2b3b4c',
            ],
            [
                'name' => 'Property & Investment',
                'slug' => 'property-investment',
                'description' => 'Analisis properti komersial, investasi sektor riil, dan manajemen portofolio aset.',
                'accent_color' => '#473523',
            ],
            [
                'name' => 'Startup & Partnership',
                'slug' => 'startup-partnership',
                'description' => 'Ruang temu founder, distributor, dan mitra strategis untuk kolaborasi bisnis.',
                'accent_color' => '#234237',
            ],
        ];

        $groups = [];
        foreach ($groupsData as $data) {
            $groups[$data['slug']] = CommunityGroup::firstOrCreate(
                ['slug' => $data['slug']],
                [
                    ...$data,
                    'is_active' => true,
                    'created_by' => $admin?->id,
                ],
            );
        }

        $eventsData = [
            [
                'title' => 'Business Networking Night',
                'slug' => 'business-networking-night',
                'description' => 'Sesi networking terbuka bagi member Grapadi Circle untuk memperluas relasi bisnis dan peluang kolaborasi.',
                'event_type' => 'Online',
                'location_or_link' => 'Online · 19.30 WIB',
                'starts_at' => now()->addDays(5)->setTime(19, 30),
            ],
            [
                'title' => 'Property Investment Clinic',
                'slug' => 'property-investment-clinic',
                'description' => 'Bedah studi kasus valuasi properti komersial, cash flow, dan exit strategy bersama praktisi.',
                'event_type' => 'Webinar',
                'location_or_link' => 'Webinar · 15.00 WIB',
                'starts_at' => now()->addDays(11)->setTime(15, 0),
            ],
            [
                'title' => 'Founder Roundtable',
                'slug' => 'founder-roundtable',
                'description' => 'Diskusi meja bundar khusus founder dan pemilik bisnis membahas tantangan operasional 2026.',
                'event_type' => 'Online',
                'location_or_link' => 'Online · 10.00 WIB',
                'starts_at' => now()->addDays(19)->setTime(10, 0),
            ],
        ];

        foreach ($eventsData as $event) {
            CommunityEvent::firstOrCreate(
                ['slug' => $event['slug']],
                [
                    ...$event,
                    'is_published' => true,
                    'created_by' => $admin?->id,
                ],
            );
        }

        if (CommunityPost::count() === 0 && $admin) {
            $admin->update([
                'job_title' => $admin->job_title ?? 'Founder',
                'company' => $admin->company ?? 'Grapadi International',
                'city' => $admin->city ?? 'Jakarta',
                'membership_tier' => MembershipTier::Founding,
                'is_verified_member' => true,
            ]);

            CommunityPost::create([
                'user_id' => $admin->id,
                'community_group_id' => $groups['business-growth']->id,
                'type' => CommunityPostType::General,
                'body' => "Dalam bisnis, network bukan sekadar banyak kenalan. Yang lebih penting adalah kualitas hubungan, kepercayaan, dan kemampuan menciptakan nilai bersama.\n\nMenurut saya, kolaborasi yang baik selalu dimulai dari memahami kebutuhan masing-masing pihak. Bukan langsung menawarkan produk atau meminta sesuatu.",
                'tags' => ['BusinessInsight', 'Networking', 'GrapadiCircle'],
                'is_pinned' => true,
            ]);

            CommunityPost::create([
                'user_id' => $admin->id,
                'community_group_id' => $groups['property-investment']->id,
                'type' => CommunityPostType::Opportunity,
                'opportunity_category' => OpportunityCategory::Property,
                'title' => 'Kolaborasi pemasaran aset komersial',
                'body' => 'Terbuka untuk mitra agen atau investor properti komersial area Jabodetabek untuk kolaborasi pemasaran dan skema kerja sama jangka panjang.',
                'tags' => ['BusinessOpportunity', 'Property', 'Partnership'],
            ]);
        }
    }
}
