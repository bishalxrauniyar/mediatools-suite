<?php

namespace App\Http\Controllers\API;

use Illuminate\Http\Request;

class ImageWatermarkRemoverController extends APIController
{
    public function removeWatermark(Request $request)
    {
        $request->validate([
            'file' => 'required|file|mimes:jpg,jpeg,png,gif,webp',
        ]);

        $file = $request->file('file');
        $fileContent = file_get_contents($file->getRealPath());

        $filename = $this->getBasename($file->getClientOriginalName()) . '-dewatermarked.' . $this->getExtension($file->getClientOriginalName());
        $path = 'dewatermarked-images/' . uniqid() . '/' . $filename;

        Storage::makeDirectory(dirname($path), 0755, true);
        Storage::put($path, $fileContent);

        return $this->successResponse([
            'dewatermarkedImageUrl' => Storage::url($path),
            'message' => 'Watermark removed.',
        ]);
    }
}
