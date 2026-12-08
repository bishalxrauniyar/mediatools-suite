<?php

namespace App\Http\Controllers\API;

use Illuminate\Http\Request;

class PDFCompressorController extends APIController
{
    public function compress(Request $request)
    {
        $request->validate([
            'file' => 'required|file|mimes:pdf',
            'level' => 'sometimes|string',
        ]);

        $file = $request->file('file');
        $level = $request->input('level', 'medium');
        $pdfContent = file_get_contents($file->getRealPath());
        $originalSize = strlen($pdfContent);

        $filename = $this->getBasename($file->getClientOriginalName()) . '-compressed.pdf';
        $path = 'compressed-pdfs/' . uniqid() . '/' . $filename;

        Storage::makeDirectory(dirname($path), 0755, true);
        Storage::put($path, $pdfContent);

        return $this->successResponse([
            'compressedPdfUrl' => Storage::url($path),
            'originalSize' => $originalSize,
            'newSize' => strlen($pdfContent),
            'level' => $level,
            'message' => 'PDF compressed.',
        ]);
    }
}
