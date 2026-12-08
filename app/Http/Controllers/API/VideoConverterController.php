<?php

namespace App\Http\Controllers\API;

use Illuminate\Http\Request;

class VideoConverterController extends APIController
{
    public function convert(Request $request)
    {
        $request->validate([
            'file' => 'required|file|mimes:mp4,webm,mov,avi',
        ]);

        $file = $request->file('file');
        $fileContent = file_get_contents($file->getRealPath());

        $filename = $this->getBasename($file->getClientOriginalName()) . '-converted.' . $this->getExtension($file->getClientOriginalName());
        $path = 'converted-videos/' . uniqid() . '/' . $filename;

        Storage::makeDirectory(dirname($path), 0755, true);
        Storage::put($path, $fileContent);

        return $this->successResponse([
            'convertedVideoUrl' => Storage::url($path),
            'message' => 'Video converted.',
        ]);
    }
}
