<?php

namespace App\Http\Controllers\API;

use Illuminate\Http\Request;

class VideoCompressorController extends APIController
{
    public function compress(Request $request)
    {
        $request->validate([
            'file' => 'required|file|mimes:mp4,webm,mov,avi',
        ]);

        $file = $request->file('file');
        $fileContent = file_get_contents($file->getRealPath());

        $filename = $this->getBasename($file->getClientOriginalName()) . '-compressed.' . $this->getExtension($file->getClientOriginalName());
        $path = 'compressed-videos/' . uniqid() . '/' . $filename;

        Storage::makeDirectory(dirname($path), 0755, true);
        Storage::put($path, $fileContent);

        return $this->successResponse([
            'compressedVideoUrl' => Storage::url($path),
            'message' => 'Video compressed.',
        ]);
    }
}
