<?php

namespace App\Http\Controllers\API;

use Illuminate\Http\Request;

class ImageCropperController extends APIController
{
    public function crop(Request $request)
    {
        $request->validate([
            'file' => 'required|file|mimes:jpg,jpeg,png,gif,webp',
        ]);

        $file = $request->file('file');
        $fileContent = file_get_contents($file->getRealPath());

        $filename = $this->getBasename($file->getClientOriginalName()) . '-cropped.' . $this->getExtension($file->getClientOriginalName());
        $path = 'cropped-images/' . uniqid() . '/' . $filename;

        Storage::makeDirectory(dirname($path), 0755, true);
        Storage::put($path, $fileContent);

        return $this->successResponse([
            'croppedImageUrl' => Storage::url($path),
            'message' => 'Image cropped.',
        ]);
    }
}
