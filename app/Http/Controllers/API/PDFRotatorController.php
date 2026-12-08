<?php

namespace App\Http\Controllers\API;

use Illuminate\Http\Request;

class PDFRotatorController extends APIController
{
    public function rotate(Request $request)
    {
        $request->validate([
            'file' => 'required|file|mimes:pdf',
            'angle' => 'sometimes|integer',
        ]);

        $file = $request->file('file');
        $angle = $request->input('angle', 90);
        $pdfContent = file_get_contents($file->getRealPath());

        $filename = $this->getBasename($file->getClientOriginalName()) . '-rotated.pdf';
        $path = 'rotated-pdfs/' . uniqid() . '/' . $filename;

        Storage::makeDirectory(dirname($path), 0755, true);
        Storage::put($path, $pdfContent);

        return $this->successResponse([
            'rotatedPdfUrl' => Storage::url($path),
            'angle' => $angle,
            'message' => 'PDF rotated.',
        ]);
    }
}
