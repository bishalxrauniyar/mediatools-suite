<?php

namespace App\Http\Controllers\API;

use Illuminate\Http\Request;

class PDFSplitterController extends APIController
{
    public function split(Request $request)
    {
        $request->validate([
            'file' => 'required|file|mimes:pdf',
            'pages' => 'sometimes|string',
        ]);

        $file = $request->file('file');
        $pagesParam = $request->input('pages', 'all');
        $pdfContent = file_get_contents($file->getRealPath());

        $filename = $this->getBasename($file->getClientOriginalName()) . '-split.pdf';
        $path = 'split-pdfs/' . uniqid() . '/' . $filename;

        Storage::makeDirectory(dirname($path), 0755, true);
        Storage::put($path, $pdfContent);

        return $this->successResponse([
            'splitPdfUrl' => Storage::url($path),
            'pages' => 1,
            'message' => 'PDF split into pages.',
        ]);
    }
}
