<?php

use App\Http\Controllers\Admin\AdminBannerController;
use App\Http\Controllers\Admin\AdminCommunityEventController;
use App\Http\Controllers\Admin\AdminCommunityGroupController;
use App\Http\Controllers\Admin\AdminCommunityMemberController;
use App\Http\Controllers\Admin\AdminCommunityPostController;
use App\Http\Controllers\Admin\AdminDashboardController;
use App\Http\Controllers\Admin\AdminMembershipUpgradeController;
use App\Http\Controllers\Admin\AdminPostController;
use App\Http\Controllers\Admin\CategoryController;
use App\Http\Controllers\Admin\PointSettingController;
use App\Http\Controllers\Admin\RedemptionItemController;
use App\Http\Controllers\Admin\RedemptionRequestController;
use App\Http\Controllers\Admin\StoreUserController;
use App\Http\Controllers\Admin\TagController;
use App\Http\Controllers\Admin\UserController;
use App\Http\Controllers\Admin\WebSettingController;
use App\Http\Controllers\BannerClickController;
use App\Http\Controllers\CommentController;
use App\Http\Controllers\Community\CommunityEventController;
use App\Http\Controllers\Community\CommunityFeedController;
use App\Http\Controllers\Community\CommunityGroupController;
use App\Http\Controllers\Community\CommunityPostController;
use App\Http\Controllers\Community\CommunityPostInteractionController;
use App\Http\Controllers\Community\KtaController;
use App\Http\Controllers\Community\MemberDirectoryController;
use App\Http\Controllers\Community\MembershipController;
use App\Http\Controllers\DashboardController;
use App\Http\Controllers\LikeController;
use App\Http\Controllers\MediaController;
use App\Http\Controllers\PostController;
use App\Http\Controllers\PublicCategoryController;
use App\Http\Controllers\PublicPostController;
use App\Http\Controllers\PublicTagController;
use App\Http\Controllers\PushSubscriptionController;
use App\Http\Controllers\RedemptionController;
use App\Http\Controllers\SearchController;
use App\Http\Controllers\SitemapController;
use App\Models\User;
use Illuminate\Support\Facades\Route;

// Keep legacy authentication URLs compatible while using the shared homepage modal.
Route::get('/author/login', fn () => redirect()->route('login'))->name('author.login');
Route::get('/community/login', fn () => redirect()->route('login'))->name('community.login');
Route::get('/admin/login', fn () => redirect()->route('login'))->name('admin.login');
Route::get('/author/register', fn () => redirect()->route('register'))->name('author.register');
Route::get('/community/register', fn () => redirect()->route('register'))->name('community.register');

// XML Sitemap
Route::get('/sitemap.xml', [SitemapController::class, 'index'])->name('sitemap');

// Banner click tracking
Route::post('/banners/{banner}/click', BannerClickController::class)->name('banners.click');

// Public pages
Route::get('/', [PublicPostController::class, 'index'])->name('home');
Route::get('/category/{category:slug}', [PublicCategoryController::class, 'show'])->name('category.show');
Route::get('/tag/{tag:slug}', [PublicTagController::class, 'show'])->name('tag.show');
Route::get('/search', [SearchController::class, 'search'])->name('search');

// Push notification subscriptions (no auth required)
Route::post('/push/subscribe', [PushSubscriptionController::class, 'store'])->name('push.subscribe');
Route::post('/push/unsubscribe', [PushSubscriptionController::class, 'destroy'])->name('push.unsubscribe');

// Static pages
Route::get('/tentang-kami', fn () => \Inertia\Inertia::render('public/about'))->name('about');
Route::get('/disclaimer', fn () => \Inertia\Inertia::render('public/disclaimer'))->name('disclaimer');
Route::get('/kerjasama', fn () => \Inertia\Inertia::render('public/partnership'))->name('partnership');

// Community (Grapadi Circle) & Digital KTA
Route::prefix('community')->name('community.')->group(function () {
    Route::get('/', [CommunityFeedController::class, 'index'])->name('index');
    Route::get('/members', [MemberDirectoryController::class, 'index'])->name('members.index');
    Route::get('/members/{user}', [MemberDirectoryController::class, 'show'])->name('members.show');
    Route::get('/groups', [CommunityGroupController::class, 'index'])->name('groups.index');
    Route::get('/groups/{group:slug}', [CommunityGroupController::class, 'show'])->name('groups.show');
    Route::get('/events', [CommunityEventController::class, 'index'])->name('events.index');
    Route::get('/membership', [MembershipController::class, 'index'])->name('membership.index');

    Route::post('/posts/{communityPost}/like', [CommunityPostInteractionController::class, 'toggleLike'])->name('posts.like');

    Route::middleware(['auth', 'role:'.implode('|', array_unique([
        User::COMMUNITY_ROLE,
        ...User::EDITORIAL_ROLES,
    ]))])->group(function () {
        Route::get('/kta', [KtaController::class, 'show'])->name('kta.show');
        Route::post('/kta', [KtaController::class, 'update'])->name('kta.update');
        Route::post('/membership/upgrade', [MembershipController::class, 'store'])->name('membership.upgrade');
        Route::post('/posts', [CommunityPostController::class, 'store'])->name('posts.store');
        Route::delete('/posts/{communityPost}', [CommunityPostController::class, 'destroy'])->name('posts.destroy');
        Route::post('/posts/{communityPost}/save', [CommunityPostInteractionController::class, 'toggleSave'])->name('posts.save');
        Route::post('/posts/{communityPost}/comments', [CommunityPostInteractionController::class, 'storeComment'])->name('posts.comments.store');
        Route::delete('/comments/{comment}', [CommunityPostInteractionController::class, 'destroyComment'])->name('comments.destroy');
        Route::post('/members/{user}/follow', [MemberDirectoryController::class, 'toggleFollow'])->name('members.follow');
        Route::post('/groups/{group:slug}/join', [CommunityGroupController::class, 'toggleJoin'])->name('groups.join');
        Route::post('/events/{event:slug}/rsvp', [CommunityEventController::class, 'toggleRsvp'])->name('events.rsvp');
    });
});

Route::get('/kta/verify/{memberNumber}', [KtaController::class, 'verify'])->name('kta.verify');
Route::get('/kta', fn (): \Illuminate\Http\RedirectResponse => to_route('community.kta.show'));
Route::post('/kta', [KtaController::class, 'update'])->middleware(['auth', 'role:'.implode('|', array_unique([
    User::COMMUNITY_ROLE,
    ...User::EDITORIAL_ROLES,
]))]);
Route::get('/dashboard/membership', fn (): \Illuminate\Http\RedirectResponse => to_route('community.membership.index'))
    ->name('dashboard.membership');

// Legacy redirect: /article/{slug} -> /{slug} (301 for SEO)
Route::get('/article/{slug}', fn (string $slug) => redirect("/{$slug}", 301));

// Like toggle (no auth — session-based)
Route::post('posts/{post:slug}/like', [LikeController::class, 'toggle'])->name('posts.like');

// Comments (guests can post with name/email)
Route::post('posts/{post:slug}/comments', [CommentController::class, 'store'])->name('posts.comments.store');

// Contributor dashboard
Route::get('dashboard', [DashboardController::class, 'index'])
    ->middleware(['auth', 'verified', 'can:access-editorial'])
    ->name('dashboard');

Route::middleware(['auth', 'verified'])->group(function () {
    Route::middleware('can:access-editorial')->group(function () {
        Route::post('media/upload', [MediaController::class, 'store'])->name('media.upload');
        Route::resource('posts', PostController::class);
    });

    // Comment deletion (authenticated users only)
    Route::delete('comments/{comment}', [CommentController::class, 'destroy'])->name('comments.destroy');

    // Redemption routes
    Route::get('redemptions', [RedemptionController::class, 'index'])->name('redemptions.index');
    Route::get('redemptions/history', [RedemptionController::class, 'history'])->name('redemptions.history');
    Route::get('redemptions/{redemptionItem}/create', [RedemptionController::class, 'create'])->name('redemptions.create');
    Route::post('redemptions/{redemptionItem}', [RedemptionController::class, 'store'])->name('redemptions.store');
});

// Admin routes
Route::middleware(['auth', 'verified', 'role:admin'])
    ->prefix('admin')
    ->name('admin.')
    ->group(function () {
        Route::get('/', [AdminDashboardController::class, 'index'])->name('dashboard');
        Route::get('posts', [AdminPostController::class, 'index'])->name('posts.index');
        Route::get('posts/{post:slug}', [AdminPostController::class, 'show'])->name('posts.show');
        Route::get('posts/{post:slug}/edit', [PostController::class, 'edit'])->name('posts.edit');
        Route::put('posts/{post:slug}', [PostController::class, 'update'])->name('posts.update');
        Route::patch('posts/{post:slug}/status', [AdminPostController::class, 'updateStatus'])->name('posts.update-status');
        Route::delete('posts/{post:slug}', [AdminPostController::class, 'destroy'])->name('posts.destroy');

        Route::resource('categories', CategoryController::class)->except(['show']);
        Route::resource('tags', TagController::class)->except(['show']);

        Route::get('users', [UserController::class, 'index'])->name('users.index');
        Route::get('users/create', [StoreUserController::class, 'create'])->name('users.create');
        Route::post('users', [StoreUserController::class, 'store'])->name('users.store');
        Route::get('users/{user}', [UserController::class, 'show'])->name('users.show');
        Route::get('users/{user}/edit', [UserController::class, 'edit'])->name('users.edit');
        Route::put('users/{user}', [UserController::class, 'update'])->name('users.update');
        Route::delete('users/{user}', [UserController::class, 'destroy'])->name('users.destroy');
        Route::patch('users/{user}/role', [UserController::class, 'updateRole'])->name('users.update-role');

        // Settings - Web & Ads (new)
        Route::get('settings/web', [WebSettingController::class, 'index'])->name('settings.web');
        Route::post('settings/web', [WebSettingController::class, 'update'])->name('settings.web.update');
        Route::delete('settings/web/logo/delete', [WebSettingController::class, 'destroyLogo'])->name('settings.web.logo.delete');
        Route::delete('settings/web/favicon/delete', [WebSettingController::class, 'destroyFavicon'])->name('settings.web.favicon.delete');

        // Settings - Point System
        Route::get('settings/points', [PointSettingController::class, 'index'])->name('settings.points');
        Route::post('settings/points', [PointSettingController::class, 'update'])->name('settings.points.update');

        // Settings - Legacy (deprecated, redirect to new)
        Route::get('settings', function () {
            return redirect()->route('admin.settings.web');
        });

        // Banner management
        Route::resource('banners', AdminBannerController::class)->except(['show']);

        // Redemption items CRUD
        Route::resource('redemption-items', RedemptionItemController::class)->except(['show']);

        // Redemption requests management
        Route::get('redemption-requests', [RedemptionRequestController::class, 'index'])->name('redemption-requests.index');
        Route::get('redemption-requests/{redemptionRequest}', [RedemptionRequestController::class, 'show'])->name('redemption-requests.show');
        Route::patch('redemption-requests/{redemptionRequest}/status', [RedemptionRequestController::class, 'updateStatus'])->name('redemption-requests.update-status');

        // Community management
        Route::prefix('community')->name('community.')->group(function () {
            Route::get('members', [AdminCommunityMemberController::class, 'index'])->name('members.index');
            Route::patch('members/{user}', [AdminCommunityMemberController::class, 'update'])->name('members.update');
            Route::get('upgrades', [AdminMembershipUpgradeController::class, 'index'])->name('upgrades.index');
            Route::patch('upgrades/{membershipUpgrade}/approve', [AdminMembershipUpgradeController::class, 'approve'])->name('upgrades.approve');
            Route::patch('upgrades/{membershipUpgrade}/reject', [AdminMembershipUpgradeController::class, 'reject'])->name('upgrades.reject');
            Route::resource('groups', AdminCommunityGroupController::class)->except(['show']);
            Route::resource('events', AdminCommunityEventController::class)->except(['show']);
            Route::get('posts', [AdminCommunityPostController::class, 'index'])->name('posts.index');
            Route::patch('posts/{communityPost}/pin', [AdminCommunityPostController::class, 'togglePin'])->name('posts.pin');
            Route::patch('posts/{communityPost}/hide', [AdminCommunityPostController::class, 'toggleHidden'])->name('posts.hide');
            Route::delete('posts/{communityPost}', [AdminCommunityPostController::class, 'destroy'])->name('posts.destroy');
        });
    });

require __DIR__.'/settings.php';

// Fallback route: Article show (must be last to avoid conflicts with other routes)
Route::get('/{post:slug}', [PublicPostController::class, 'show'])->name('article.show');
