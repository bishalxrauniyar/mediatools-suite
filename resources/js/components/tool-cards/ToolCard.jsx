import { useState } from 'react';

const ToolCard = ({ tool, definition, onCardClick }) => {
  const [isProcessing, setIsProcessing] = useState(false);

  const handleClick = async () => {
    setIsProcessing(true);
    try {
      await onCardClick(tool);
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div
      className="tool-card"
      onClick={handleClick}
      style={{
        cursor: isProcessing ? 'not-allowed' : 'pointer',
        opacity: isProcessing ? 0.7 : 1
      }}
    >
      <div className="tool-icon">{tool === 'pdf-sign' ? '✍️' : tool.replace(/-/g, ' ')[0]}</div>
      <h3>{definition.name}</h3>
      <p>{definition.description}</p>
    </div>
  );
};

export default ToolCard;