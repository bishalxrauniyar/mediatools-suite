<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;

/*
|--------------------------------------------------------------------------
| API Routes
|--------------------------------------------------------------------------
*/

Route::middleware('auth:sanctum')->get('/user', function (Request $request) {
    return $request->user();
});

// Single generic controller for all tools
Route::post('/{tool}', [App\Http\Controllers\API\GenericToolController::class, 'process']);

// Multi-file tools
Route::post('/{tool}/multi', [App\Http\Controllers\API\GenericToolController::class, 'processMulti']);

// Specific PDF signature endpoint (kept for backward compatibility)
Route::post('/pdf/sign', [App\Http\Controllers\API\PDFSignatureController::class, 'sign']);
