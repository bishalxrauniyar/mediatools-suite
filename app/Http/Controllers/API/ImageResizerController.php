<?php

namespace App\Http\Controllers\API;

use Illuminate\Http\Request;

class ImageResizerController extends APIController
{
    public function resize(Request $request)
    {
        $request->validate([
            'file' => 'required|file|mimes:jpg,jpeg,png,gif,webp',
            'width' => 'sometimes|integer',
            'height' => 'sometimes|integer',
        ]);

        $file = $request->file('file');
        $fileContent = file_get_contents($file->getRealPath());

        $filename = $this->getBasename($file->getClientOriginalName()) . '-resized.' . $this->getExtension($file->getClientOriginalName());
        $path = 'resized-images/' . uniqid() . '/' . $filename;

        Storage::makeDirectory(dirname($path), 0755, true);
        Storage::put($path, $fileContent);

        return $this->successResponse([
            'resizedImageUrl' => Storage::url($path),
            'message' => 'Image resized.',
        ]);
    }
}
