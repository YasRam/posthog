<?php

use App\Http\Controllers\ArticleController;
use App\Http\Controllers\BreakThingsController;
use App\Http\Controllers\CheckoutController;
use App\Http\Controllers\FeaturesController;
use App\Http\Controllers\MonitoringController;
use App\Http\Controllers\ProfileController;
use Illuminate\Foundation\Application;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

Route::get('/', function () {
    return Inertia::render('Welcome', [
        'canLogin' => Route::has('login'),
        'canRegister' => Route::has('register'),
        'laravelVersion' => Application::VERSION,
        'phpVersion' => PHP_VERSION,
    ]);
});

Route::get('/dashboard', function () {
    return Inertia::render('Dashboard');
})->middleware(['auth', 'verified'])->name('dashboard');

Route::middleware('auth')->group(function () {
    Route::get('/profile', [ProfileController::class, 'edit'])->name('profile.edit');
    Route::patch('/profile', [ProfileController::class, 'update'])->name('profile.update');
    Route::delete('/profile', [ProfileController::class, 'destroy'])->name('profile.destroy');

    Route::get('/features', [FeaturesController::class, 'index'])->name('features');
    Route::get('/article', [ArticleController::class, 'index'])->name('article');
    Route::get('/checkout', [CheckoutController::class, 'index'])->name('checkout');
    Route::get('/break', [BreakThingsController::class, 'index'])->name('break');
    Route::get('/monitoring', [MonitoringController::class, 'index'])->name('monitoring');
});

require __DIR__.'/auth.php';
