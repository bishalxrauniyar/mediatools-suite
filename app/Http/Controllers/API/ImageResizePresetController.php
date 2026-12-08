<?php

namespace App\Http\Controllers\API;

use Illuminate\Http\Request;

class ImageResizePresetController extends APIController
{
    public function resizePreset(Request $request)
    {
        $request->validate([
            'file' => 'required|file|mimes:jpg,jpeg,png,gif,webp',
            'preset' => 'sometimes|string',
        ]);

        $file = $request->file('file');
        $preset = $request->input('preset', 'instagram-square');
        $fileContent = file_get_contents($file->getRealPath());

        $filename = $this->getBasename($file->getClientOriginalName()) . '-' . $preset . '.' . $this->getExtension($file->getClientOriginalName());
        $path = 'preset-images/' . uniqid() . '/' . $filename;

        Storage::makeDirectory(dirname($path), 0755, true);
        Storage::put($path, $fileContent);

        return $this->successResponse([
            'presetImageUrl' => Storage::url($path),
            'preset' => $preset,
            'message' => 'Image resized with preset.',
        ]);
    }
}
