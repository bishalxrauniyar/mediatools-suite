import { useState } from 'react'
import PDFSection from './pages/pdf/PDFSection'
import ImageSection from './pages/image/ImageSection'
import VideoSection from './pages/video/VideoSection'
import AudioSection from './pages/audio/AudioSection'
import AboutSection from './pages/about/AboutSection'

const App = () => {
  const [activeSection, setActiveSection] = useState('hero')

  return (
    <div className="app">
      <nav className="navbar">
        <div className="container">
          <a className="nav-brand" href="#hero">
            <svg width="24" height="24" viewBox="0 0 32 32" fill="none">
              <rect width="32" height="32" rx="8" fill="#11111A" />
              <path
                d="M16 8 L16 24 M10 16 L22 16 M16 12 L16 20 M6 16 L26 16"
                stroke="#F41458"
                strokeWidth="1.5"
              />
              <circle cx="16" cy="16" r="4" fill="#F41458" />
            </svg>
            <span>MediaTools</span>
          </a>
          <div className="nav-menu">
            <a href="#hero" className={`nav-link ${activeSection === 'hero' ? 'active' : ''}`} onClick={() => setActiveSection('hero')}>
              Home
            </a>
            <a href="#tools" className={`nav-link ${activeSection === 'tools' ? 'active' : ''}`} onClick={() => setActiveSection('tools')}>
              Tools
            </a>
            <a href="#about" className={`nav-link ${activeSection === 'about' ? 'active' : ''}`} onClick={() => setActiveSection('about')}>
              About
            </a>
            <a href="#faq" className={`nav-link ${activeSection === 'faq' ? 'active' : ''}`} onClick={() => setActiveSection('faq')}>
              FAQs
            </a>
          </div>
          <div className="nav-actions">
            <button className="nav-btn search-btn" aria-label="Search">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="11" cy="11" r="8" />
                <path d="M21 21l-4.35-4.35" />
              </svg>
            </button>
            <button className="nav-btn theme-btn" id="themeBtn" aria-label="Toggle theme">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M21 12.79A9 9 0 1111.21 3 7 7 0 0121 12.79" />
              </svg>
            </button>
          </div>
        </div>
      </nav>

      <main>
        <section id="hero" className="hero">
          <div className="container">
            <div className="hero-grid">
              <div className="hero-copy">
                <span className="hero-badge">Fast · Free · No Signup</span>
                <h1 className="hero-title">
                  Pick a tool.<br />
                  Open a file.<br />
                  Done<span className="accent">.</span>
                </h1>
                <p className="hero-desc">
                  PDF, image, video, and audio files are processed directly in
                  your browser. Nothing is uploaded to any server.
                </p>
                <div className="hero-actions">
                  <a href="#tools" className="btn btn-primary">
                    Get Started
                  </a>
                </div>
              </div>
              <div className="hero-visual">
                <div className="dropzone">
                  <div className="dropzone-icon">
                    <svg
                      width="32"
                      height="32"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="#F41458"
                      strokeWidth="2"
                    >
                      <path d="M3.05 17L22 19.94" />
                      <path d="M3.52 7.69l13.18 2.73" />
                      <path d="M16.95 15.25A7 7 0 0112 16.41a7 7 0 01-6.6-3.96" />
                      <path d="M12 16.41V11.88" />
                    </svg>
                  </div>
                  <p className="dropzone-text">Drop your file here</p>
                  <p className="dropzone-hint">or click to browse</p>
                  <p className="dropzone-formats">PDF · JPG · PNG · MP4 · MP3 · WAV</p>
                  <input
                    type="file"
                    id="heroFileInput"
                    className="dropzone-input"
                    multiple
                    accept=".pdf,.jpg,.jpeg,.png,.gif,.webp,.mp4,.webm,.mov,.mp3,.wav,.flac,.ogg,.m4a"
                  />
                  <div className="selected-file" id="selectedFile" style={{ display: 'none' }}>
                    <span className="selected-name" id="selectedName"></span>
                    <span className="selected-size" id="selectedSize"></span>
                    <button className="selected-remove" id="selectedRemove">&times;</button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section id="tools" className="tools-section">
          <div className="container">
            <div className="section-head">
              <h2 className="section-title">Powerful Tools at Your Fingertips</h2>
              <p className="section-desc">Simple. Fast. Reliable.</p>
            </div>
            <div className="category-grid">
              <div className="category-card" data-accent="pink" data-section="pdf">
                <div className="category-icon">📄</div>
                <h3 className="category-title">PDF Tools</h3>
                <p className="category-desc">Merge, split, compress, convert, sign, and secure PDFs</p>
                <a href="#pdf-tools" className="category-link">
                  Explore <span className="arrow">→</span>
                </a>
              </div>
              <div className="category-card" data-accent="purple" data-section="image">
                <div className="category-icon">🖼️</div>
                <h3 className="category-title">Image Tools</h3>
                <p className="category-desc">Resize, convert, compress, crop, enhance, and scan</p>
                <a href="#image-tools" className="category-link">
                  Explore <span className="arrow">→</span>
                </a>
              </div>
              <div className="category-card" data-accent="blue" data-section="video">
                <div className="category-icon">🎬</div>
                <h3 className="category-title">Video Tools</h3>
                <p className="category-desc">Convert, compress, trim, merge, rotate, GIF maker</p>
                <a href="#video-tools" className="category-link">
                  Explore <span className="arrow">→</span>
                </a>
              </div>
              <div className="category-card" data-accent="teal" data-section="audio">
                <div className="category-icon">🎵</div>
                <h3 className="category-title">Audio Tools</h3>
                <p className="category-desc">Convert, compress, cut, merge, normalize, edit</p>
                <a href="#audio-tools" className="category-link">
                  Explore <span className="arrow">→</span>
                </a>
              </div>
            </div>
          </div>
        </section>

        <PDFSection />
        <ImageSection />
        <VideoSection />
        <AudioSection />
        <AboutSection />
      </main>
    </div>
  )
}

export default App
