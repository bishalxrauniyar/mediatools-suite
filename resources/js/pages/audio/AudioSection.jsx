import { useState } from 'react';
import ToolCard from '@/components/tool-cards/ToolCard';
import ToolModal from '@/components/modals/ToolModal';

const AudioSection = () => {
  const [activeTool, setActiveTool] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);

  const toolDefinitions = {
    'audio-player': {
      name: 'Audio Player',
      description: 'Play audio files',
      accepts: ['.mp3', '.wav', '.flac', '.ogg', '.m4a'],
    },
    'audio-converter': {
      name: 'Audio Converter',
      description: 'Convert audio formats',
      accepts: ['.mp3', '.wav', '.flac', '.ogg', '.m4a'],
    },
    'audio-compressor': {
      name: 'Audio Compressor',
      description: 'Reduce audio file size',
      accepts: ['.mp3', '.wav', '.flac', '.ogg', '.m4a'],
    },
    'audio-cutter': {
      name: 'Audio Cutter',
      description: 'Trim audio clips',
      accepts: ['.mp3', '.wav', '.flac', '.ogg', '.m4a'],
    },
    'audio-merger': {
      name: 'Audio Merger',
      description: 'Merge audio files',
      accepts: ['.mp3', '.wav', '.flac', '.ogg', '.m4a'],
    },
    'audio-normalizer': {
      name: 'Audio Normalizer',
      description: 'Normalize audio volume',
      accepts: ['.mp3', '.wav', '.flac', '.ogg', '.m4a'],
    },
    'audio-editor': {
      name: 'Audio Editor',
      description: 'Full audio editing suite',
      accepts: ['.mp3', '.wav', '.flac', '.ogg', '.m4a'],
    },
    'audio-format-converter': {
      name: 'Format Converter',
      description: 'Convert between audio formats',
      accepts: ['.mp3', '.wav', '.flac', '.ogg', '.m4a'],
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
    <section id="audio" className="tools-section">
      <div className="section-header">
        <h2>Audio Tools</h2>
        <p>Edit and manage audio files</p>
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

export default AudioSection;