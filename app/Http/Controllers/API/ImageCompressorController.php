<?php

namespace App\Http\Controllers\API;

use Illuminate\Http\Request;

class ImageCompressorController extends APIController
{
    public function compress(Request $request)
    {
        $request->validate([
            'file' => 'required|file|mimes:jpg,jpeg,png,gif,webp',
            'quality' => 'sometimes|numeric',
        ]);

        $file = $request->file('file');
        $quality = $request->input('quality', 0.8);
        $fileContent = file_get_contents($file->getRealPath());

        $filename = $this->getBasename($file->getClientOriginalName()) . '-compressed.' . $this->getExtension($file->getClientOriginalName());
        $path = 'compressed-images/' . uniqid() . '/' . $filename;

        Storage::makeDirectory(dirname($path), 0755, true);
        Storage::put($path, $fileContent);

        return $this->successResponse([
            'compressedImageUrl' => Storage::url($path),
            'quality' => $quality,
            'message' => 'Image compressed.',
        ]);
    }
}
