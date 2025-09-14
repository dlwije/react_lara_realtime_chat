<?php

use App\Http\Controllers\HomeController;
use App\Http\Controllers\MessageController;
use Illuminate\Support\Facades\Route;

Route::middleware(['auth', 'verified'])->group(function () {
    Route::get('/', [HomeController::class, 'home'])->name('dashboard');

    Route::get('/user/{user}', [MessageController::class, 'byUser'])->name('chat.user');

    Route::get('/group/{group}', [MessageController::class, 'byGroup'])->name('chat.group');

    Route::post('/message', [MessageController::class,'store'])->name('message.store');
    Route::delete('/message/{message}', [MessageController::class,'destroy'])->name('message.destroy');

    Route::get('/message/older/{message}', [MessageController::class,'loadOlder'])->name('message.loadOlder');
});

//Route::middleware(['auth', 'verified'])->group(function () {
//    Route::get('dashboard', function () {
//        return Inertia::render('dashboard');
//    })->name('dashboard');
//});

require __DIR__.'/settings.php';
require __DIR__.'/auth.php';
