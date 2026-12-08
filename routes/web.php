<?php

use Illuminate\Support\Facades\Route;

Route::get('/', function () {
    return view('welcome');
});

// Serve React app for all non-API routes
Route::get('/{any}', function () {
    return view('welcome');
})->where('any', '.*');
