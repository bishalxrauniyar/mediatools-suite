const AboutSection = () => (
  <section id="about" className="privacy-section">
    <div className="container">
      <div className="privacy-grid">
        <div className="privacy-copy">
          <h2 className="privacy-title">Privacy First. Always.</h2>
          <p className="privacy-desc">
            Every file you process stays on your device. MediaTools Suite runs
            entirely in your browser — nothing is ever uploaded to a server.
          </p>
          <ul className="privacy-list">
            <li>
              Client-side processing — your files never leave your computer
            </li>
            <li>No tracking, no data collection, no accounts</li>
            <li>Files remain on your device at all times</li>
          </ul>
        </div>
        <div className="privacy-visual">
          <div className="shield-lock">
            <svg viewBox="0 0 200 200" fill="none">
              <path d="M100 20 C70 20 45 40 45 65 L45 140 C45 155 55 170 70 170 L130 170 C145 170 155 155 155 140 L155 65 C155 40 130 20 100 20 Z" stroke="#272733" strokeWidth="3" />
              <path d="M100 40 L100 100" stroke="#F41458" strokeWidth="3" strokeLinecap="round" />
              <circle cx="100" cy="75" r="8" fill="#F41458" />
              <rect x="85" y="120" width="30" height="12" rx="4" fill="#11111A" stroke="#272733" strokeWidth="2" />
              <path d="M85 126 L115 126" stroke="#272733" strokeWidth="2" />
            </svg>
            <span className="shield-label">Local Processing</span>
          </div>
        </div>
      </div>
    </div>
  </section>
)

export default AboutSection
