import { useState } from 'react';
import ToolCard from '@/components/tool-cards/ToolCard';
import ToolModal from '@/components/modals/ToolModal';

const ImageSection = () => {
  const [activeTool, setActiveTool] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);

  const toolDefinitions = {
    'image-viewer': {
      name: 'Image Viewer',
      description: 'View and browse images',
      accepts: ['.jpg', '.jpeg', '.png', '.gif', '.webp'],
    },
    'image-resizer': {
      name: 'Image Resizer',
      description: 'Resize images easily',
      accepts: ['.jpg', '.jpeg', '.png', '.gif', '.webp'],
    },
    'image-compressor': {
      name: 'Image Compressor',
      description: 'Reduce image file size',
      accepts: ['.jpg', '.jpeg', '.png', '.gif', '.webp'],
    },
    'image-cropper': {
      name: 'Image Cropper',
      description: 'Crop images precisely',
      accepts: ['.jpg', '.jpeg', '.png', '.gif', '.webp'],
    },
    'image-rotator': {
      name: 'Image Rotator',
      description: 'Rotate images',
      accepts: ['.jpg', '.jpeg', '.png', '.gif', '.webp'],
    },
    'image-watermark': {
      name: 'Image Watermark',
      description: 'Add watermark to images',
      accepts: ['.jpg', '.jpeg', '.png', '.gif', '.webp'],
    },
    'image-watermark-remover': {
      name: 'Image Watermark Remover',
      description: 'Remove watermark from images',
      accepts: ['.jpg', '.jpeg', '.png', '.gif', '.webp'],
    },
    'image-background-remover': {
      name: 'Background Remover',
      description: 'Remove image background',
      accepts: ['.jpg', '.jpeg', '.png', '.gif', '.webp'],
    },
    'image-enhancer': {
      name: 'Image Enhancer',
      description: 'Improve image quality',
      accepts: ['.jpg', '.jpeg', '.png', '.gif', '.webp'],
    },
  };

  const openToolModal = (tool) => {
    setActiveTool(tool);
    setModalOpen(true);
  };

  const handleProcessFile = async (tool, file) => {
    const definition = toolDefinitions[tool];
    if (definition && definition.process) {
      return await definition.process(file);
    }
    return null;
  };

  return (
    <section id="image" className="tools-section">
      <div className="section-header">
        <h2>Image Tools</h2>
        <p>Edit and convert images</p>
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

export default ImageSection;