import { useState } from 'react'

const IMAGE_TOOLS = [
  { id: 'image-viewer', name: 'Image Viewer', icon: '🖼️', desc: 'View and inspect images', accepts: '.jpg,.jpeg,.png,.gif,.webp' },
  { id: 'image-resizer', name: 'Image Resizer', icon: '↕️', desc: 'Resize images easily', accepts: '.jpg,.jpeg,.png,.gif,.webp' },
  { id: 'image-converter', name: 'Image Converter', icon: '🔄', desc: 'Convert between image formats', accepts: '.jpg,.jpeg,.png,.gif,.webp' },
  { id: 'image-compressor', name: 'Image Compressor', icon: '🗜️', desc: 'Reduce image file size', accepts: '.jpg,.jpeg,.png,.gif,.webp' },
  { id: 'image-cropper', name: 'Image Cropper', icon: '✂️', desc: 'Crop images precisely', accepts: '.jpg,.jpeg,.png,.gif,.webp' },
  { id: 'image-rotator', name: 'Image Rotator', icon: '↻', desc: 'Rotate images', accepts: '.jpg,.jpeg,.png,.gif,.webp' },
  { id: 'image-watermark', name: 'Image Watermark', icon: '💧', desc: 'Add watermark to images', accepts: '.jpg,.jpeg,.png,.gif,.webp' },
  { id: 'image-watermark-remover', name: 'Image Watermark Remover', icon: '🗑️', desc: 'Remove watermark from images', accepts: '.jpg,.jpeg,.png,.gif,.webp' },
  { id: 'image-background-remover', name: 'Background Remover', icon: '✨', desc: 'Remove image background', accepts: '.jpg,.jpeg,.png,.gif,.webp' },
  { id: 'image-cam-scanner', name: 'Cam Scanner', icon: '📷', desc: 'Scan documents', accepts: '.jpg,.jpeg,.png,.gif,.webp' },
  { id: 'image-enhancer', name: 'Image Enhancer', icon: '✨', desc: 'Improve image quality', accepts: '.jpg,.jpeg,.png,.gif,.webp' },
  { id: 'image-format-converter', name: 'Format Converter', icon: '🔄', desc: 'Convert between image formats', accepts: '.jpg,.jpeg,.png,.gif,.webp,.bmp' },
  { id: 'image-resize-preset', name: 'Resize Preset', icon: '📐', desc: 'Quick resize with common sizes', accepts: '.jpg,.jpeg,.png,.gif,.webp' },
  { id: 'image-exif', name: 'Image Metadata', icon: '📊', desc: 'View image EXIF metadata', accepts: '.jpg,.jpeg,.png,.gif,.webp' },
  { id: 'image-palette', name: 'Color Palette', icon: '🎨', desc: 'Extract dominant colors', accepts: '.jpg,.jpeg,.png,.gif,.webp' },
  { id: 'image-overlay', name: 'Image Overlay', icon: '🌅', desc: 'Blend two images', accepts: '.jpg,.jpeg,.png,.gif,.webp', multi: true },
  { id: 'image-border', name: 'Add Border', icon: '🖼️', desc: 'Add border to image', accepts: '.jpg,.jpeg,.png,.gif,.webp' },
  { id: 'image-flip', name: 'Flip / Mirror', icon: '🔄', desc: 'Flip image horizontally/vertically', accepts: '.jpg,.jpeg,.png,.gif,.webp' },
  { id: 'image-thumbnail', name: 'Thumbnail Generator', icon: '🖼️', desc: 'Generate thumbnails', accepts: '.jpg,.jpeg,.png,.gif,.webp' },
  { id: 'image-base64', name: 'Image to Base64', icon: '🔣', desc: 'Encode image as base64', accepts: '.jpg,.jpeg,.png,.gif,.webp' },
]

const API_BASE = '/api'

const ImageSection = () => {
  const [activeTool, setActiveTool] = useState(null)
  const [processingTool, setProcessingTool] = useState(null)
  const [result, setResult] = useState(null)
  const [error, setError] = useState(null)

  const handleProcess = async (tool, files) => {
    setProcessingTool(tool.id)
    setError(null)
    setResult(null)

    try {
      const isMulti = tool.multi || false
      const formData = new FormData()

      if (isMulti && Array.isArray(files)) {
        files.forEach((f) => formData.append('files', f))
      } else if (files && files.length) {
        formData.append('file', files[0])
      }

      const response = await fetch(`${API_BASE}/${tool.id}`, {
        method: 'POST',
        body: formData,
      })
      const data = await response.json()

      if (data.success && data.data.resultUrl) {
        setResult({ ...data.data, name: data.data.resultUrl.split('/').pop() })
      } else {
        setError(data.message || 'Processing failed')
      }
    } catch (err) {
      setError(err.message || 'Processing failed')
    } finally {
      setProcessingTool(null)
    }
  }

  return (
    <section id="image-tools" className="tools-section alt">
      <div className="container">
        <div className="section-head end">
          <span className="section-kicker">Image tools</span>
          <h2 className="section-title">Image</h2>
          <p className="section-desc">Resize, convert, compress, crop, enhance, and scan images</p>
        </div>
        <div className="category-grid">
          {IMAGE_TOOLS.map((tool) => (
            <div key={tool.id} className="category-card" onClick={() => setActiveTool(tool)} style={{ cursor: 'pointer' }}>
              <div className="tool-icon">{tool.icon}</div>
              <h3 className="category-title">{tool.name}</h3>
              <p className="category-desc">{tool.desc}</p>
            </div>
          ))}
        </div>
      </div>

      {activeTool && (
        <ToolModal
          tool={activeTool}
          onProcess={handleProcess}
          processingTool={processingTool}
          result={result}
          error={error}
          onClose={() => setActiveTool(null)}
          onDownload={() => {
            if (result?.resultUrl) {
              const a = document.createElement('a')
              a.href = result.resultUrl
              a.download = result.name || 'result'
              a.click()
            }
          }}
        />
      )}
    </section>
  )
}

const ToolModal = ({ tool, onProcess, processingTool, result, error, onClose, onDownload }) => {
  const [file, setFile] = useState(null)

  const handleFileSelect = async (e) => {
    const f = e.target.files[0]
    if (f) setFile(f)
  }

  const handleProcess = async () => {
    if (!file) return
    await onProcess(tool, [file])
  }

  return (
    <div className="tool-modal" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <span className="modal-close" onClick={onClose}>×</span>
        <h3>{tool.name}</h3>
        <p>{tool.desc}</p>
        <p className="modal-formats">Accepts: {tool.accepts.replace('.', '')}</p>

        <input type="file" accept={tool.accepts} onChange={handleFileSelect} />
        {file && (
          <div className="selected-file">
            <span className="selected-name">{file.name}</span>
            <span className="selected-size">{(file.size / 1024 / 1024).toFixed(2)} MB</span>
          </div>
        )}

        <div className="modal-footer">
          <button className="btn btn-primary modal-btn" onClick={handleProcess} disabled={!file || processingTool === tool.id}>
            {processingTool === tool.id ? 'Processing...' : 'Process File'}
          </button>
          <button className="btn btn-secondary modal-btn" onClick={onClose}>Close</button>
        </div>

        {result && (
          <div className="modal-result">
            <div className="result-header">
              <h4>Result</h4>
              <a href={result.resultUrl} download={result.name} className="btn btn-primary result-download">
                Download
              </a>
            </div>
            <div className="result-details">
              <p><strong>Name:</strong> {result.name}</p>
              <p><strong>Message:</strong> {result.message}</p>
            </div>
          </div>
        )}

        {error && <p style={{ color: 'var(--accent)', marginTop: '16px' }}>{error}</p>}
      </div>
    </div>
  )
}

export default ImageSection
