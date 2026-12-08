<?php

namespace App\Http\Controllers\API;

use Illuminate\Http\Request;

class PDFExtractorController extends APIController
{
    public function extract(Request $request)
    {
        $request->validate([
            'file' => 'required|file|mimes:pdf',
        ]);

        $file = $request->file('file');
        $pdfContent = file_get_contents($file->getRealPath());

        $filename = $this->getBasename($file->getClientOriginalName()) . '-extracted.txt';
        $path = 'extracted-pdfs/' . uniqid() . '/' . $filename;

        Storage::makeDirectory(dirname($path), 0755, true);
        Storage::put($path, $pdfContent);

        return $this->successResponse([
            'extractedPdfUrl' => Storage::url($path),
            'message' => 'Text extracted.',
        ]);
    }
}
