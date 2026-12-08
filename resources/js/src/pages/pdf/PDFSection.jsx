import { useState } from 'react'

const PDF_TOOLS = [
  { id: 'pdf-viewer', name: 'PDF Viewer', icon: '📄', desc: 'View and navigate PDF documents', accepts: '.pdf' },
  { id: 'pdf-merger', name: 'PDF Merger', icon: '➕', desc: 'Merge multiple PDFs into one', accepts: '.pdf', multi: true },
  { id: 'pdf-splitter', name: 'PDF Splitter', icon: '➖', desc: 'Split PDF into separate pages', accepts: '.pdf' },
  { id: 'pdf-compressor', name: 'PDF Compressor', icon: '🗜️', desc: 'Reduce PDF file size', accepts: '.pdf' },
  { id: 'pdf-converter', name: 'PDF Converter', icon: '🔄', desc: 'Convert PDF to images', accepts: '.pdf' },
  { id: 'pdf-rotator', name: 'PDF Rotator', icon: '↻', desc: 'Rotate PDF pages', accepts: '.pdf' },
  { id: 'pdf-watermark', name: 'PDF Watermark', icon: '💧', desc: 'Add watermark to PDF', accepts: '.pdf' },
  { id: 'pdf-watermark-remover', name: 'PDF Watermark Remover', icon: '🗑️', desc: 'Remove watermark from PDF', accepts: '.pdf' },
  { id: 'pdf-page-manager', name: 'PDF Page Manager', icon: '📑', desc: 'Reorder, delete, rotate pages', accepts: '.pdf' },
  { id: 'pdf-extractor', name: 'PDF Extractor', icon: '🔧', desc: 'Extract text from PDF', accepts: '.pdf' },
  { id: 'pdf-sign', name: 'PDF Digital Signature', icon: '✍️', desc: 'Add digital signature to PDF contracts', accepts: '.pdf' },
  { id: 'pdf-password', name: 'PDF Password', icon: '🔐', desc: 'Protect/remove PDF password', accepts: '.pdf' },
  { id: 'pdf-compare', name: 'PDF Compare', icon: '🔍', desc: 'Compare two PDFs', accepts: '.pdf', multi: true },
]

const API_BASE = '/api'

const PDFSection = () => {
  const [activeTool, setActiveTool] = useState(null)
  const [processingTool, setProcessingTool] = useState(null)
  const [result, setResult] = useState(null)
  const [error, setError] = useState(null)

  const handleProcess = async (tool, files) => {
    setProcessingTool(tool)
    setError(null)
    setResult(null)

    try {
      const isMulti = PDF_TOOLS.find(t => t.id === tool)?.multi || false
      const formData = new FormData()

      if (isMulti && Array.isArray(files)) {
        files.forEach((f) => formData.append('files', f))
      } else if (files && files.length) {
        formData.append('file', files[0])
      }

      // Special case for PDF sign - use dedicated endpoint
      if (tool === 'pdf-sign') {
        const response = await fetch(`${API_BASE}/pdf/sign`, {
          method: 'POST',
          body: formData,
        })
        const data = await response.json()
        if (data.success && data.data.signedPdfUrl) {
          setResult({ ...data.data, name: data.data.signingDetails?.fileName || 'signed.pdf', blob: null })
          return
        }
      }

      const response = await fetch(`${API_BASE}/${tool}`, {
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
    <section id="pdf-tools" className="tools-section">
      <div className="container">
        <div className="section-head">
          <span className="section-kicker">Document tools</span>
          <h2 className="section-title">PDF Tools</h2>
          <p className="section-desc">Merge, split, compress, convert, sign, and secure PDFs</p>
        </div>
        <div className="category-grid">
          {PDF_TOOLS.map((tool) => (
            <div
              key={tool.id}
              className="category-card"
              onClick={() => setActiveTool(tool.id)}
              style={{ cursor: 'pointer' }}
            >
              <div className="tool-icon">{tool.icon}</div>
              <h3 className="category-title">{tool.name}</h3>
              <p className="category-desc">{tool.desc}</p>
            </div>
          ))}
        </div>
      </div>

      {activeTool && (
        <ToolModal
          tool={PDF_TOOLS.find(t => t.id === activeTool)}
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
  const [options, setOptions] = useState({})

  const handleFileSelect = async (e) => {
    const f = e.target.files[0]
    if (f) setFile(f)
  }

  const handleProcess = async () => {
    if (!file) return
    await onProcess(tool.id === 'pdf-compare' || tool.multi ? [file] : [file])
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

        {error && <p style={{ color: '#F41458', marginTop: '16px' }}>{error}</p>}
      </div>
    </div>
  )
}

export default PDFSection
