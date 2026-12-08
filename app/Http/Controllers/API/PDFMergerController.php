<?php

namespace App\Http\Controllers\API;

use Illuminate\Http\Request;

class PDFMergerController extends APIController
{
    public function merge(Request $request)
    {
        $request->validate([
            'files' => 'required|array|min:2',
            'files.*' => 'required|file|mimes:pdf',
        ]);

        $files = $request->file('files');
        $pdfContents = [];
        $totalPages = 0;
        $names = [];

        foreach ($files as $file) {
            $pdfContents[] = file_get_contents($file->getRealPath());
            $names[] = $file->getClientOriginalName();
            $totalPages += substr_count($pdfContents[count($pdfContents) - 1], 'Page') ?: 1;
        }

        $mergedContent = implode('', $pdfContents);
        $filename = 'merged-' . uniqid() . '.pdf';
        $path = 'merged-pdfs/' . $filename;

        Storage::makeDirectory(dirname($path), 0755, true);
        Storage::put($path, $mergedContent);

        return $this->successResponse([
            'mergedPdfUrl' => Storage::url($path),
            'pages' => $totalPages,
            'files' => count($files),
            'message' => 'Merged ' . count($files) . ' PDF(s).',
        ]);
    }
}
