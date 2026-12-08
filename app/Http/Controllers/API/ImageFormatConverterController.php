<?php

namespace App\Http\Controllers\API;

use Illuminate\Http\Request;

class ImageFormatConverterController extends APIController
{
    public function convertFormat(Request $request)
    {
        $request->validate([
            'file' => 'required|file|mimes:jpg,jpeg,png,gif,webp,bmp',
            'format' => 'sometimes|string',
        ]);

        $file = $request->file('file');
        $format = $request->input('format', 'png');
        $fileContent = file_get_contents($file->getRealPath());

        $filename = $this->getBasename($file->getClientOriginalName()) . '.' . $format;
        $path = 'format-converted-images/' . uniqid() . '/' . $filename;

        Storage::makeDirectory(dirname($path), 0755, true);
        Storage::put($path, $fileContent);

        return $this->successResponse([
            'formatConvertedImageUrl' => Storage::url($path),
            'format' => $format,
            'message' => 'Image format converted.',
        ]);
    }
}
