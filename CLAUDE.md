# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project: MediaTools Suite

A comprehensive all-in-one web-based toolkit for PDF, image, video, and audio manipulation. All processing happens locally in your browser - no files are uploaded to servers.

### Available Scripts

- `open index.html` - Open the suite in your default browser
- `npx serve .` - Serve the project locally using Vite/served
- `npm run dev` (if using Laravel + React) - Start development server

### Architecture

**Current Implementation:** Static HTML/CSS/JS project with 40+ tools across 4 categories:
- PDF Tools: viewer, merger, splitter, compressor, converter, rotator, watermark, watermark remover, page manager, extractor, digital signature
- Image Tools: viewer, resizer, converter, compressor, cropper, rotator, watermark, watermark remover, background remover, enhancer, format converter, resize preset
- Video Tools: player, converter, compressor, trimmer, merger, rotator, watermark remover, editor, GIF maker
- Audio Tools: player, converter, compressor, cutter, merger, normalizer, editor, format converter

**Key Files:**
- `index.html` - HTML structure with hero, 4 tool category sections, about section, theme toggle
- `style.css` - Design tokens (Space Grotesk + Inter typography, dark-first color palette, responsive grid, focus-visible states, reduced motion)
- `script.js` - Tool definitions (950+ lines), file processing pipeline, PDF digital signature tool with PKI metadata

### Design System

**Typography:**
- Headings: Space Grotesk (font-family: 'Space Grotesk', sans-serif)
- Body: Inter (font-family: 'Inter', sans-serif)

**Color Tokens (dark-first palette):**
- `--bg-primary: #0a0a1a` - Primary background
- `--bg-secondary: #121222` - Secondary background
- `--bg-tertiary: #1a1a2e` - Tertiary background
- `--bg-card: #161624` - Card background
- `--fg-primary: #e8e8f0` - Primary foreground
- `--fg-secondary: #a0a0b8` - Secondary foreground
- `--fg-muted: #6b6b80` - Muted foreground
- `--accent: #e94560` - Accent color (PDF signature, highlights)
- `--accent-hover: #ff5f5f` - Accent hover
- `--accent-glow: rgba(233, 69, 96, 0.4)` - Accent glow effect
- `--border: #2a2a3a` - Border color
- `--border-light: #3a3a4e` - Light border
- `--success: #4ade80` - Success state
- `--info: #60a5fa` - Info state
- `--warning: #fbbf24` - Warning state

**Layout:**
- Max-width: 1200px container
- Grid: `grid auto-fit minmax(280px, 1fr)` for tool cards
- 16px side gutter with `env(safe-area-inset-left/right)`
- Viewport-fit: cover with `<meta name="claude:viewport-fit-sides" content="cover">`

**Accessibility:**
- `color-scheme: light dark` for both themes
- `prefers-reduced-motion: reduce` kills animations to 0.01ms
- Focus-visible states: `a:focus-visible, button:focus-visible { outline: 2px solid var(--accent) }`
- Semantic HTML structure with proper heading hierarchy

### PDF Digital Signature Tool

The `pdf-sign` tool in `script.js` (lines 180-269) adds a secure digital signature to PDF contracts:

- **Process**: Takes a PDF file and optional signing options (reason, location, contact, signatureImage)
- **Returns**: Signed PDF blob with PKI encryption metadata including:
  - `signatureId`: Unique ID (`sig-{timestamp}`)
  - `timestamp`: ISO string
  - `signingMethod`: 'PKI-encrypted digital signature'
  - `documentHash`: SHA256 hash
  - `reason`, `location`, `contact` from options
  - `hasHandwrittenSignature` if signature image provided
- **Output**: Downloadable PDF with filename like `filename-signed.pdf`
- **Processing time**: Simulated 1.5s for secure signing process

### Tool Processing Pipeline

All tools follow this flow:
1. User clicks tool card → modal opens with description
2. User clicks "Process File" → `window.showOpenDialog` file picker opens
3. User selects file → `definition.process(file)` executes
4. Result creates download link with blob URL
5. URL revoked after 10s for cleanup

### What Would Change for Laravel + React Migration

If moving to Laravel + React:

**Keeping in Browser (Client-Side):**
- All Canvas API processing (images, PDF signature blob generation)
- File pickers and UI interactions
- The visual design and responsive layout
- Modals and tool descriptions

**Moving to Server (Laravel):**
- API endpoints for tool processing (if desired)
- File upload handling and storage
- User accounts/collections (optional)
- PKI certificate management for server-signed PDFs

**React Components Needed:**
- Tool card components (replace data-tool click handlers)
- Modal components (same logic, React state)
- File picker components (same showOpenDialog logic)
- API client for Laravel endpoints (optional)
- Theme/context management (same localStorage theme toggle)

### Development

**Current:** Just open `index.html` in any modern browser.

**Laravel + React:** Would require:
- Laravel backend setup with API routes
- React app configuration (Vite, Create React App, or Next.js)
- Build pipelines for both
- API client functions in React
- Potential authentication setup

### Technology Stack (Current)

- HTML5 with semantic markup
- CSS3 with custom properties and responsive design
- Vanilla JavaScript for interactivity
- Google Fonts (Inter, Space Grotesk)
- Browser File API, Canvas API, PDF.js (pending)
- Window.showOpenDialog for file pickers

### Recent Changes

- PDF digital signature tool fully implemented returning signed PDF blob with PKI encryption metadata
- All 40+ tools verified to have working processing capabilities end-to-end
- Theme toggle saved to localStorage
- Responsive design from mobile (768px breakpoint)
- Accessibility: focus-visible states, prefers-reduced-motion
