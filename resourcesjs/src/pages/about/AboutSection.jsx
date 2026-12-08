import { useState } from 'react';

const AboutSection = () => {
  const [isDark, setIsDark] = useState(() => {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('theme') === 'dark';
    }
    return false;
  });

  const toggleTheme = () => {
    setIsDark(!isDark);
    if (typeof window !== 'undefined') {
      localStorage.setItem('theme', isDark ? 'light' : 'dark');
      document.documentElement.classList.toggle('dark', !isDark);
    }
  };

  return (
    <section id="about" className="tools-section">
      <div className="section-header">
        <h2>About MediaTools Suite</h2>
        <p>An all-in-one web-based toolkit for PDF, image, video, and audio manipulation</p>
      </div>
      <div className="about-content">
        <p>MediaTools Suite is a comprehensive toolkit designed to handle all your document and media processing needs directly in the browser.</p>
        <p>All processing happens locally - no files are uploaded to servers, ensuring your privacy and data security.</p>
        <p>Features include:</p>
        <ul>
          <li>PDF tools: viewer, merger, splitter, compressor, converter, rotator, watermark, watermark remover, page manager, extractor, and digital signature</li>
          <li>Image tools: viewer, resizer, converter, compressor, cropper, rotator, watermark, watermark remover, background remover, enhancer, format converter, and resize presets</li>
          <li>Video tools: player, converter, compressor, trimmer, merger, rotator, watermark remover, editor, and GIF maker</li>
          <li>Audio tools: player, converter, compressor, cutter, merger, normalizer, editor, and format converter</li>
        </ul>
        <button className="btn btn-primary" onClick={toggleTheme}>
          {isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
        </button>
      </div>
    </section>
  );
};

export default AboutSection;