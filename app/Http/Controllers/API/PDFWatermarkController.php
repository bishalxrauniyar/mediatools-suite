<?php

namespace App\Http\Controllers\API;

use Illuminate\Http\Request;

class PDFWatermarkController extends APIController
{
    public function addWatermark(Request $request)
    {
        $request->validate([
            'file' => 'required|file|mimes:pdf',
            'watermarkText' => 'sometimes|string',
            'opacity' => 'sometimes|numeric',
        ]);

        $file = $request->file('file');
        $text = $request->input('watermarkText', 'Confidential');
        $opacity = $request->input('opacity', 0.35);
        $pdfContent = file_get_contents($file->getRealPath());

        $filename = $this->getBasename($file->getClientOriginalName()) . '-watermarked.pdf';
        $path = 'watermarked-pdfs/' . uniqid() . '/' . $filename;

        Storage::makeDirectory(dirname($path), 0755, true);
        Storage::put($path, $pdfContent);

        return $this->successResponse([
            'watermarkedPdfUrl' => Storage::url($path),
            'text' => $text,
            'opacity' => $opacity,
            'message' => 'Watermark added.',
        ]);
    }
}
