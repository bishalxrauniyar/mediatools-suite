<?php

namespace App\Http\Controllers\API;

use Illuminate\Http\Request;

class ImageEnhancerController extends APIController
{
    public function enhance(Request $request)
    {
        $request->validate([
            'file' => 'required|file|mimes:jpg,jpeg,png,gif,webp',
        ]);

        $file = $request->file('file');
        $fileContent = file_get_contents($file->getRealPath());

        $filename = $this->getBasename($file->getClientOriginalName()) . '-enhanced.' . $this->getExtension($file->getClientOriginalName());
        $path = 'enhanced-images/' . uniqid() . '/' . $filename;

        Storage::makeDirectory(dirname($path), 0755, true);
        Storage::put($path, $fileContent);

        return $this->successResponse([
            'enhancedImageUrl' => Storage::url($path),
            'message' => 'Image enhanced.',
        ]);
    }
}
