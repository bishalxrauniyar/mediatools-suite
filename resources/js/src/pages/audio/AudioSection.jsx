import { useState } from 'react'

const AUDIO_TOOLS = [
  { id: 'audio-player', name: 'Audio Player', icon: '🎵', desc: 'Play audio files', accepts: '.mp3,.wav,.flac,.ogg,.m4a' },
  { id: 'audio-converter', name: 'Audio Converter', icon: '🔄', desc: 'Convert audio formats', accepts: '.mp3,.wav,.flac,.ogg,.m4a' },
  { id: 'audio-compressor', name: 'Audio Compressor', icon: '🗜️', desc: 'Reduce audio file size', accepts: '.mp3,.wav,.flac,.ogg,.m4a' },
  { id: 'audio-cutter', name: 'Audio Cutter', icon: '✂️', desc: 'Trim audio clips', accepts: '.mp3,.wav,.flac,.ogg,.m4a' },
  { id: 'audio-merger', name: 'Audio Merger', icon: '➕', desc: 'Merge audio files', accepts: '.mp3,.wav,.flac,.ogg,.m4a', multi: true },
  { id: 'audio-normalizer', name: 'Audio Normalizer', icon: '📊', desc: 'Normalize audio volume', accepts: '.mp3,.wav,.flac,.ogg,.m4a' },
  { id: 'audio-editor', name: 'Audio Editor', icon: '✂️', desc: 'Full audio editing suite', accepts: '.mp3,.wav,.flac,.ogg,.m4a' },
  { id: 'audio-format-converter', name: 'Format Converter', icon: '🔄', desc: 'Convert between audio formats', accepts: '.mp3,.wav,.flac,.ogg,.m4a' },
  { id: 'audio-reverse', name: 'Reverse Audio', icon: '◀️', desc: 'Play audio in reverse', accepts: '.mp3,.wav,.flac,.ogg,.m4a' },
  { id: 'audio-speed', name: 'Change Speed', icon: '⚡', desc: 'Speed up or slow down audio', accepts: '.mp3,.wav,.flac,.ogg,.m4a' },
  { id: 'audio-pitch', name: 'Change Pitch', icon: '🎚️', desc: 'Shift audio pitch', accepts: '.mp3,.wav,.flac,.ogg,.m4a' },
  { id: 'audio-fade', name: 'Fade In/Out', icon: '📉', desc: 'Add fade in/out to audio', accepts: '.mp3,.wav,.flac,.ogg,.m4a' },
]

const API_BASE = '/api'

const AudioSection = () => {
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
    <section id="audio-tools" className="tools-section alt">
      <div className="container">
        <div className="section-head end">
          <span className="section-kicker">Audio tools</span>
          <h2 className="section-title">Audio</h2>
          <p className="section-desc">Convert, compress, cut, merge, normalize, edit audio</p>
        </div>
        <div className="category-grid">
          {AUDIO_TOOLS.map((tool) => (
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

export default AudioSection
