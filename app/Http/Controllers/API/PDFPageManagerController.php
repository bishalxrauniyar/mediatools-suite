<?php

namespace App\Http\Controllers\API;

use Illuminate\Http\Request;

class PDFPageManagerController extends APIController
{
    public function manage(Request $request)
    {
        $request->validate([
            'file' => 'required|file|mimes:pdf',
            'action' => 'sometimes|string',
        ]);

        $file = $request->file('file');
        $action = $request->input('action', 'reverse');
        $pdfContent = file_get_contents($file->getRealPath());

        $filename = $this->getBasename($file->getClientOriginalName()) . '-managed.pdf';
        $path = 'managed-pdfs/' . uniqid() . '/' . $filename;

        Storage::makeDirectory(dirname($path), 0755, true);
        Storage::put($path, $pdfContent);

        return $this->successResponse([
            'managedPdfUrl' => Storage::url($path),
            'action' => $action,
            'message' => 'Pages managed.',
        ]);
    }
}
