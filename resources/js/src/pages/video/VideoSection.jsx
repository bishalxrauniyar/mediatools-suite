import { useState } from 'react'

const VIDEO_TOOLS = [
  { id: 'video-player', name: 'Video Player', icon: '🎬', desc: 'Play video files', accepts: '.mp4,.webm,.mov,.avi' },
  { id: 'video-converter', name: 'Video Converter', icon: '🔄', desc: 'Convert video formats', accepts: '.mp4,.webm,.mov,.avi' },
  { id: 'video-compressor', name: 'Video Compressor', icon: '🗜️', desc: 'Reduce video size', accepts: '.mp4,.webm,.mov,.avi' },
  { id: 'video-trimmer', name: 'Video Trimmer', icon: '✂️', desc: 'Trim video clips', accepts: '.mp4,.webm,.mov,.avi' },
  { id: 'video-merger', name: 'Video Merger', icon: '➕', desc: 'Merge multiple videos', accepts: '.mp4,.webm,.mov,.avi', multi: true },
  { id: 'video-rotator', name: 'Video Rotator', icon: '↻', desc: 'Rotate video', accepts: '.mp4,.webm,.mov,.avi' },
  { id: 'video-watermark-remover', name: 'Video Watermark Remover', icon: '🗑️', desc: 'Remove watermark from video', accepts: '.mp4,.webm,.mov,.avi' },
  { id: 'video-editor', name: 'Video Editor', icon: '✂️', desc: 'Full video editing suite', accepts: '.mp4,.webm,.mov,.avi' },
  { id: 'video-gif-maker', name: 'GIF Maker', icon: '🎞️', desc: 'Convert video to GIF', accepts: '.mp4,.webm,.mov,.avi' },
  { id: 'video-remove-audio', name: 'Remove Audio', icon: '🔇', desc: 'Remove audio track from video', accepts: '.mp4,.webm,.mov,.avi' },
  { id: 'video-speed', name: 'Change Speed', icon: '⚡', desc: 'Speed up or slow down video', accepts: '.mp4,.webm,.mov,.avi' },
  { id: 'video-reverse', name: 'Reverse Video', icon: '◀️', desc: 'Play video in reverse', accepts: '.mp4,.webm,.mov,.avi' },
  { id: 'video-add-audio', name: 'Add Audio', icon: '🔊', desc: 'Add audio track to video', accepts: '.mp4,.webm,.mov,.avi', multi: true },
]

const API_BASE = '/api'

const VideoSection = () => {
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
    <section id="video-tools" className="tools-section">
      <div className="container">
        <div className="section-head">
          <span className="section-kicker">Video tools</span>
          <h2 className="section-title">Video</h2>
          <p className="section-desc">Convert, compress, trim, merge, rotate, and create GIFs</p>
        </div>
        <div className="category-grid">
          {VIDEO_TOOLS.map((tool) => (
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

export default VideoSection
