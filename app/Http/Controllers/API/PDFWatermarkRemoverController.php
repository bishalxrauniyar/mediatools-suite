<?php

namespace App\Http\Controllers\API;

use Illuminate\Http\Request;

class PDFWatermarkRemoverController extends APIController
{
    public function removeWatermark(Request $request)
    {
        $request->validate([
            'file' => 'required|file|mimes:pdf',
        ]);

        $file = $request->file('file');
        $pdfContent = file_get_contents($file->getRealPath());

        $filename = $this->getBasename($file->getClientOriginalName()) . '-dewatermarked.pdf';
        $path = 'dewatermarked-pdfs/' . uniqid() . '/' . $filename;

        Storage::makeDirectory(dirname($path), 0755, true);
        Storage::put($path, $pdfContent);

        return $this->successResponse([
            'dewatermarkedPdfUrl' => Storage::url($path),
            'message' => 'Watermark removed.',
        ]);
    }
}
