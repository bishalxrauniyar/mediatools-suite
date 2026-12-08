# MediaTools Suite

A comprehensive all-in-one web-based toolkit for working with PDF documents, images, videos, and audio files. **All processing happens locally in your browser** — no files are uploaded to servers, ensuring your files remain private and secure.

## 🚀 Features

### PDF Tools (12)
- **PDF Viewer** — render PDF pages to images
- **PDF Merger** — merge multiple PDFs into one (Pro)
- **PDF Splitter** — split by page or custom range (Pro)
- **PDF Compressor** — light/medium/strong compression levels (Pro)
- **PDF Converter** — PDF → JPG/PNG/TXT (all pages) (Pro)
- **PDF Rotator** — rotate all or selected pages (Pro)
- **PDF Watermark** — text watermark with opacity & position (Pro)
- **PDF Watermark Remover** — remove annotations (Pro)
- **PDF Page Manager** — reverse, delete, rotate pages (Pro)
- **PDF Extractor** — extract text/images/metadata (Pro)
- **PDF Digital Signature** — PKI-style signing + handwritten signature image (Pro)
- **PDF Password** — protect/unlock (metadata-level) (Pro)

### Image Tools (13)
- **Image Viewer** — inspect dimensions & format
- **Image Resizer** — custom size, aspect ratio, quality, upscale toggle (Pro)
- **Image Converter** — PNG/JPG/WEBP/GIF/BMP (Pro)
- **Image Compressor** — quality, progressive, strip metadata (Pro)
- **Image Cropper** — X/Y/W/H with aspect-ratio lock (Pro)
- **Image Rotator** — rotate + flip horizontal/vertical (Pro)
- **Image Watermark** — text/image watermark, opacity, position/tile (Pro)
- **Image Watermark Remover** — strength-based removal (Pro)
- **Background Remover** — threshold + edge refine (Pro)
- **Image Enhancer** — brightness/contrast/saturation/sharpen (Pro)
- **Format Converter** — all formats with quality control (Pro)
- **Resize Preset** — Instagram/Facebook/YouTube/Twitter sizes (Pro)
- **Cam Scanner** — B&W/grayscale/color/photo modes, auto-crop, deskew, enhance (Pro)

### Video Tools (9) — powered by ffmpeg.wasm
- **Video Player** — preview video
- **Video Converter** — MP4/WEBM, resolution, CRF (Pro)
- **Video Compressor** — CRF, resolution, audio bitrate (Pro)
- **Video Trimmer** — start/end, fast copy (no re-encode) (Pro)
- **Video Merger** — concat with optional crossfade (Pro)
- **Video Rotator** — rotate + flip (Pro)
- **Video Watermark Remover** — delogo filter (Pro)
- **Video Editor** — resize, CRF, audio normalize (Pro)
- **GIF Maker** — FPS, width, loop (Pro)

### Audio Tools (8) — powered by ffmpeg.wasm
- **Audio Player** — preview audio
- **Audio Converter** — MP3/WAV/OGG/AAC, bitrate, sample rate (Pro)
- **Audio Compressor** — bitrate, channels, sample rate (Pro)
- **Audio Cutter** — trim with fade in/out (Pro)
- **Audio Merger** — gapless, crossfade, loudness normalize (Pro)
- **Audio Normalizer** — LUFS & true peak (Pro)
- **Audio Editor** — high/low-pass filters, volume gain (Pro)
- **Format Converter** — WAV/MP3/OGG with bitrate (Pro)

## 🛡️ Privacy
All processing is **client-side** using browser APIs (File API, Canvas API, pdf-lib, pdf.js, ffmpeg.wasm). Nothing leaves your device.

## 📦 Tech Stack
- HTML5, CSS3 (custom properties, Space Grotesk + Inter), Vanilla JS
- [pdf-lib](https://pdf-lib.js.org/) — PDF creation/modification
- [pdf.js](https://mozilla.github.io/pdf.js/) — PDF rendering
- [ffmpeg.wasm](https://ffmpegwasm.netlify.app/) — video/audio processing
- Google Fonts

## 🏃‍♂️ Getting Started

Open `index.html` in any modern browser, or serve locally:

```bash
npx serve .
```

> **Note:** Video and audio tools (ffmpeg.wasm) require the page to be served with `Cross-Origin-Opener-Policy: same-origin` and `Cross-Origin-Embedder-Policy: require-corp` headers. Config files are included:
> - `_headers` (Netlify)
> - `netlify.toml` (Netlify)
> - `vercel.json` (Vercel)

Image and PDF tools work without these headers.

## 🚀 Deploy

- **Netlify:** drag & drop the folder, or connect this repo (`netlify.toml` sets COOP/COEP)
- **Vercel:** import this repo (`vercel.json` sets COOP/COEP)
- **GitHub Pages:** works for PDF/image tools; video/audio need a server with COOP/COEP headers

## 📄 License

ISC
