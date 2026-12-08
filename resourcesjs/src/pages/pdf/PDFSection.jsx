import { useState } from 'react';
import ToolCard from '@/components/tool-cards/ToolCard';
import ToolModal from '@/components/modals/ToolModal';

const PDFSection = () => {
  const [activeTool, setActiveTool] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);

  const toolDefinitions = {
    'pdf-viewer': {
      name: 'PDF Viewer',
      description: 'View and navigate PDF documents',
      accepts: ['.pdf'],
    },
    'pdf-sign': {
      name: 'PDF Digital Signature',
      description: 'Add secure digital signature to PDF contracts',
      accepts: ['.pdf'],
    },
    // ... other PDF tools
  };

  const openToolModal = (tool) => {
    setActiveTool(tool);
    setModalOpen(true);
  };

  const handleProcessFile = async (tool, file) => {
    const definition = toolDefinitions[tool];
    if (definition && definition.process) {
      if (tool === 'pdf-sign') {
        // Call Laravel API for PDF digital signature
        const formData = new FormData();
        formData.append('file', file);
        formData.append('reason', definition.options?.reason || 'Signed for approval');
        formData.append('location', definition.options?.location || 'Remote');
        formData.append('contact', definition.options?.contact || 'signer@example.com');

        try {
          const response = await fetch('/api/pdf/sign', {
            method: 'POST',
            body: formData,
          });
          const result = await response.json();
          if (result.signedPdfUrl) {
            // Create download link
            const url = window.URL.createObjectURL(result.signedPdfUrl);
            const a = document.createElement('a');
            a.href = url;
            a.download = result.signingDetails?.fileName || 'document-signed.pdf';
            a.click();
            window.URL.revokeObjectURL(url);
          }
          return result;
        } catch (err) {
          console.error('PDF signing API error:', err);
          // Fall back to browser-based processing
          return await definition.process(file);
        }
      }
      return await definition.process(file);
    }
    return null;
  };

  return (
    <section id="pdf" className="tools-section">
      <div className="section-header">
        <h2>PDF Tools</h2>
        <p>Manage and manipulate PDF documents</p>
      </div>
      <div className="tools-grid">
        {Object.entries(toolDefinitions).map(([key, definition]) => (
          <ToolCard
            key={key}
            tool={key}
            definition={definition}
            onCardClick={openToolModal}
          />
        ))}
      </div>
      <ToolModal
        tool={activeTool}
        definition={activeTool ? toolDefinitions[activeTool] : null}
        onProcessFile={handleProcessFile}
        onClose={() => setModalOpen(false)}
      />
    </section>
  );
};

export default PDFSection;