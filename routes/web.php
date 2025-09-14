<?php

use App\Http\Controllers\HomeController;
use Illuminate\Support\Facades\Route;

Route::middleware(['auth', 'verified'])->group(function () {
    Route::get('/', [HomeController::class, 'home'])->name('dashboard');

    Route::get('/user/{user}', function () {

    })->name('chat.user');

    Route::get('/group/{group}', function () {

    })->name('chat.group');
});

//Route::middleware(['auth', 'verified'])->group(function () {
//    Route::get('dashboard', function () {
//        return Inertia::render('dashboard');
//    })->name('dashboard');
//});

require __DIR__.'/settings.php';
require __DIR__.'/auth.php';
