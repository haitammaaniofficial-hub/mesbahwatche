<?php

use App\Http\Controllers\Api;
use App\Http\Controllers\Api\Admin;
use Illuminate\Support\Facades\Route;

/*
|--------------------------------------------------------------------------
| Storefront API  (/api/v1)
|--------------------------------------------------------------------------
*/
Route::prefix('v1')->group(function () {
    // Catalogue
    Route::get('home', Api\HomeController::class);
    Route::get('settings', [Api\ContentController::class, 'settings']);
    Route::get('products', [Api\ProductController::class, 'index']);
    Route::get('products/by-ids', [Api\ProductController::class, 'byIds']);
    Route::get('products/{slug}', [Api\ProductController::class, 'show']);
    Route::get('products/{slug}/related', [Api\ProductController::class, 'related']);
    Route::get('products/{slug}/complementary', [Api\ProductController::class, 'complementary']);
    Route::get('products/{slug}/reviews', [Api\ReviewController::class, 'index']);
    Route::post('products/{slug}/reviews', [Api\ReviewController::class, 'store'])->middleware('throttle:forms');
    Route::get('search/suggest', [Api\CatalogController::class, 'suggest'])->middleware('throttle:search');
    Route::get('categories', [Api\CatalogController::class, 'categories']);
    Route::get('categories/{slug}', [Api\CatalogController::class, 'category']);
    Route::get('collections', [Api\CatalogController::class, 'collections']);
    Route::get('collections/{slug}', [Api\CatalogController::class, 'collection']);
    Route::get('brands', [Api\CatalogController::class, 'brands']);

    // Content
    Route::get('pages/{slug}', [Api\ContentController::class, 'page']);
    Route::get('faqs', [Api\ContentController::class, 'faqs']);
    Route::post('newsletter', [Api\ContentController::class, 'newsletter'])->middleware('throttle:forms');
    Route::post('contact', [Api\ContentController::class, 'contact'])->middleware('throttle:forms');

    // Cart (guest token via X-Cart-Token header, or authenticated user)
    Route::get('cart', [Api\CartController::class, 'show']);
    Route::post('cart/items', [Api\CartController::class, 'store'])->middleware('throttle:cart');
    Route::patch('cart/items/{item}', [Api\CartController::class, 'update'])->middleware('throttle:cart');
    Route::delete('cart/items/{item}', [Api\CartController::class, 'destroy'])->middleware('throttle:cart');
    Route::post('cart/coupon', [Api\CartController::class, 'applyCoupon'])->middleware('throttle:coupon');
    Route::delete('cart/coupon', [Api\CartController::class, 'removeCoupon']);

    // Checkout (guest or authenticated)
    Route::get('checkout/options', [Api\CheckoutController::class, 'options']);
    Route::post('checkout', [Api\CheckoutController::class, 'store'])->middleware('throttle:checkout');
    Route::get('orders/{number}', [Api\OrderController::class, 'show']);

    // Authentication
    Route::middleware('throttle:auth')->group(function () {
        Route::post('auth/register', [Api\AuthController::class, 'register']);
        Route::post('auth/login', [Api\AuthController::class, 'login']);
        Route::post('auth/forgot-password', [Api\AuthController::class, 'forgotPassword']);
        Route::post('auth/reset-password', [Api\AuthController::class, 'resetPassword']);
    });

    Route::middleware(['auth:sanctum', 'active'])->group(function () {
        Route::post('auth/logout', [Api\AuthController::class, 'logout']);
        Route::get('auth/me', [Api\AuthController::class, 'me']);
        Route::put('auth/profile', [Api\AuthController::class, 'updateProfile']);
        Route::put('auth/password', [Api\AuthController::class, 'updatePassword']);

        Route::get('account/orders', [Api\OrderController::class, 'index']);
        Route::apiResource('account/addresses', Api\AddressController::class)->except('show')->parameters(['addresses' => 'address']);
        Route::get('account/wishlist', [Api\WishlistController::class, 'index']);
        Route::post('account/wishlist', [Api\WishlistController::class, 'store']);
        Route::delete('account/wishlist/{product}', [Api\WishlistController::class, 'destroy']);
    });

    /*
    |----------------------------------------------------------------------
    | Back-office API  (/api/v1/admin) — admin-scoped tokens only
    |----------------------------------------------------------------------
    */
    Route::post('admin/auth/login', [Api\AuthController::class, 'adminLogin'])->middleware('throttle:auth');

    Route::prefix('admin')->name('admin.')->middleware(['auth:sanctum', 'active', 'backoffice'])->group(function () {
        Route::get('dashboard', Admin\DashboardController::class)->name('dashboard');

        Route::apiResource('products', Admin\ProductController::class);
        Route::post('products/{product}/images', [Admin\ProductController::class, 'uploadImages'])->name('products.images.store');
        Route::put('products/{product}/images/order', [Admin\ProductController::class, 'reorderImages'])->name('products.images.reorder');
        Route::patch('products/{product}/images/{image}', [Admin\ProductController::class, 'updateImage'])->name('products.images.update');
        Route::delete('products/{product}/images/{image}', [Admin\ProductController::class, 'destroyImage'])->name('products.images.destroy');

        Route::get('inventory', [Admin\InventoryController::class, 'index'])->name('inventory.index');
        Route::patch('inventory/{variant}', [Admin\InventoryController::class, 'update'])->name('inventory.update');

        Route::apiResource('categories', Admin\CategoryController::class);
        Route::apiResource('brands', Admin\BrandController::class);
        Route::apiResource('collections', Admin\CollectionController::class);
        Route::apiResource('coupons', Admin\CouponController::class);
        Route::apiResource('banners', Admin\BannerController::class);
        Route::apiResource('pages', Admin\PageController::class);
        Route::apiResource('faqs', Admin\FaqController::class);
        Route::apiResource('shipping-methods', Admin\ShippingMethodController::class);

        Route::get('orders/export', [Admin\OrderController::class, 'export'])->name('orders.export');
        Route::get('orders', [Admin\OrderController::class, 'index'])->name('orders.index');
        Route::get('orders/{order}', [Admin\OrderController::class, 'show'])->name('orders.show');
        Route::patch('orders/{order}', [Admin\OrderController::class, 'update'])->name('orders.update');
        Route::post('orders/{order}/status', [Admin\OrderController::class, 'updateStatus'])->name('orders.status');
        Route::get('orders/{order}/invoice', [Admin\OrderController::class, 'invoice'])->name('orders.invoice');

        Route::get('customers', [Admin\CustomerController::class, 'index'])->name('customers.index');
        Route::get('customers/{customer}', [Admin\CustomerController::class, 'show'])->name('customers.show');
        Route::patch('customers/{customer}', [Admin\CustomerController::class, 'update'])->name('customers.update');

        Route::get('reviews', [Admin\ReviewController::class, 'index'])->name('reviews.index');
        Route::patch('reviews/{review}', [Admin\ReviewController::class, 'update'])->name('reviews.update');
        Route::delete('reviews/{review}', [Admin\ReviewController::class, 'destroy'])->name('reviews.destroy');

        Route::get('messages', [Admin\MessageController::class, 'index'])->name('messages.index');
        Route::patch('messages/{message}', [Admin\MessageController::class, 'markRead'])->name('messages.read');
        Route::delete('messages/{message}', [Admin\MessageController::class, 'destroy'])->name('messages.destroy');
        Route::get('subscribers', [Admin\MessageController::class, 'subscribers'])->name('subscribers.index');

        Route::post('uploads', Admin\UploadController::class)->name('uploads.store');

        Route::middleware('backoffice:admin')->group(function () {
            Route::get('settings', [Admin\SettingController::class, 'index'])->name('settings.index');
            Route::put('settings', [Admin\SettingController::class, 'update'])->name('settings.update');
        });
    });
});
