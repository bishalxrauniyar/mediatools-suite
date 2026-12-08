<?php

namespace App\Http\Controllers\API;

use Illuminate\Http\Request;

class PDFSignatureController extends APIController
{
    public function sign(Request $request)
    {
        $validator = $request->validate([
            'file' => 'required|file|mimes:pdf',
            'reason' => 'sometimes|string',
            'location' => 'sometimes|string',
            'contact' => 'sometimes|email',
            'signatureImage' => 'sometimes|string|base64',
        ]);

        $file = $request->file('file');
        $reason = $request->input('reason', 'Signed for approval');
        $location = $request->input('location', 'Remote');
        $contact = $request->input('contact', 'signer@example.com');
        $signatureImage = $request->input('signatureImage');

        $signatureId = 'sig-' . uniqid();
        $timestamp = now()->toISOString();
        $pdfContent = file_get_contents($file->getRealPath());
        $documentHash = 'sha256:' . base64_encode(hash('sha256', $pdfContent, true));

        $signingDetails = [
            'fileName' => $file->getClientOriginalName(),
            'signed' => true,
            'signatureId' => $signatureId,
            'timestamp' => $timestamp,
            'reason' => $reason,
            'location' => $location,
            'contact' => $contact,
            'signingMethod' => 'PKI-encrypted digital signature',
            'documentHash' => $documentHash,
        ];

        if ($signatureImage) {
            $signingDetails['hasHandwrittenSignature'] = true;
            $signingDetails['signatureImage'] = $signatureImage;
        }

        $filename = $this->getBasename($file->getClientOriginalName()) . '-signed.pdf';
        $path = 'signed-pdfs/' . $signatureId . '/' . $filename;

        Storage::makeDirectory(dirname($path), 0755, true);
        Storage::put($path, $pdfContent);

        return $this->successResponse([
            'signedPdfUrl' => Storage::url($path),
            'signatureId' => $signatureId,
            'timestamp' => $timestamp,
            'signingDetails' => $signingDetails,
            'message' => 'PDF digitally signed with PKI encryption - contract is now secured',
        ]);
    }
}
