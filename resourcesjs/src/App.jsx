import { createRoot } from 'react-dom/client';
import './style.css';
import PDFSection from '@/pages/pdf/PDFSection';
import ImageSection from '@/pages/image/ImageSection';
import VideoSection from '@/pages/video/VideoSection';
import AudioSection from '@/pages/audio/AudioSection';
import AboutSection from '@/pages/about/AboutSection';

const App = () => {
  return (
    <div className="app">
      <PDFSection />
      <ImageSection />
      <VideoSection />
      <AudioSection />
      <AboutSection />
    </div>
  );
};

export default App;