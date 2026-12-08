import { useState } from 'react';
import ToolCard from '@/components/tool-cards/ToolCard';
import ToolModal from '@/components/modals/ToolModal';

const VideoSection = () => {
  const [activeTool, setActiveTool] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);

  const toolDefinitions = {
    'video-player': {
      name: 'Video Player',
      description: 'Play video files',
      accepts: ['.mp4', '.webm', '.mov', '.avi'],
    },
    'video-converter': {
      name: 'Video Converter',
      description: 'Convert video formats',
      accepts: ['.mp4', '.webm', '.mov', '.avi'],
    },
    'video-compressor': {
      name: 'Video Compressor',
      description: 'Reduce video size',
      accepts: ['.mp4', '.webm', '.mov', '.avi'],
    },
    'video-trimmer': {
      name: 'Video Trimmer',
      description: 'Trim video clips',
      accepts: ['.mp4', '.webm', '.mov', '.avi'],
    },
    'video-merger': {
      name: 'Video Merger',
      description: 'Merge multiple videos',
      accepts: ['.mp4', '.webm', '.mov', '.avi'],
    },
    'video-rotator': {
      name: 'Video Rotator',
      description: 'Rotate video',
      accepts: ['.mp4', '.webm', '.mov', '.avi'],
    },
    'video-watermark-remover': {
      name: 'Video Watermark Remover',
      description: 'Remove watermark from video',
      accepts: ['.mp4', '.webm', '.mov', '.avi'],
    },
    'video-editor': {
      name: 'Video Editor',
      description: 'Full video editing suite',
      accepts: ['.mp4', '.webm', '.mov', '.avi'],
    },
    'video-gif-maker': {
      name: 'GIF Maker',
      description: 'Convert video to GIF',
      accepts: ['.mp4', '.webm', '.mov', '.avi'],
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
    <section id="video" className="tools-section">
      <div className="section-header">
        <h2>Video Tools</h2>
        <p>Process and manage video files</p>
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

export default VideoSection;