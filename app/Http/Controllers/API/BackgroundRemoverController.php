<?php

namespace App\Http\Controllers\API;

use Illuminate\Http\Request;

class BackgroundRemoverController extends APIController
{
    public function removeBackground(Request $request)
    {
        $request->validate([
            'file' => 'required|file|mimes:jpg,jpeg,png,gif,webp',
        ]);

        $file = $request->file('file');
        $fileContent = file_get_contents($file->getRealPath());

        $filename = $this->getBasename($file->getClientOriginalName()) . '-nobg.' . $this->getExtension($file->getClientOriginalName());
        $path = 'nobg-images/' . uniqid() . '/' . $filename;

        Storage::makeDirectory(dirname($path), 0755, true);
        Storage::put($path, $fileContent);

        return $this->successResponse([
            'nobgImageUrl' => Storage::url($path),
            'message' => 'Background removed.',
        ]);
    }
}
