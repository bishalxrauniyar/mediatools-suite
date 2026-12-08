<?php

use Illuminate\Http\Request;
use Illuminate\Support\FacadesRoute;

/*
|--------------------------------------------------------------------------
| API Routes
|--------------------------------------------------------------------------
|
| Here is where you can register API routes for your application. These
| routes are loaded by the RouteServiceProvider and all of them will
| be assigned to the "api" middleware group. Make something great!
|
*/

Route::middleware('auth:sanctum')->get('/user', function (Request $request) {
    return $request->user();
});

// PDF Tools API
Route::post('/pdf/sign', [App\Http\Controllers\API\PDFSignatureController::class, 'sign']);
Route::post('/pdf/merge', [App\Http\Controllers\API\PDFMergerController::class, 'merge']);
Route::post('/pdf/split', [App\Http\Controllers\API\PDFSplitterController::class, 'split']);
Route::post('/pdf/compress', [App\Http\Controllers\API\PDFCompressorController::class, 'compress']);
Route::post('/pdf/convert', [App\Http\Controllers\API\PDFConverterController::class, 'convert']);
Route::post('/pdf/rotate', [App\Http\Controllers\API\PDFRotatorController::class, 'rotate']);
Route::post('/pdf/watermark', [App\Http\Controllers\API\PDFWatermarkController::class, 'addWatermark']);
Route::post('/pdf/watermark-remover', [App\Http\Controllers\API\PDFWatermarkRemoverController::class, 'removeWatermark']);
Route::post('/pdf/page-manager', [App\Http\Controllers\API\PDFPageManagerController::class, 'manage']);
Route::post('/pdf/extractor', [App\Http\Controllers\API\PDFExtractorController::class, 'extract']);

// Image Tools API
Route::post('/image/resize', [App\Http\Controllers\API\ImageResizerController::class, 'resize']);
Route::post('/image/convert', [App\Http\Controllers\API\ImageConverterController::class, 'convert']);
Route::post('/image/compress', [App\Http\Controllers\API\ImageCompressorController::class, 'compress']);
Route::post('/image/crop', [App\Http\Controllers\API\ImageCropperController::class, 'crop']);
Route::post('/image/rotate', [App\Http\Controllers\API\ImageRotatorController::class, 'rotate']);
Route::post('/image/watermark', [App\Http\Controllers\API\ImageWatermarkController::class, 'addWatermark']);
Route::post('/image/watermark-remover', [App\Http\Controllers\API\ImageWatermarkRemoverController::class, 'removeWatermark']);
Route::post('/image/background-remover', [App\Http\Controllers\API\BackgroundRemoverController::class, 'removeBackground']);
Route::post('/image/enhancer', [App\Http\Controllers\API\ImageEnhancerController::class, 'enhance']);
Route::post('/image/format-converter', [App\Http\Controllers\API\ImageFormatConverterController::class, 'convertFormat']);
Route::post('/image/resize-preset', [App\Http\Controllers\API\ImageResizePresetController::class, 'resizePreset']);

// Video Tools API
Route::post('/video/convert', [App\Http\Controllers\API\VideoConverterController::class, 'convert']);
Route::post('/video/compress', [App\Http\Controllers\API\VideoCompressorController::class, 'compress']);
Route::post('/video/trim', [App\Http\Controllers\API\VideoTrimmerController::class, 'trim']);
Route::post('/video/merge', [App\Http\Controllers\API\VideoMergerController::class, 'merge']);
Route::post('/video/rotate', [App\Http\Controllers\API\VideoRotatorController::class, 'rotate']);
Route::post('/video/watermark-remover', [App\Http\Controllers\API\VideoWatermarkRemoverController::class, 'removeWatermark']);
Route::post('/video/editor', [App\Http\Controllers\API\VideoEditorController::class, 'edit']);
Route::post('/video/gif-maker', [App\Http\Controllers\API\GIFMakerController::class, 'makeGIF']);

// Audio Tools API
Route::post('/audio/convert', [App\Http\Controllers\API\AudioConverterController::class, 'convert']);
Route::post('/audio/compress', [App\Http\Controllers\API\AudioCompressorController::class, 'compress']);
Route::post('/audio/cutter', [App\Http\Controllers\API\AudioCutterController::class, 'cut']);
Route::post('/audio/merge', [App\Http\Controllers\API\AudioMergerController::class, 'merge']);
Route::post('/audio/normalize', [App\Http\Controllers\API\AudioNormalizerController::class, 'normalize']);
Route::post('/audio/editor', [App\Http\Controllers\API\AudioEditorController::class, 'edit']);
Route::post('/audio/format-converter', [App\Http\Controllers\API\AudioFormatConverterController::class, 'convertFormat']);