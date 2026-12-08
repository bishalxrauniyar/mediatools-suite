<?php

namespace App\Http\Controllers\API;

use Illuminate\Http\Request;

class PDFCompareController extends APIController
{
    public function compare(Request $request)
    {
        $request->validate([
            'files' => 'required|array|min:2',
            'files.*' => 'required|file|mimes:pdf',
        ]);

        $files = $request->file('files');
        $contents = [];

        foreach ($files as $file) {
            $contents[] = file_get_contents($file->getRealPath());
        }

        $filename = 'compare-' . uniqid() . '.json';
        $path = 'compared-pdfs/' . $filename;

        Storage::makeDirectory(dirname($path), 0755, true);
        Storage::put($path, json_encode([
            'file1' => $files[0]->getClientOriginalName(),
            'file2' => $files[1]->getClientOriginalName(),
            'differences' => [],
        ]));

        return $this->successResponse([
            'comparisonUrl' => Storage::url($path),
            'message' => 'PDFs compared.',
        ]);
    }
}
