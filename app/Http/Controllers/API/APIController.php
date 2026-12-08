<?php

namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\ValidationException;

abstract class APIController extends Controller
{
    protected function successResponse(array $data, int $code = 200): JsonResponse
    {
        return response()->json(['success' => true, 'data' => $data], $code);
    }

    protected function errorResponse(string $message, int $code = 400, array $errors = []): JsonResponse
    {
        return response()->json(['success' => false, 'message' => $message, 'errors' => $errors], $code);
    }

    protected function storeUploadedFile(Request $request, string $field, string $directory): string
    {
        $file = $request->file($field);
        $filename = uniqid() . '_' . $file->getClientOriginalName();
        $path = $directory . '/' . $filename;
        Storage::put($path, file_get_contents($file->getRealPath()));
        return $path;
    }

    protected function getExtension(string $filename): string
    {
        return pathinfo($filename, PATHINFO_EXTENSION);
    }

    protected function getBasename(string $filename): string
    {
        return pathinfo($filename, PATHINFO_FILENAME);
    }
}
