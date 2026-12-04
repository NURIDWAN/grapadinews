<?php

use App\Models\Category;
use App\Models\CommunityPost;
use App\Models\Post;
use App\Models\User;
use Database\Seeders\RolesAndPermissionsSeeder;

it('loads the homepage successfully', function () {
    Post::factory()->published()->count(3)->create();

    $response = $this->get('/');

    $response->assertOk()
        ->assertInertia(fn ($page) => $page
            ->where('viewerProfile', null)
            ->has('communityPosts', 0)
        );
});

it('previews the four newest visible community posts on the homepage', function () {
    $member = User::factory()->create(['name' => 'Anggota Grapadi']);
    $older = CommunityPost::factory()->for($member)->count(4)->create([
        'created_at' => now()->subDay(),
    ]);
    $post = CommunityPost::factory()->for($member)->create([
        'title' => 'Peluang baru',
        'body' => '<p>Temukan <strong>mitra</strong> &amp; peluang.</p><p>Mari berdiskusi.</p>',
        'image' => 'community/peluang.jpg',
    ]);
    $post->likes()->attach($member);
    $post->comments()->create(['user_id' => $member->id, 'body' => 'Tertarik untuk bergabung.']);
    CommunityPost::factory()->for($member)->create(['is_hidden' => true]);

    $this->get(route('home'))
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->has('communityPosts', 4)
            ->has('communityPosts.0', fn ($preview) => $preview
                ->where('id', $post->id)
                ->where('title', 'Peluang baru')
                ->where('excerpt', 'Temukan mitra & peluang. Mari berdiskusi.')
                ->where('image_url', asset('storage/community/peluang.jpg'))
                ->where('likes_count', 1)
                ->where('comments_count', 1)
                ->where('author.id', $member->id)
                ->where('author.name', 'Anggota Grapadi')
                ->missing('body')
                ->missing('author.email')
                ->etc()
            )
            ->where('communityPosts.1.id', $older[3]->id)
            ->where('communityPosts.2.id', $older[2]->id)
            ->where('communityPosts.3.id', $older[1]->id)
        );

    $post->update(['is_hidden' => true]);

    $this->get(route('home'))
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->has('communityPosts', 4)
            ->where('communityPosts.0.id', $older[3]->id)
        );
});

it('shares writing dashboard access on the public homepage according to the account role', function () {
    $this->seed(RolesAndPermissionsSeeder::class);
    $member = User::factory()->create();
    $writer = User::factory()->create()->assignRole('contributor');

    $this->actingAs($member)->get(route('home'))
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->component('public/home')
            ->where('auth.user.can_access_editorial', false)
        );

    $this->actingAs($writer)->get(route('home'))
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->component('public/home')
            ->where('auth.user.can_access_editorial', true)
        );
});

it('shows the same profile card counts in public news and in the community feed', function () {
    $member = User::factory()->create([
        'job_title' => 'Konsultan',
        'company' => 'Grapadi',
    ]);
    $follower = User::factory()->create();
    $followedMember = User::factory()->create();
    $member->followers()->attach($follower);
    $member->following()->attach($followedMember);

    CommunityPost::factory()->for($member)->count(2)->create();
    CommunityPost::factory()->for($member)->create(['is_hidden' => true]);

    $this->actingAs($member);

    foreach (['home', 'community.index'] as $routeName) {
        $this->get(route($routeName))
            ->assertOk()
            ->assertInertia(fn ($page) => $page
                ->where('viewerProfile.id', $member->id)
                ->where('viewerProfile.headline', 'Konsultan · Grapadi')
                ->where('viewerProfile.member_number', $member->member_number)
                ->where('viewerProfile.followers_count', 1)
                ->where('viewerProfile.following_count', 1)
                ->where('viewerProfile.posts_count', 2)
            );
    }
});

it('loads the article detail page for a published post', function () {
    $post = Post::factory()->published()->create();

    $response = $this->get("/{$post->slug}");

    $response->assertOk();
});

it('returns 404 for a draft post', function () {
    $post = Post::factory()->create();

    $response = $this->get("/{$post->slug}");

    $response->assertNotFound();
});

it('increments the view count on article detail', function () {
    $post = Post::factory()->published()->create(['view_count' => 0]);

    $this->get("/{$post->slug}");

    expect($post->fresh()->view_count)->toBe(1);
});

it('redirects legacy article URL to new format', function () {
    $post = Post::factory()->published()->create();

    $response = $this->get("/article/{$post->slug}");

    $response->assertRedirect("/{$post->slug}");
});

it('loads the category page successfully', function () {
    $category = Category::factory()->create();
    Post::factory()->published()->create(['category_id' => $category->id]);

    $response = $this->get("/category/{$category->slug}");

    $response->assertOk();
});

it('shows only published posts on the category page', function () {
    $category = Category::factory()->create();
    Post::factory()->published()->create(['category_id' => $category->id, 'title' => 'Published Article']);
    Post::factory()->create(['category_id' => $category->id, 'title' => 'Draft Article']);

    $response = $this->get("/category/{$category->slug}");

    $response->assertOk();
    $response->assertSee('Published Article');
    $response->assertDontSee('Draft Article');
});
