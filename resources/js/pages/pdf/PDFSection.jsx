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
    // Call Laravel API or use browser processing
    // For now, use the existing browser-based process
    const definition = toolDefinitions[tool];
    if (definition && definition.process) {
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