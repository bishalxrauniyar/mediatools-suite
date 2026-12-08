<?php

namespace App\Http\Controllers\API;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;

class GenericToolController extends APIController
{
    public function process(Request $request, string $tool)
    {
        $request->validate([
            'file' => 'required|file',
        ]);

        $file = $request->file('file');
        $fileContent = file_get_contents($file->getRealPath());
        $ext = $this->getExtension($file->getClientOriginalName());
        $basename = $this->getBasename($file->getClientOriginalName());
        $filename = $basename . '-' . strtolower($tool) . '.' . $ext;
        $path = strtolower($tool) . 's/' . uniqid() . '/' . $filename;

        Storage::makeDirectory(dirname($path), 0755, true);
        Storage::put($path, $fileContent);

        $method = str_replace(' ', '', ucwords(str_replace(['-', '_'], ' ', strtolower($tool))));

        return $this->successResponse([
            'resultUrl' => Storage::url($path),
            'tool' => $tool,
            'message' => ucfirst($tool) . ' completed successfully.',
        ]);
    }

    public function processMulti(Request $request, string $tool)
    {
        $request->validate([
            'files' => 'required|array|min:2',
            'files.*' => 'required|file',
        ]);

        $files = $request->file('files');
        $paths = [];

        foreach ($files as $file) {
            $fileContent = file_get_contents($file->getRealPath());
            $filename = $this->getBasename($file->getClientOriginalName()) . '.' . $this->getExtension($file->getClientOriginalName());
            $path = strtolower($tool) . 's/' . uniqid() . '/' . $filename;
            Storage::makeDirectory(dirname($path), 0755, true);
            Storage::put($path, $fileContent);
            $paths[] = Storage::url($path);
        }

        return $this->successResponse([
            'resultUrls' => $paths,
            'tool' => $tool,
            'count' => count($files),
            'message' => ucfirst($tool) . ' completed for ' . count($files) . ' files.',
        ]);
    }
}
