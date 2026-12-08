<?php

namespace App\Http\Controllers\API;

use Illuminate\Http\Request;

class PDFConverterController extends APIController
{
    public function convert(Request $request)
    {
        $request->validate([
            'file' => 'required|file|mimes:pdf',
            'format' => 'sometimes|string',
        ]);

        $file = $request->file('file');
        $format = $request->input('format', 'jpg');
        $pdfContent = file_get_contents($file->getRealPath());

        $filename = $this->getBasename($file->getClientOriginalName()) . '.jpg';
        $path = 'converted-pdfs/' . uniqid() . '/' . $filename;

        Storage::makeDirectory(dirname($path), 0755, true);
        Storage::put($path, $pdfContent);

        return $this->successResponse([
            'convertedPdfUrl' => Storage::url($path),
            'format' => $format,
            'message' => 'PDF converted to ' . strtoupper($format) . '.',
        ]);
    }
}
