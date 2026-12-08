import { useState } from 'react';

const ToolModal = ({ tool, definition, onProcessFile, onClose }) => {
  const [file, setFile] = useState(null);
  const [isProcessing, setIsProcessing] = useState(false);

  const handleProcess = async () => {
    if (!file) return;
    setIsProcessing(true);
    try {
      const result = await onProcessFile(tool, file);
      // Handle download link creation
      if (result && result.blob) {
        const url = window.URL.createObjectURL(result.blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = result.name;
        a.click();
        window.URL.revokeObjectURL(url);
      }
    } catch (err) {
      console.error('Processing error:', err);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleFileSelect = async (event) => {
    const [file] = event.target.files;
    if (file) {
      setFile(file);
      await handleProcess();
    }
  };

  return (
    <div className="tool-modal" onClick={(e => e.target === e.currentTarget && onClose())}>
      <div className="modal-content" onClick={(e => e.stopPropagation())}>
        <span className="modal-close" onClick={onClose}>×</span>
        <h3>{definition ? definition.name : 'Tool'}</h3>
        <p>{definition ? definition.description : 'Tool coming soon!'}</p>
        <p>Accepted formats: {definition?.accepts?.map(f => f.replace('.', '')).join(', ') || 'various'}</p>

        <div className="modal-actions">
          <button
            className="btn btn-primary modal-btn"
            onClick={handleFileSelect}
            disabled={isProcessing}
          >
            {isProcessing ? 'Processing...' : 'Process File'}
          </button>
          <button className="btn btn-secondary modal-btn" onClick={onClose}>Close</button>
        </div>
      </div>
    </div>
  );
};

export default ToolModal;