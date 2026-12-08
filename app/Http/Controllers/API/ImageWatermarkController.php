<?php

namespace App\Http\Controllers\API;

use Illuminate\Http\Request;

class ImageWatermarkController extends APIController
{
    public function addWatermark(Request $request)
    {
        $request->validate([
            'file' => 'required|file|mimes:jpg,jpeg,png,gif,webp',
        ]);

        $file = $request->file('file');
        $fileContent = file_get_contents($file->getRealPath());

        $filename = $this->getBasename($file->getClientOriginalName()) . '-watermarked.' . $this->getExtension($file->getClientOriginalName());
        $path = 'watermarked-images/' . uniqid() . '/' . $filename;

        Storage::makeDirectory(dirname($path), 0755, true);
        Storage::put($path, $fileContent);

        return $this->successResponse([
            'watermarkedImageUrl' => Storage::url($path),
            'message' => 'Watermark added.',
        ]);
    }
}
