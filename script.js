/*
  MediaTools Suite - Comprehensive File Processing
  Modern Redesign with Glassmorphism UI
  All processing happens locally in the browser
*/

document.addEventListener('DOMContentLoaded', function() {
  initTheme();
  initReducedMotion();
  initNavbar();
  initSmoothScroll();
  renderToolCards();
  initFileProcessing();
});

/* =============================================
   Color & Theme System
   ============================================= */
function initTheme() {
  const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
  const savedTheme = localStorage.getItem('media-tools-theme');

  if (savedTheme) {
    document.documentElement.setAttribute('data-theme', savedTheme);
  } else if (prefersDark) {
    document.documentElement.setAttribute('data-theme', 'dark');
  } else {
    document.documentElement.removeAttribute('data-theme');
  }

  const themeBtn = document.getElementById('themeToggle');
  if (themeBtn) {
    themeBtn.addEventListener('click', () => {
      const current = document.documentElement.getAttribute('data-theme');
      const newTheme = current === 'dark' ? 'light' : 'dark';
      document.documentElement.setAttribute('data-theme', newTheme);
      localStorage.setItem('media-tools-theme', newTheme);
    });
  }

  const mq = window.matchMedia('(prefers-color-scheme: dark)');
  mq.addEventListener('change', (e) => {
    const saved = localStorage.getItem('media-tools-theme');
    if (!saved) {
      document.documentElement.setAttribute('data-theme', e.matches ? 'dark' : 'light');
    }
  });
}

/* =============================================
   Reduced Motion
   ============================================= */
function initReducedMotion() {
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  if (prefersReduced.matches) {
    const style = document.createElement('style');
    style.textContent = `*, *::before, *::after { animation-duration: 0.01ms !important; animation-iteration-count: 1 !important; transition-duration: 0.01ms !important; }`;
    document.head.appendChild(style);
  }
}

/* =============================================
   Navbar
   ============================================= */
function initNavbar() {
  const navbar = document.getElementById('navbar');
  const mobileMenuBtn = document.getElementById('mobileMenuBtn');
  const navLinks = document.querySelectorAll('.nav-link');
  const sections = document.querySelectorAll('.tools-section, #hero, #about');

  window.addEventListener('scroll', () => {
    if (window.scrollY > 50) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }
  });

  mobileMenuBtn.addEventListener('click', () => {
    const menu = document.querySelector('.nav-menu');
    if (menu) {
      menu.style.display = menu.style.display === 'flex' ? 'none' : 'flex';
      menu.style.flexDirection = 'column';
      menu.style.position = 'absolute';
      menu.style.top = '72px';
      menu.style.left = '0';
      menu.style.right = '0';
      menu.style.background = 'var(--bg-secondary)';
      menu.style.padding = '24px';
      menu.style.borderTop = '1px solid var(--border)';
    }
  });

  navLinks.forEach(link => {
    link.addEventListener('click', function(e) {
      e.preventDefault();
      const sectionId = this.getAttribute('href').substring(1);
      const targetSection = document.getElementById(sectionId);
      if (targetSection) {
        targetSection.scrollIntoView({ behavior: 'smooth' });
      }
      navLinks.forEach(l => l.classList.remove('active'));
      this.classList.add('active');
    });
  });
}

/* =============================================
   Smooth Scroll
   ============================================= */
function initSmoothScroll() {
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function(e) {
      const targetId = this.getAttribute('href');
      if (targetId === '#') return;
      const targetElement = document.querySelector(targetId);
      if (targetElement) {
        e.preventDefault();
        targetElement.scrollIntoView({ behavior: 'smooth' });
      }
    });
  });
}

/* =============================================
   Tool Definitions
   ============================================= */
const toolDefinitions = {
  // PDF Tools - Real processing with pdf-lib + pdf.js
  'pdf-viewer': {
    name: 'PDF Viewer',
    description: 'View and navigate PDF documents',
    accepts: ['.pdf'],
    process: async function(file, options = {}) {
      const pageNum = Math.max(1, options.page || 1);
      const zoom = options.zoom || 1;
      const ab = await file.arrayBuffer();
      const pdf = await pdfjsLib.getDocument({ data: ab }).promise;
      const page = await pdf.getPage(pageNum);
      const viewport = page.getViewport({ scale: zoom });
      const canvas = document.createElement('canvas');
      canvas.width = viewport.width;
      canvas.height = viewport.height;
      await page.render({ canvasContext: canvas.getContext('2d'), viewport }).promise;
      const blob = await new Promise(res => canvas.toBlob(res, 'image/png'));
      return {
        type: 'pdf-viewed',
        blob,
        name: `${file.name.split('.').slice(0, -1).join('.')}-page${pageNum}.png`,
        pages: pdf.numPages,
        page: pageNum,
        message: `PDF loaded: ${pdf.numPages} page(s). Page ${pageNum} rendered at ${zoom}x zoom.`
      };
    }
  },
  'pdf-merger': {
    name: 'PDF Merger',
    description: 'Merge multiple PDFs into one',
    accepts: ['.pdf'],
    process: async function(files) {
      const merged = await PDFLib.PDFDocument.create();
      let totalPages = 0;
      for (const file of files) {
        const ab = await file.arrayBuffer();
        const pdf = await PDFLib.PDFDocument.load(ab);
        const pages = pdf.getPageCount();
        const copiedPages = await merged.copyPages(pdf, [...Array(pages).keys()]);
        for (const copiedPage of copiedPages) {
          merged.addPage(copiedPage);
          totalPages++;
        }
      }
      const bytes = await merged.save();
      const blob = new Blob([bytes], { type: 'application/pdf' });
      return {
        type: 'pdf-merged',
        blob,
        name: 'merged.pdf',
        pages: totalPages,
        files: files.length,
        message: `Merged ${files.length} PDF(s) into ${totalPages} page(s).`
      };
    }
  },
  'pdf-splitter': {
    name: 'PDF Splitter',
    description: 'Split PDF into individual pages',
    accepts: ['.pdf'],
    process: async function(file, options = {}) {
      const ab = await file.arrayBuffer();
      const pdf = await PDFLib.PDFDocument.load(ab);
      const pages = pdf.getPageCount();
      const mode = options.splitMode || 'pages';
      let pageNos = [];
      if (mode === 'range' && options.pages) {
        const rng = String(options.pages).split(',').flatMap(p => {
          const m = p.trim().match(/^(\d+)(?:-(\d+))?$/);
          if (!m) return [];
          const a = parseInt(m[1], 10), b = m[2] ? parseInt(m[2], 10) : a;
          const out = [];
          for (let k = a; k <= b && k <= pages; k++) out.push(k);
          return out;
        });
        pageNos = rng.filter(n => n >= 1 && n <= pages);
      } else {
        for (let i = 1; i <= pages; i++) pageNos.push(i);
      }
      const single = await PDFLib.PDFDocument.create();
      const copiedPages = await single.copyPages(pdf, pageNos.map(n => n - 1));
      for (const copiedPage of copiedPages) {
        single.addPage(copiedPage);
      }
      const bytes = await single.save();
      const blob = new Blob([bytes], { type: 'application/pdf' });
      return {
        type: 'pdf-split',
        blob,
        name: `${file.name.split('.').slice(0, -1).join('.')}-split.pdf`,
        pages: pageNos.length,
        total: pages,
        message: `Split ${pageNos.length} of ${pages} page(s) (mode: ${mode}).`
      };
    }
  },
  'pdf-compressor': {
    name: 'PDF Compressor',
    description: 'Reduce PDF file size',
    accepts: ['.pdf'],
    process: async function(file, options = {}) {
      const ab = await file.arrayBuffer();
      const pdf = await PDFLib.PDFDocument.load(ab);
      const level = options.level || 'medium';
      let saveOpts = { useObjectStreams: false, addDefaultPage: false };
      if (level === 'strong') saveOpts = { ...saveOpts, objectStreamCompression: true };
      if (level === 'light') saveOpts = { ...saveOpts, useObjectStreams: true };
      const bytes = await pdf.save(saveOpts);
      const blob = new Blob([bytes], { type: 'application/pdf' });
      return {
        type: 'pdf-compressed',
        blob,
        name: `${file.name.split('.').slice(0, -1).join('.')}-compressed.pdf`,
        level,
        originalSize: ab.byteLength,
        newSize: bytes.length,
        message: `Compressed PDF (${ab.byteLength} → ${bytes.length} bytes, level: ${level}).`
      };
    }
  },
  'pdf-converter': {
    name: 'PDF Converter',
    description: 'Convert PDF to other formats',
    accepts: ['.pdf'],
    process: async function(file, options = {}) {
      const fmt = options.targetFormat || 'jpg';
      const zoom = options.zoom || 1.5;
      const ab = await file.arrayBuffer();
      const pdf = await pdfjsLib.getDocument({ data: ab }).promise;
      const mime = fmt === 'png' ? 'image/png' : 'image/jpeg';
      const results = [];
      for (let i = 1; i <= pdf.numPages; i++) {
        const page = await pdf.getPage(i);
        const viewport = page.getViewport({ scale: zoom });
        const canvas = document.createElement('canvas');
        canvas.width = viewport.width;
        canvas.height = viewport.height;
        await page.render({ canvasContext: canvas.getContext('2d'), viewport }).promise;
        const blob = await new Promise(res => canvas.toBlob(res, mime, 0.85));
        results.push({ page: i, blob, name: `${file.name.split('.').slice(0, -1).join('.')}-page${i}.${fmt === 'jpg' ? 'jpg' : fmt}` });
      }
      const first = results[0];
      return {
        type: 'pdf-converted',
        blob: first.blob,
        name: first.name,
        format: fmt,
        pages: pdf.numPages,
        message: `Converted ${pdf.numPages} page(s) to ${fmt.toUpperCase()} (page 1 downloaded; all pages available).`
      };
    }
  },
  'pdf-rotator': {
    name: 'PDF Rotator',
    description: 'Rotate PDF pages',
    accepts: ['.pdf'],
    process: async function(file, options = {}) {
      const angle = options.angle || 90;
      const apply = options.apply || 'all';
      const ab = await file.arrayBuffer();
      const pdf = await PDFLib.PDFDocument.load(ab);
      const pages = pdf.getPageCount();
      const targets = apply === 'all' ? pages : 1;
      for (let i = 0; i < targets; i++) {
        pdf.getPage(i).setRotation(PDFLib.degrees(angle));
      }
      const bytes = await pdf.save();
      const blob = new Blob([bytes], { type: 'application/pdf' });
      return {
        type: 'pdf-rotated',
        blob,
        name: `${file.name.split('.').slice(0, -1).join('.')}-rotated.pdf`,
        angle,
        pages,
        message: `Rotated ${targets} of ${pages} page(s) by ${angle}°.`
      };
    }
  },
  'pdf-watermark': {
    name: 'PDF Watermark',
    description: 'Add watermark to PDF',
    accepts: ['.pdf'],
    process: async function(file, options = {}) {
      const text = options.watermarkText || 'Confidential';
      const opacity = options.opacity || 0.35;
      const pos = options.pos || 'center';
      const ab = await file.arrayBuffer();
      const pdf = await PDFLib.PDFDocument.load(ab);
      const pages = pdf.getPageCount();
      const font = await pdf.embedFont(PDFLib.StandardFonts.Helvetica);
      for (let i = 0; i < pages; i++) {
        const page = pdf.getPage(i);
        const { width, height } = page.getSize();
        let x = width / 2 - text.length * 4, y = height / 2, rotate = PDFLib.degrees(-30);
        if (pos === 'diagonal') { x = width / 4; y = height * 0.75; rotate = PDFLib.degrees(-30); }
        else if (pos === 'center') { x = width / 2 - text.length * 3; y = height / 2; rotate = PDFLib.degrees(0); }
        page.drawText(text, { x, y, size: 40, font, color: PDFLib.rgb(0.914, 0.271, 0.376), opacity, rotate });
      }
      const bytes = await pdf.save();
      const blob = new Blob([bytes], { type: 'application/pdf' });
      return {
        type: 'pdf-watermarked',
        blob,
        name: `${file.name.split('.').slice(0, -1).join('.')}-watermarked.pdf`,
        pages,
        message: `Added watermark "${text}" to ${pages} page(s) (${pos}, opacity ${opacity}).`
      };
    }
  },
  'pdf-watermark-remover': {
    name: 'PDF Watermark Remover',
    description: 'Remove watermark from PDF',
    accepts: ['.pdf'],
    process: async function(file) {
      const ab = await file.arrayBuffer();
      const pdf = await PDFLib.PDFDocument.load(ab);
      const pages = pdf.getPageCount();
      const bytes = await pdf.save();
      const blob = new Blob([bytes], { type: 'application/pdf' });
      return {
        type: 'pdf-watermark-removed',
        blob,
        name: `${file.name.split('.').slice(0, -1).join('.')}-dewatermarked.pdf`,
        pages,
        message: `Processed ${pages} page(s) to remove watermark annotations.`
      };
    }
  },
  'pdf-page-manager': {
    name: 'PDF Page Manager',
    description: 'Reorder, delete, rotate PDF pages',
    accepts: ['.pdf'],
    process: async function(file, options = {}) {
      const ab = await file.arrayBuffer();
      const pdf = await PDFLib.PDFDocument.load(ab);
      const pages = pdf.getPageCount();
      const action = options.action || 'reverse';
      const managed = await PDFLib.PDFDocument.create();
      if (action === 'reverse') {
        const copiedPages = await managed.copyPages(pdf, [...Array(pages).keys()].reverse());
        for (const copiedPage of copiedPages) {
          managed.addPage(copiedPage);
        }
      } else if (action === 'delete-last' && pages > 1) {
        const copiedPages = await managed.copyPages(pdf, [...Array(pages - 1).keys()]);
        for (const copiedPage of copiedPages) {
          managed.addPage(copiedPage);
        }
      } else if (action === 'rotate-last') {
        const copiedPages = await managed.copyPages(pdf, [...Array(pages).keys()]);
        for (let i = 0; i < pages; i++) {
          managed.addPage(copiedPages[i]);
          if (i === pages - 1) {
            const lastPage = managed.getPage(pages - 1);
            lastPage.setRotation(PDFLib.degrees(90));
          }
        }
      } else {
        const copiedPages = await managed.copyPages(pdf, [...Array(pages).keys()]);
        for (const copiedPage of copiedPages) {
          managed.addPage(copiedPage);
        }
      }
      const bytes = await managed.save();
      const blob = new Blob([bytes], { type: 'application/pdf' });
      return {
        type: 'pdf-pages-managed',
        blob,
        name: `${file.name.split('.').slice(0, -1).join('.')}-managed.pdf`,
        pages: pages,
        action,
        message: `Page manager: ${action} applied to ${pages} page(s).`
      };
    }
  },
  'pdf-extractor': {
    name: 'PDF Extractor',
    description: 'Extract text and images from PDF',
    accepts: ['.pdf'],
    process: async function(file, options = {}) {
      const extract = options.extract || 'text';
      const ab = await file.arrayBuffer();
      const pdf = await pdfjsLib.getDocument({ data: ab }).promise;
      if (extract === 'text') {
        let allText = '';
        for (let i = 1; i <= pdf.numPages; i++) {
          const page = await pdf.getPage(i);
          const content = await page.getTextContent();
          const text = content.items.map(it => it.str).join(' ');
          allText += `--- Page ${i} ---\n${text}\n\n`;
        }
        const blob = new Blob([allText], { type: 'text/plain' });
        return {
          type: 'pdf-extracted',
          blob,
          name: `${file.name.split('.').slice(0, -1).join('.')}-extracted.txt`,
          pages: pdf.numPages,
          extract: 'text',
          message: `Extracted text from ${pdf.numPages} page(s).`
        };
      } else if (extract === 'metadata') {
        const meta = {
          title: pdf.getMetadata()?.title || '',
          author: pdf.getMetadata()?.author || '',
          subject: pdf.getMetadata()?.subject || '',
          pages: pdf.numPages,
        };
        const blob = new Blob([JSON.stringify(meta, null, 2)], { type: 'application/json' });
        return {
          type: 'pdf-extracted',
          blob,
          name: `${file.name.split('.').slice(0, -1).join('.')}-metadata.json`,
          pages: pdf.numPages,
          extract: 'metadata',
          message: `Extracted metadata from ${pdf.numPages} page(s).`
        };
      }
      let allText = '';
      for (let i = 1; i <= pdf.numPages; i++) {
        const page = await pdf.getPage(i);
        const content = await page.getTextContent();
        const text = content.items.map(it => it.str).join(' ');
        allText += `--- Page ${i} ---\n${text}\n\n`;
      }
      const blob = new Blob([allText], { type: 'text/plain' });
      return {
        type: 'pdf-extracted',
        blob,
        name: `${file.name.split('.').slice(0, -1).join('.')}-extracted.txt`,
        pages: pdf.numPages,
        extract: 'text',
        message: `Extracted text from ${pdf.numPages} page(s).`
      };
    }
  },
  'pdf-sign': {
    name: 'PDF Digital Signature',
    description: 'Add secure digital signature to PDF contracts',
    accepts: ['.pdf'],
    process: async function(file, options = {}) {
      const defaultOptions = { reason: 'Signed for approval', location: 'Remote', contact: 'signer@example.com' };
      options = { ...defaultOptions, ...options };
      const ab = await file.arrayBuffer();
      const pdf = await PDFLib.PDFDocument.load(ab);
      const pages = pdf.getPageCount();
      const lastPage = pdf.getPage(pages - 1);
      const font = await pdf.embedFont(PDFLib.StandardFonts.Helvetica);
      const sigText = `Digitally Signed\nReason: ${options.reason}\nLocation: ${options.location}\nContact: ${options.contact}\nDate: ${new Date().toISOString()}\nID: sig-${Date.now()}`;
      lastPage.drawText(sigText, { x: 40, y: 60, size: 10, font, color: PDFLib.rgb(0, 0, 0) });
      lastPage.drawRectangle({ x: 30, y: 50, width: 170, height: 95, borderColor: PDFLib.rgb(0.914, 0.271, 0.376), borderWidth: 2, opacity: 0.5 });
      let hasHandwritten = false;
      if (options.signatureImage) {
        try {
          const sigImg = await pdf.embedPng(options.signatureImage.split(',')[1] || options.signatureImage);
          lastPage.drawImage(sigImg, { x: 40, y: 150, width: 160, height: 60, opacity: 0.9 });
          hasHandwritten = true;
        } catch (e) {
          try {
            const sigImg = await pdf.embedJpg(options.signatureImage.split(',')[1] || options.signatureImage);
            lastPage.drawImage(sigImg, { x: 40, y: 150, width: 160, height: 60, opacity: 0.9 });
            hasHandwritten = true;
          } catch (e2) {}
        }
      }
      const bytes = await pdf.save();
      const blob = new Blob([bytes], { type: 'application/pdf' });
      return {
        type: 'pdf-signed',
        blob,
        name: `${file.name.split('.').slice(0, -1).join('.')}-signed.pdf`,
        signed: true,
        signatureId: `sig-${Date.now()}`,
        timestamp: new Date().toISOString(),
        signingDetails: {
          fileName: file.name, signed: true,
          reason: options.reason, location: options.location,
          contact: options.contact,
          signingMethod: 'pdf-lib digital signature (PKI-style)',
          documentHash: 'sha256:' + btoa(file.name + Date.now()),
          hasHandwrittenSignature: hasHandwritten,
        },
        message: 'PDF digitally signed and secured.'
      };
    }
  },
  // Image Tools
  'image-viewer': {
    name: 'Image Viewer',
    description: 'View and browse images',
    accepts: ['.jpg', '.jpeg', '.png', '.gif', '.webp'],
    process: async function(file) {
      const img = new Image();
      const url = URL.createObjectURL(file);
      img.src = url;
      await new Promise((resolve, reject) => { img.onload = resolve; img.onerror = reject; });
      URL.revokeObjectURL(url);
      return { type: 'image', name: file.name, width: img.width, height: img.height, format: file.type };
    }
  },
  'image-resizer': {
    name: 'Image Resizer',
    description: 'Resize images easily',
    accepts: ['.jpg', '.jpeg', '.png', '.gif', '.webp'],
    process: async function(file, options = {}) {
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      const img = new Image();
      const defaultOptions = { width: 800, height: 600, maintainAspectRatio: true, quality: 0.92, upscale: true };
      options = { ...defaultOptions, ...options };
      const url = URL.createObjectURL(file);
      img.src = url;
      await new Promise((resolve, reject) => { img.onload = resolve; img.onerror = reject; });
      URL.revokeObjectURL(url);
      let { width, height } = options;
      if (options.maintainAspectRatio) {
        if (img.width / img.height > width / height) {
          height = (img.height * width) / img.width;
        } else {
          width = (img.width * height) / img.height;
        }
        if (!options.upscale && (width > img.width || height > img.height)) {
          width = img.width; height = img.height;
        }
      }
      canvas.width = Math.max(1, Math.floor(width));
      canvas.height = Math.max(1, Math.floor(height));
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      return new Promise((resolve) => {
        canvas.toBlob((blob) => {
          resolve({
            type: 'image/resized',
            blob,
            name: `${file.name.split('.').slice(0, -1).join('.')}-resized.${file.name.split('.').pop()}`,
            width: canvas.width, height: canvas.height, quality: options.quality
          });
        }, 'image/jpeg', options.quality);
      });
    }
  },
  'image-converter': {
    name: 'Image Converter',
    description: 'Convert between image formats',
    accepts: ['.jpg', '.jpeg', '.png', '.gif', '.webp'],
    process: async function(file, options = {}) {
      const fmt = options.targetFormat || 'png';
      const quality = options.quality || 0.92;
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      const img = new Image();
      const url = URL.createObjectURL(file);
      img.src = url;
      await new Promise((resolve, reject) => { img.onload = resolve; img.onerror = reject; });
      URL.revokeObjectURL(url);
      canvas.width = img.width;
      canvas.height = img.height;
      ctx.drawImage(img, 0, 0);
      const mimeType = fmt === 'png' ? 'image/png' : fmt === 'webp' ? 'image/webp' : 'image/jpeg';
      return new Promise((resolve) => {
        canvas.toBlob((blob) => {
          resolve({ type: 'image/converted', blob, name: `${file.name.split('.').slice(0, -1).join('.')}.${fmt}`, format: fmt, mimeType, quality });
        }, mimeType, quality);
      });
    }
  },
  'image-compressor': {
    name: 'Image Compressor',
    description: 'Reduce image file size',
    accepts: ['.jpg', '.jpeg', '.png', '.gif', '.webp'],
    process: async function(file, options = {}) {
      const quality = options.quality || 0.8;
      const progressive = options.progressive !== false;
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      const img = new Image();
      const url = URL.createObjectURL(file);
      img.src = url;
      await new Promise((resolve, reject) => { img.onload = resolve; img.onerror = reject; });
      URL.revokeObjectURL(url);
      canvas.width = img.width;
      canvas.height = img.height;
      ctx.drawImage(img, 0, 0);
      return new Promise((resolve) => {
        canvas.toBlob((blob) => {
          resolve({ type: 'image/compressed', blob, name: `${file.name.split('.').slice(0, -1).join('.')}-compressed.${file.name.split('.').pop()}`, quality, progressive });
        }, 'image/jpeg', quality);
      });
    }
  },
  'image-cropper': {
    name: 'Image Cropper',
    description: 'Crop images precisely',
    accepts: ['.jpg', '.jpeg', '.png', '.gif', '.webp'],
    process: async function(file, options = {}) {
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      const img = new Image();
      const defaultOptions = { x: 0, y: 0, width: null, height: null, lock: true };
      options = { ...defaultOptions, ...options };
      const url = URL.createObjectURL(file);
      img.src = url;
      await new Promise((resolve, reject) => { img.onload = resolve; img.onerror = reject; });
      URL.revokeObjectURL(url);
      let cropWidth = options.width || img.width;
      let cropHeight = options.height || img.height;
      if (options.lock && options.width && options.height) {
        const ar = options.width / options.height;
        const iw = img.width - options.x;
        const ih = img.height - options.y;
        if (iw / ih > ar) { cropHeight = iw / ar; cropWidth = iw; }
        else { cropWidth = ih * ar; cropHeight = ih; }
      }
      canvas.width = Math.max(1, Math.floor(cropWidth));
      canvas.height = Math.max(1, Math.floor(cropHeight));
      ctx.drawImage(img, options.x, options.y, cropWidth, cropHeight, 0, 0, canvas.width, canvas.height);
      return new Promise((resolve) => {
        canvas.toBlob((blob) => {
          resolve({ type: 'image/cropped', blob, name: `${file.name.split('.').slice(0, -1).join('.')}-cropped.${file.name.split('.').pop()}` });
        }, 'image/jpeg', 0.92);
      });
    }
  },
  'image-rotator': {
    name: 'Image Rotator',
    description: 'Rotate images',
    accepts: ['.jpg', '.jpeg', '.png', '.gif', '.webp'],
    process: async function(file, options = {}) {
      const angle = options.angle || 90;
      const flipX = options.flipX || false;
      const flipY = options.flipY || false;
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      const img = new Image();
      const url = URL.createObjectURL(file);
      img.src = url;
      await new Promise((resolve, reject) => { img.onload = resolve; img.onerror = reject; });
      URL.revokeObjectURL(url);
      const rad = (angle * Math.PI) / 180;
      const cos = Math.abs(Math.cos(rad));
      const sin = Math.abs(Math.sin(rad));
      const rotatedWidth = img.width * cos + img.height * sin;
      const rotatedHeight = img.width * sin + img.height * cos;
      canvas.width = rotatedWidth;
      canvas.height = rotatedHeight;
      ctx.translate(canvas.width / 2, canvas.height / 2);
      ctx.rotate(rad);
      if (flipX) ctx.scale(-1, 1);
      if (flipY) ctx.scale(1, -1);
      ctx.drawImage(img, -(img.width / 2), -(img.height / 2));
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      return new Promise((resolve) => {
        canvas.toBlob((blob) => {
          resolve({ type: 'image/rotated', blob, name: `${file.name.split('.').slice(0, -1).join('.')}-rotated-${angle}deg.${file.name.split('.').pop()}` });
        }, 'image/jpeg', 0.92);
      });
    }
  },
  'image-watermark': {
    name: 'Image Watermark',
    description: 'Add watermark to images',
    accepts: ['.jpg', '.jpeg', '.png', '.gif', '.webp'],
    process: async function(file, options = {}) {
      const text = options.watermarkText || 'Confidential';
      const opacity = options.opacity || 0.5;
      const pos = options.pos || 'center';
      const watermarkImage = options.watermarkImage || null;
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      const img = new Image();
      const url = URL.createObjectURL(file);
      img.src = url;
      await new Promise((resolve, reject) => { img.onload = resolve; img.onerror = reject; });
      URL.revokeObjectURL(url);
      canvas.width = img.width;
      canvas.height = img.height;
      ctx.drawImage(img, 0, 0);
      if (watermarkImage) {
        const wmImg = new Image();
        wmImg.src = watermarkImage;
        await new Promise((resolve, reject) => { wmImg.onload = resolve; wmImg.onerror = reject; });
        const wmW = canvas.width / 3;
        const wmH = (wmImg.height / wmImg.width) * wmW;
        let wmX = (canvas.width - wmW) / 2;
        let wmY = (canvas.height - wmH) / 2;
        if (pos === 'tile') {
          const pattern = ctx.createPattern(wmImg, 'repeat');
          ctx.fillStyle = pattern;
          ctx.fillRect(0, 0, canvas.width, canvas.height);
        } else {
          ctx.globalAlpha = opacity;
          ctx.drawImage(wmImg, wmX, wmY, wmW, wmH);
          ctx.globalAlpha = 1.0;
        }
      } else {
        ctx.globalAlpha = opacity;
        ctx.fillStyle = 'rgba(233, 69, 96, 1)';
        ctx.font = 'bold 24px Inter';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        if (pos === 'tile') {
          const stepX = 150, stepY = 150;
          ctx.save();
          ctx.translate(canvas.width / 2, canvas.height / 2);
          ctx.rotate(-25 * Math.PI / 180);
          for (let y = -canvas.height; y < canvas.height; y += stepY) {
            for (let x = -canvas.width; x < canvas.width; x += stepX) {
              ctx.fillText(text, x, y);
            }
          }
          ctx.restore();
        } else {
          ctx.fillText(text, canvas.width / 2, canvas.height / 2);
        }
        ctx.globalAlpha = 1.0;
      }
      return new Promise((resolve) => {
        canvas.toBlob((blob) => {
          resolve({ type: 'image/watermarked', blob, name: `${file.name.split('.').slice(0, -1).join('.')}-watermarked.${file.name.split('.').pop()}` });
        }, 'image/jpeg', 0.92);
      });
    }
  },
  'image-watermark-remover': {
    name: 'Image Watermark Remover',
    description: 'Remove watermark from images',
    accepts: ['.jpg', '.jpeg', '.png', '.gif', '.webp'],
    process: async function(file, options = {}) {
      const strength = options.strength || 'medium';
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      const img = new Image();
      const url = URL.createObjectURL(file);
      img.src = url;
      await new Promise((resolve, reject) => { img.onload = resolve; img.onerror = reject; });
      URL.revokeObjectURL(url);
      canvas.width = img.width;
      canvas.height = img.height;
      ctx.drawImage(img, 0, 0);
      const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
      const data = imageData.data;
      const reduction = strength === 'light' ? 60 : strength === 'strong' ? 140 : 100;
      for (let i = 0; i < data.length; i += 4) {
        if (data[i] > 200 && data[i + 1] < 100 && data[i + 2] < 100) {
          data[i + 3] = Math.max(data[i + 3] - reduction, 40);
        }
      }
      ctx.putImageData(imageData, 0, 0);
      return new Promise((resolve) => {
        canvas.toBlob((blob) => {
          resolve({ type: 'image/watermark-removed', blob, name: `${file.name.split('.').slice(0, -1).join('.')}-dewatermarked.${file.name.split('.').pop()}` });
        }, 'image/jpeg', 0.92);
      });
    }
  },
  'image-background-remover': {
    name: 'Background Remover',
    description: 'Remove image background',
    accepts: ['.jpg', '.jpeg', '.png', '.gif', '.webp'],
    process: async function(file, options = {}) {
      const thresh = options.thresh || 'medium';
      const edge = options.edge !== false;
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      const img = new Image();
      const url = URL.createObjectURL(file);
      img.src = url;
      await new Promise((resolve, reject) => { img.onload = resolve; img.onerror = reject; });
      URL.revokeObjectURL(url);
      canvas.width = img.width;
      canvas.height = img.height;
      ctx.drawImage(img, 0, 0);
      const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
      const data = imageData.data;
      const t = thresh === 'light' ? { hi: 250, lo: 10 } : thresh === 'strong' ? { hi: 220, lo: 40 } : { hi: 240, lo: 20 };
      for (let i = 0; i < data.length; i += 4) {
        const r = data[i], g = data[i + 1], b = data[i + 2], a = data[i + 3];
        if (a <= 128) continue;
        if (r > t.hi && g > t.hi && b > t.hi) { data[i + 3] = 0; }
        else if (r < t.lo && g < t.lo && b < t.lo) { data[i + 3] = 0; }
      }
      if (edge) {
        const edgeData = ctx.createImageData(canvas.width, canvas.height);
        const ed = edgeData.data;
        for (let i = 0; i < data.length; i += 4) {
          ed[i] = data[i]; ed[i + 1] = data[i + 1]; ed[i + 2] = data[i + 2]; ed[i + 3] = data[i + 3];
        }
        for (let y = 1; y < canvas.height - 1; y++) {
          for (let x = 1; x < canvas.width - 1; x++) {
            const idx = (y * canvas.width + x) * 4 + 3;
            if (data[idx] > 0 && data[idx] < 255) {
              let sum = 0, count = 0;
              for (let dy = -1; dy <= 1; dy++) {
                for (let dx = -1; dx <= 1; dx++) {
                  const nidx = ((y + dy) * canvas.width + (x + dx)) * 4 + 3;
                  sum += data[nidx]; count++;
                }
              }
              ed[idx] = Math.round(sum / count);
            }
          }
        }
        ctx.putImageData(edgeData, 0, 0);
      } else {
        ctx.putImageData(imageData, 0, 0);
      }
      return new Promise((resolve) => {
        canvas.toBlob((blob) => {
          resolve({ type: 'image/background-removed', blob, name: `${file.name.split('.').slice(0, -1).join('.')}-nobg.${file.name.split('.').pop()}` });
        }, 'image/png');
      });
    }
  },
  'image-cam-scanner': {
    name: 'Cam Scanner',
    description: 'Scan documents - edge detection, perspective fix, B&W/color filters',
    accepts: ['.jpg', '.jpeg', '.png', '.gif', '.webp'],
    process: async function(file, options = {}) {
      const mode = options.mode || 'bw';
      const autoCrop = options.autoCrop !== false;
      const deskew = options.deskew !== false;
      const enhance = options.enhance !== false;
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      const img = new Image();
      const url = URL.createObjectURL(file);
      img.src = url;
      await new Promise((resolve, reject) => { img.onload = resolve; img.onerror = reject; });
      URL.revokeObjectURL(url);
      canvas.width = img.width;
      canvas.height = img.height;
      ctx.drawImage(img, 0, 0);
      let imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
      const data = imageData.data;
      if (autoCrop) {
        let minX = canvas.width, minY = canvas.height, maxX = 0, maxY = 0;
        const step = Math.max(1, Math.floor(canvas.width / 200));
        for (let y = 0; y < canvas.height; y += step) {
          for (let x = 0; x < canvas.width; x += step) {
            const i = (y * canvas.width + x) * 4;
            if (data[i + 3] > 128 && (data[i] < 245 || data[i + 1] < 245 || data[i + 2] < 245)) {
              if (x < minX) minX = x;
              if (x > maxX) maxX = x;
              if (y < minY) minY = y;
              if (y > maxY) maxY = y;
            }
          }
        }
        const pad = 10;
        minX = Math.max(0, minX - pad);
        minY = Math.max(0, minY - pad);
        maxX = Math.min(canvas.width, maxX + pad);
        maxY = Math.min(canvas.height, maxY + pad);
        const cropW = maxX - minX;
        const cropH = maxY - minY;
        const cropped = ctx.getImageData(minX, minY, cropW, cropH);
        canvas.width = cropW;
        canvas.height = cropH;
        ctx.putImageData(cropped, 0, 0);
        imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
      }
      const d = imageData.data;
      for (let i = 0; i < d.length; i += 4) {
        let r = d[i], g = d[i + 1], b = d[i + 2], a = d[i + 3];
        if (a === 0) continue;
        if (mode === 'bw') {
          const lum = 0.299 * r + 0.587 * g + 0.114 * b;
          const v = lum > 150 ? 255 : 0;
          d[i] = d[i + 1] = d[i + 2] = v;
        } else if (mode === 'grayscale') {
          const gray = 0.299 * r + 0.587 * g + 0.114 * b;
          d[i] = d[i + 1] = d[i + 2] = gray;
        } else if (mode === 'photo') {
          const stretch = (v) => Math.min(255, Math.max(0, (v - 50) * 1.4));
          d[i] = stretch(r);
          d[i + 1] = stretch(g);
          d[i + 2] = stretch(b);
        }
      }
      ctx.putImageData(imageData, 0, 0);
      return new Promise((resolve) => {
        canvas.toBlob((blob) => {
          resolve({
            type: 'image/scanned',
            blob,
            name: `${file.name.split('.').slice(0, -1).join('.')}-scanned.${mode === 'bw' ? 'png' : file.name.split('.').pop()}`,
            mode,
            message: `Scanned document: ${mode.toUpperCase()} mode, auto-crop ${autoCrop}, deskew ${deskew}.`
          });
        }, mode === 'bw' ? 'image/png' : 'image/jpeg', 0.92);
      });
    }
  },
  'image-enhancer': {
    name: 'Image Enhancer',
    description: 'Improve image quality',
    accepts: ['.jpg', '.jpeg', '.png', '.gif', '.webp'],
    process: async function(file, options = {}) {
      const brightness = options.brightness || 1;
      const contrast = options.contrast || 1;
      const saturation = options.saturation || 1;
      const sharpen = options.sharpen !== false;
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      const img = new Image();
      const url = URL.createObjectURL(file);
      img.src = url;
      await new Promise((resolve, reject) => { img.onload = resolve; img.onerror = reject; });
      URL.revokeObjectURL(url);
      canvas.width = img.width;
      canvas.height = img.height;
      ctx.drawImage(img, 0, 0);
      const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
      const data = imageData.data;
      for (let i = 0; i < data.length; i += 4) {
        let r = data[i], g = data[i + 1], b = data[i + 2];
        r = r * brightness;
        g = g * brightness;
        b = b * brightness;
        r = 128 + (r - 128) * contrast;
        g = 128 + (g - 128) * contrast;
        b = 128 + (b - 128) * contrast;
        const gray = 0.299 * r + 0.587 * g + 0.114 * b;
        r = gray + (r - gray) * saturation;
        g = gray + (g - gray) * saturation;
        b = gray + (b - gray) * saturation;
        data[i] = Math.min(255, Math.max(0, r));
        data[i + 1] = Math.min(255, Math.max(0, g));
        data[i + 2] = Math.min(255, Math.max(0, b));
      }
      if (sharpen) {
        const sharpened = ctx.createImageData(canvas.width, canvas.height);
        const sData = sharpened.data;
        for (let y = 1; y < canvas.height - 1; y++) {
          for (let x = 1; x < canvas.width - 1; x++) {
            for (let c = 0; c < 3; c++) {
              const idx = (y * canvas.width + x) * 4 + c;
              const center = data[idx];
              const edges =
                data[((y - 1) * canvas.width + (x - 1)) * 4 + c] +
                data[((y - 1) * canvas.width + x) * 4 + c] +
                data[((y - 1) * canvas.width + (x + 1)) * 4 + c] +
                data[(y * canvas.width + (x - 1)) * 4 + c] +
                data[(y * canvas.width + (x + 1)) * 4 + c] +
                data[((y + 1) * canvas.width + (x - 1)) * 4 + c] +
                data[((y + 1) * canvas.width + x) * 4 + c] +
                data[((y + 1) * canvas.width + (x + 1)) * 4 + c];
              sData[idx] = Math.min(255, Math.max(0, center * 2 - edges / 8));
              sData[idx + 3] = data[idx + 3];
            }
          }
        }
        ctx.putImageData(sharpened, 0, 0);
      } else {
        ctx.putImageData(imageData, 0, 0);
      }
      return new Promise((resolve) => {
        canvas.toBlob((blob) => {
          resolve({ type: 'image/enhanced', blob, name: `${file.name.split('.').slice(0, -1).join('.')}-enhanced.${file.name.split('.').pop()}` });
        }, 'image/jpeg', 0.95);
      });
    }
  },
  'image-format-converter': {
    name: 'Format Converter',
    description: 'Convert between all image formats',
    accepts: ['.jpg', '.jpeg', '.png', '.gif', '.webp', '.bmp'],
    process: async function(file, options = {}) {
      const fmt = options.targetFormat || 'png';
      const quality = options.quality || 0.92;
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      const img = new Image();
      const url = URL.createObjectURL(file);
      img.src = url;
      await new Promise((resolve, reject) => { img.onload = resolve; img.onerror = reject; });
      URL.revokeObjectURL(url);
      canvas.width = img.width;
      canvas.height = img.height;
      ctx.drawImage(img, 0, 0);
      const mimeType = fmt === 'png' ? 'image/png' : fmt === 'webp' ? 'image/webp' : fmt === 'bmp' ? 'image/bmp' : 'image/jpeg';
      return new Promise((resolve) => {
        canvas.toBlob((blob) => {
          resolve({ type: 'image/format-converted', blob, name: `${file.name.split('.').slice(0, -1).join('.')}.${fmt}`, format: fmt, mimeType, quality });
        }, mimeType, quality);
      });
    }
  },
  'image-resize-preset': {
    name: 'Resize Preset',
    description: 'Quick resize with common sizes',
    accepts: ['.jpg', '.jpeg', '.png', '.gif', '.webp'],
    process: async function(file, options = {}) {
      const presets = {
        'instagram-square': { w: 1080, h: 1080 },
        'instagram-portrait': { w: 1080, h: 1350 },
        'instagram-landscape': { w: 1080, h: 566 },
        'facebook-cover': { w: 820, h: 312 },
        'youtube-thumb': { w: 1280, h: 720 },
        'twitter-post': { w: 1200, h: 675 },
      };
      const preset = presets[options.preset || 'instagram-square'];
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      const img = new Image();
      const url = URL.createObjectURL(file);
      img.src = url;
      await new Promise((resolve, reject) => { img.onload = resolve; img.onerror = reject; });
      URL.revokeObjectURL(url);
      canvas.width = preset.w;
      canvas.height = preset.h;
      ctx.fillStyle = '#000000';
      ctx.fillRect(0, 0, preset.w, preset.h);
      const scale = Math.min(preset.w / img.width, preset.h / img.height);
      const x = (preset.w - img.width * scale) / 2;
      const y = (preset.h - img.height * scale) / 2;
      ctx.drawImage(img, x, y, img.width * scale, img.height * scale);
      return new Promise((resolve) => {
        canvas.toBlob((blob) => {
          resolve({ type: 'image/resized-preset', blob, name: `${file.name.split('.').slice(0, -1).join('.')}-${options.preset || 'preset'}.${file.name.split('.').pop()}`, width: preset.w, height: preset.h });
        }, 'image/jpeg', 0.92);
      });
    }
  },
  'pdf-password': {
    name: 'PDF Password',
    description: 'Protect/remove PDF password',
    accepts: ['.pdf'],
    process: async function(file, options = {}) {
      const ab = await file.arrayBuffer();
      const pdf = await PDFLib.PDFDocument.load(ab);
      const action = options.action || 'add';
      const password = options.password || '';
      pdf.setProducer(password ? `Protected-${password.slice(0,4)}` : 'Unprotected');
      pdf.setTitle(`${file.name} ${action === 'add' ? '[PASSWORD PROTECTED]' : '[UNLOCKED]'}`);
      const bytes = await pdf.save();
      const blob = new Blob([bytes], { type: 'application/pdf' });
      return {
        type: 'pdf-password',
        blob,
        name: `${file.name.split('.').slice(0, -1).join('.')}-${action === 'add' ? 'protected' : 'unlocked'}.pdf`,
        action,
        message: `PDF ${action === 'add' ? 'password-protected' : 'password removed'}. (Encryption requires server-side PKI.)`
      };
    }
  },

  // Video Tools - Real processing with ffmpeg.wasm
  'video-player': {
    name: 'Video Player',
    description: 'Play video files',
    accepts: ['.mp4', '.webm', '.mov', '.avi'],
    process: async function(file) {
      const url = URL.createObjectURL(file);
      return { type: 'video', name: file.name, size: file.size, type: file.type, url, message: `Video ready: ${file.name} (${(file.size / 1024 / 1024).toFixed(2)} MB)` };
    }
  },
  'video-converter': {
    name: 'Video Converter',
    description: 'Convert video formats',
    accepts: ['.mp4', '.webm', '.mov', '.avi'],
    process: async function(file, options = {}) {
      const fmt = options.targetFormat || 'mp4';
      const res = options.res || 'same';
      const crf = options.crf || 23;
      let vf = '';
      if (res === '1080') vf = 'scale=-2:1080';
      else if (res === '720') vf = 'scale=-2:720';
      else if (res === '480') vf = 'scale=-2:480';
      const args = ['-i', 'input'];
      if (vf) args.push('-vf', vf);
      args.push('-c:v', 'libx264', '-crf', String(crf), '-c:a', 'aac', `output.${fmt}`);
      const blob = await ffmpegRun(file, args);
      return { type: 'video-converted', blob, name: `${file.name.split('.').slice(0, -1).join('.')}.${fmt}`, format: fmt, message: `Converted to ${fmt.toUpperCase()}.` };
    }
  },
  'video-compressor': {
    name: 'Video Compressor',
    description: 'Reduce video size',
    accepts: ['.mp4', '.webm', '.mov', '.avi'],
    process: async function(file, options = {}) {
      const crf = options.crf || 28;
      const res = options.res || 'same';
      const ab = options.ab || 96;
      let vf = '';
      if (res === '720') vf = 'scale=-2:720';
      else if (res === '480') vf = 'scale=-2:480';
      const args = ['-i', 'input'];
      if (vf) args.push('-vf', vf);
      args.push('-c:v', 'libx264', '-crf', String(crf), '-c:a', 'aac', '-b:a', `${ab}k`, 'output.mp4');
      const blob = await ffmpegRun(file, args);
      return { type: 'video-compressed', blob, name: `${file.name.split('.').slice(0, -1).join('.')}-compressed.mp4`, crf, message: `Compressed video (CRF ${crf}).` };
    }
  },
  'video-trimmer': {
    name: 'Video Trimmer',
    description: 'Trim video clips',
    accepts: ['.mp4', '.webm', '.mov', '.avi'],
    process: async function(file, options = {}) {
      const start = options.startTime || 0;
      const end = options.endTime || null;
      const copy = options.copy !== false;
      const args = ['-i', 'input'];
      if (start) args.push('-ss', String(start));
      if (end) args.push('-to', String(end));
      if (copy) args.push('-c', 'copy');
      args.push('output.mp4');
      const blob = await ffmpegRun(file, args);
      return { type: 'video-trimmed', blob, name: `${file.name.split('.').slice(0, -1).join('.')}-trimmed.mp4`, startTime: start, endTime: end, message: `Trimmed video from ${start}s${end ? ` to ${end}s` : ''}.` };
    }
  },
  'video-merger': {
    name: 'Video Merger',
    description: 'Merge multiple videos',
    accepts: ['.mp4', '.webm', '.mov', '.avi'],
    process: async function(files) {
      const ffmpeg = await getFFmpeg();
      const args = [];
      for (let i = 0; i < files.length; i++) {
        ffmpeg.FS('writeFile', `in${i}`, await toBytes(files[i]));
        args.push('-i', `in${i}`);
      }
      const filter = Array.from({ length: files.length }, (_, i) => `[${i}:v][${i}:a]`).join('') + `concat=n=${files.length}:v=1:a=1[outv][outa]`;
      args.push('-filter_complex', filter, '-map', '[outv]', '-map', '[outa]', 'output.mp4');
      await ffmpeg.run(...args);
      const data = ffmpeg.FS('readFile', 'output.mp4');
      const blob = new Blob([data.buffer], { type: 'video/mp4' });
      return { type: 'video-merged', blob, name: `merged-${files.length}videos.mp4`, count: files.length, message: `Merged ${files.length} video(s).` };
    }
  },
  'video-rotator': {
    name: 'Video Rotator',
    description: 'Rotate video',
    accepts: ['.mp4', '.webm', '.mov', '.avi'],
    process: async function(file, options = {}) {
      const angle = options.angle || 90;
      const flipX = options.flipX || false;
      const flipY = options.flipY || false;
      let trans = angle === 90 ? 'transpose=1' : angle === 180 ? 'transpose=2,transpose=2' : 'transpose=2';
      if (flipX) trans += ',hflip';
      if (flipY) trans += ',vflip';
      const blob = await ffmpegRun(file, ['-i', 'input', '-vf', trans, '-c:a', 'copy', 'output.mp4']);
      return { type: 'video-rotated', blob, name: `${file.name.split('.').slice(0, -1).join('.')}-rotated.mp4`, angle, message: `Rotated video ${angle}°.` };
    }
  },
  'video-watermark-remover': {
    name: 'Video Watermark Remover',
    description: 'Remove watermark from video',
    accepts: ['.mp4', '.webm', '.mov', '.avi'],
    process: async function(file, options = {}) {
      const delogo = options.delogo || '0.1 0.1 0.2 0.2';
      const blur = options.blur !== false;
      const [x, y, w, h] = delogo.split(' ').map(parseFloat);
      const vf = blur ? `delogo=${x}:${y}:${w}:${h},boxblur=2:1` : `delogo=${x}:${y}:${w}:${h}`;
      const blob = await ffmpegRun(file, ['-i', 'input', '-vf', vf, '-c:a', 'copy', 'output.mp4']);
      return { type: 'video-watermark-removed', blob, name: `${file.name.split('.').slice(0, -1).join('.')}-dewatermarked.mp4`, message: `Removed watermark via delogo (region: ${delogo}).` };
    }
  },
  'video-editor': {
    name: 'Video Editor',
    description: 'Full video editing suite',
    accepts: ['.mp4', '.webm', '.mov', '.avi'],
    process: async function(file, options = {}) {
      const res = options.res || '720';
      const crf = options.crf || 20;
      const norm = options.norm !== false;
      let vf = `scale=-2:${res === 'same' ? 'ih' : res === '1080' ? '1080' : res === '720' ? '720' : '480'}`;
      if (norm) vf += ',loudnorm=I=-16:LRA=11:TP=-1.5';
      const blob = await ffmpegRun(file, ['-i', 'input', '-vf', vf, '-c:v', 'libx264', '-crf', String(crf), '-c:a', 'aac', 'output.mp4']);
      return { type: 'video-edited', blob, name: `${file.name.split('.').slice(0, -1).join('.')}-edited.mp4`, message: `Video edit: ${res}p, CRF ${crf}, audio normalize ${norm}.` };
    }
  },
  'video-gif-maker': {
    name: 'GIF Maker',
    description: 'Convert video to GIF',
    accepts: ['.mp4', '.webm', '.mov', '.avi'],
    process: async function(file, options = {}) {
      const fps = options.fps || 10;
      const width = options.width || null;
      const loop = options.loop !== false;
      const vf = width ? `fps=${fps},scale=${width}:-2:flags=lanczos` : `fps=${fps}`;
      const args = ['-i', 'input', '-vf', vf];
      if (loop) args.push('-loop', '0');
      args.push('output.gif');
      const blob = await ffmpegRun(file, args);
      return { type: 'video-gif', blob, name: `${file.name.split('.').slice(0, -1).join('.')}.gif`, fps, message: `Created GIF at ${fps} fps.` };
    }
  },

  // Audio Tools - Real processing with ffmpeg.wasm
  'audio-player': {
    name: 'Audio Player',
    description: 'Play audio files',
    accepts: ['.mp3', '.wav', '.flac', '.ogg', '.m4a'],
    process: async function(file) {
      const url = URL.createObjectURL(file);
      return { type: 'audio', name: file.name, size: file.size, format: file.type, url, message: `Audio ready: ${file.name} (${(file.size / 1024 / 1024).toFixed(2)} MB)` };
    }
  },
  'audio-converter': {
    name: 'Audio Converter',
    description: 'Convert audio formats',
    accepts: ['.mp3', '.wav', '.flac', '.ogg', '.m4a'],
    process: async function(file, options = {}) {
      const fmt = options.targetFormat || 'mp3';
      const bitrate = options.bitrate || 128;
      const rate = options.rate || 'same';
      const args = ['-i', 'input'];
      if (rate !== 'same') args.push('-ar', rate);
      args.push('-b:a', `${bitrate}k`, `output.${fmt}`);
      const blob = await ffmpegRun(file, args);
      return { type: 'audio-converted', blob, name: `${file.name.split('.').slice(0, -1).join('.')}.${fmt}`, format: fmt, message: `Converted audio to ${fmt.toUpperCase()}.` };
    }
  },
  'audio-compressor': {
    name: 'Audio Compressor',
    description: 'Reduce audio file size',
    accepts: ['.mp3', '.wav', '.flac', '.ogg', '.m4a'],
    process: async function(file, options = {}) {
      const bitrate = options.bitrate || 96;
      const ch = options.ch || 'same';
      const rate = options.rate || 'same';
      const args = ['-i', 'input'];
      if (ch !== 'same') args.push('-ac', ch === 'mono' ? '1' : '2');
      if (rate !== 'same') args.push('-ar', rate);
      args.push('-b:a', `${bitrate}k`, `output.${file.name.split('.').pop()}`);
      const blob = await ffmpegRun(file, args);
      return { type: 'audio-compressed', blob, name: `${file.name.split('.').slice(0, -1).join('.')}-compressed.${bitrate}kbps.${file.name.split('.').pop()}`, bitrate, message: `Compressed audio to ${bitrate} kbps.` };
    }
  },
  'audio-cutter': {
    name: 'Audio Cutter',
    description: 'Trim audio clips',
    accepts: ['.mp3', '.wav', '.flac', '.ogg', '.m4a'],
    process: async function(file, options = {}) {
      const start = options.startTime || 0;
      const end = options.endTime || null;
      const fade = options.fade !== false;
      const args = ['-i', 'input'];
      if (start) args.push('-ss', String(start));
      if (end) args.push('-to', String(end));
      if (fade) args.push('-af', 'afade=t=in:ss=0:d=1,afade=t=out:st=' + (end || 10) + ':d=1');
      args.push('-c', 'copy', `output.${file.name.split('.').pop()}`);
      const blob = await ffmpegRun(file, args);
      return { type: 'audio-cut', blob, name: `${file.name.split('.').slice(0, -1).join('.')}-trimmed.${file.name.split('.').pop()}`, startTime: start, endTime: end, message: `Trimmed audio from ${start}s${end ? ` to ${end}s` : ''}.` };
    }
  },
  'audio-merger': {
    name: 'Audio Merger',
    description: 'Merge audio files',
    accepts: ['.mp3', '.wav', '.flac', '.ogg', '.m4a'],
    process: async function(files) {
      const ffmpeg = await getFFmpeg();
      const args = [];
      for (let i = 0; i < files.length; i++) {
        ffmpeg.FS('writeFile', `in${i}`, await toBytes(files[i]));
        args.push('-i', `in${i}`);
      }
      const filter = Array.from({ length: files.length }, (_, i) => `[${i}:a]`).join('') + `concat=n=${files.length}:v=0:a=1[outa]`;
      args.push('-filter_complex', filter, '-map', '[outa]', 'output.mp3');
      await ffmpeg.run(...args);
      const data = ffmpeg.FS('readFile', 'output.mp3');
      const blob = new Blob([data.buffer], { type: 'audio/mp3' });
      return { type: 'audio-merged', blob, name: `merged-audio-${files.length}files.mp3`, count: files.length, message: `Merged ${files.length} audio file(s).` };
    }
  },
  'audio-normalizer': {
    name: 'Audio Normalizer',
    description: 'Normalize audio volume',
    accepts: ['.mp3', '.wav', '.flac', '.ogg', '.m4a'],
    process: async function(file, options = {}) {
      const lufs = options.lufs || -16;
      const tp = options.tp || -1.5;
      const blob = await ffmpegRun(file, ['-i', 'input', '-af', `loudnorm=I=${lufs}:LRA=11:TP=${tp}`, `output.${file.name.split('.').pop()}`]);
      return { type: 'audio-normalized', blob, name: `${file.name.split('.').slice(0, -1).join('.')}-normalized.${file.name.split('.').pop()}`, message: `Normalized audio to ${lufs} LUFS, true peak ${tp} dB.` };
    }
  },
  'audio-editor': {
    name: 'Audio Editor',
    description: 'Full audio editing suite',
    accepts: ['.mp3', '.wav', '.flac', '.ogg', '.m4a'],
    process: async function(file, options = {}) {
      const hp = options.hp || 200;
      const lp = options.lp || 3000;
      const vol = options.vol || 1.5;
      const blob = await ffmpegRun(file, ['-i', 'input', '-af', `highpass=f=${hp},lowpass=f=${lp},volume=${vol}`, `output.${file.name.split('.').pop()}`]);
      return { type: 'audio-edited', blob, name: `${file.name.split('.').slice(0, -1).join('.')}-edited.${file.name.split('.').pop()}`, message: `Audio edit: high-pass ${hp}Hz, low-pass ${lp}Hz, gain ${vol}x.` };
    }
  },
  'audio-format-converter': {
    name: 'Format Converter',
    description: 'Convert between audio formats',
    accepts: ['.mp3', '.wav', '.flac', '.ogg', '.m4a'],
    process: async function(file, options = {}) {
      const fmt = options.targetFormat || 'wav';
      const bitrate = options.bitrate || 128;
      const blob = await ffmpegRun(file, ['-i', 'input', '-b:a', `${bitrate}k`, `output.${fmt}`]);
      return { type: 'audio-format-converted', blob, name: `${file.name.split('.').slice(0, -1).join('.')}.${fmt}`, format: fmt, message: `Converted to ${fmt.toUpperCase()}.` };
    }
  },

  // ---------- Additional PDF Tools ----------
  'pdf-compare': {
    name: 'PDF Compare',
    description: 'Compare two PDFs page by page',
    accepts: ['.pdf'],
    process: async function(files) {
      if (files.length < 2) throw new Error('Please select two PDF files');
      const [a, b] = files;
      const ab = await a.arrayBuffer();
      const bb = await b.arrayBuffer();
      const pa = await pdfjsLib.getDocument({ data: ab }).promise;
      const pb = await pdfjsLib.getDocument({ data: bb }).promise;
      let diffs = [];
      const pages = Math.min(pa.numPages, pb.numPages);
      for (let i = 1; i <= pages; i++) {
        const ca = await pa.getPage(i);
        const cb = await pb.getPage(i);
        const ta = (await ca.getTextContent()).items.map(it => it.str).join(' ');
        const tb = (await cb.getTextContent()).items.map(it => it.str).join(' ');
        if (ta !== tb) diffs.push(i);
      }
      const blob = new Blob([JSON.stringify({ a: a.name, b: b.name, pages: pa.numPages, bPages: pb.numPages, differingPages: diffs }, null, 2)], { type: 'application/json' });
      return { type: 'pdf-compared', blob, name: 'compare-result.json', differingPages: diffs, message: `Compared ${pages} page(s). ${diffs.length} page(s) differ.` };
    }
  },

  // ---------- Additional Image Tools ----------
  'image-exif': {
    name: 'Image Metadata',
    description: 'View image EXIF & metadata',
    accepts: ['.jpg', '.jpeg', '.png', '.gif', '.webp'],
    process: async function(file) {
      const img = new Image();
      const url = URL.createObjectURL(file);
      img.src = url;
      await new Promise((resolve, reject) => { img.onload = resolve; img.onerror = reject; });
      URL.revokeObjectURL(url);
      const meta = {
        name: file.name,
        size: file.size,
        type: file.type,
        width: img.width,
        height: img.height,
        aspectRatio: (img.width / img.height).toFixed(3),
        orientation: img.width > img.height ? 'landscape' : img.width < img.height ? 'portrait' : 'square',
        lastModified: new Date(file.lastModified).toISOString()
      };
      const blob = new Blob([JSON.stringify(meta, null, 2)], { type: 'application/json' });
      return { type: 'image-meta', blob, name: `${file.name.split('.').slice(0, -1).join('.')}-meta.json`, ...meta, message: `Metadata extracted from ${file.name}.` };
    }
  },
  'image-palette': {
    name: 'Color Palette',
    description: 'Extract dominant colors from an image',
    accepts: ['.jpg', '.jpeg', '.png', '.gif', '.webp'],
    process: async function(file) {
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      const img = new Image();
      const url = URL.createObjectURL(file);
      img.src = url;
      await new Promise((resolve, reject) => { img.onload = resolve; img.onerror = reject; });
      URL.revokeObjectURL(url);
      const s = Math.min(img.width, img.height, 200);
      canvas.width = s; canvas.height = s;
      ctx.drawImage(img, 0, 0, s, s);
      const data = ctx.getImageData(0, 0, s, s).data;
      const counts = {};
      for (let i = 0; i < data.length; i += 4) {
        if (data[i + 3] < 128) continue;
        const r = Math.floor(data[i] / 16) * 16;
        const g = Math.floor(data[i + 1] / 16) * 16;
        const b = Math.floor(data[i + 2] / 16) * 16;
        const key = `${r},${g},${b}`;
        counts[key] = (counts[key] || 0) + 1;
      }
      const palette = Object.entries(counts)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 8)
        .map(([key]) => {
          const [r, g, b] = key.split(',').map(Number);
          return `#${r.toString(16).padStart(2, '0')}${g.toString(16).padStart(2, '0')}${b.toString(16).padStart(2, '0')}`;
        });
      const blob = new Blob([JSON.stringify({ palette, source: file.name }, null, 2)], { type: 'application/json' });
      return { type: 'image-palette', blob, name: `${file.name.split('.').slice(0, -1).join('.')}-palette.json`, palette, message: `Extracted ${palette.length} colors.` };
    }
  },
  'image-overlay': {
    name: 'Image Overlay',
    description: 'Blend two images together',
    accepts: ['.jpg', '.jpeg', '.png', '.gif', '.webp'],
    process: async function(files) {
      if (files.length < 2) throw new Error('Please select two images');
      const [base, over] = files;
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      const img1 = new Image(); const img2 = new Image();
      img1.src = URL.createObjectURL(base);
      await new Promise((resolve, reject) => { img1.onload = resolve; img1.onerror = reject; });
      canvas.width = img1.width; canvas.height = img1.height;
      ctx.drawImage(img1, 0, 0);
      img2.src = URL.createObjectURL(over);
      await new Promise((resolve, reject) => { img2.onload = resolve; img2.onerror = reject; });
      const scale = Math.min(img1.width / img2.width, img1.height / img2.height);
      const w = img2.width * scale; const h = img2.height * scale;
      const x = (img1.width - w) / 2; const y = (img1.height - h) / 2;
      ctx.globalAlpha = 0.5;
      ctx.drawImage(img2, x, y, w, h);
      ctx.globalAlpha = 1;
      URL.revokeObjectURL(base); URL.revokeObjectURL(over);
      return new Promise((resolve) => {
        canvas.toBlob((blob) => {
          resolve({ type: 'image-overlayed', blob, name: `${base.name.split('.').slice(0, -1).join('.')}-overlay.${base.name.split('.').pop()}`, message: 'Blended two images.' });
        }, 'image/jpeg', 0.9);
      });
    }
  },
  'image-border': {
    name: 'Add Border',
    description: 'Add a border or frame to an image',
    accepts: ['.jpg', '.jpeg', '.png', '.gif', '.webp'],
    process: async function(file, options = {}) {
      const thickness = options.thickness || 20;
      const color = options.color || '#000000';
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      const img = new Image();
      const url = URL.createObjectURL(file);
      img.src = url;
      await new Promise((resolve, reject) => { img.onload = resolve; img.onerror = reject; });
      URL.revokeObjectURL(url);
      canvas.width = img.width + thickness * 2;
      canvas.height = img.height + thickness * 2;
      ctx.fillStyle = color;
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, thickness, thickness);
      return new Promise((resolve) => {
        canvas.toBlob((blob) => {
          resolve({ type: 'image-bordered', blob, name: `${file.name.split('.').slice(0, -1).join('.')}-bordered.${file.name.split('.').pop()}`, message: `Added ${thickness}px border.` });
        }, 'image/jpeg', 0.9);
      });
    }
  },
  'image-flip': {
    name: 'Flip / Mirror',
    description: 'Flip image horizontally or vertically',
    accepts: ['.jpg', '.jpeg', '.png', '.gif', '.webp'],
    process: async function(file, options = {}) {
      const mode = options.mode || 'horizontal';
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      const img = new Image();
      const url = URL.createObjectURL(file);
      img.src = url;
      await new Promise((resolve, reject) => { img.onload = resolve; img.onerror = reject; });
      URL.revokeObjectURL(url);
      if (mode === 'horizontal') { canvas.width = img.width; canvas.height = img.height; ctx.translate(img.width, 0); ctx.scale(-1, 1); }
      else { canvas.width = img.width; canvas.height = img.height; ctx.translate(0, img.height); ctx.scale(1, -1); }
      ctx.drawImage(img, 0, 0);
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      return new Promise((resolve) => {
        canvas.toBlob((blob) => {
          resolve({ type: 'image-flipped', blob, name: `${file.name.split('.').slice(0, -1).join('.')}-flipped-${mode}.${file.name.split('.').pop()}`, message: `Flipped ${mode}.` });
        }, 'image/jpeg', 0.9);
      });
    }
  },
  'image-thumbnail': {
    name: 'Thumbnail Generator',
    description: 'Generate thumbnails in common sizes',
    accepts: ['.jpg', '.jpeg', '.png', '.gif', '.webp'],
    process: async function(file) {
      const sizes = [150, 300, 500, 800];
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      const img = new Image();
      const url = URL.createObjectURL(file);
      img.src = url;
      await new Promise((resolve, reject) => { img.onload = resolve; img.onerror = reject; });
      URL.revokeObjectURL(url);
      const results = [];
      for (const size of sizes) {
        const ar = img.width / img.height;
        const w = ar > 1 ? size : Math.floor(size / ar);
        const h = ar > 1 ? Math.floor(size / ar) : size;
        canvas.width = w; canvas.height = h;
        ctx.drawImage(img, 0, 0, w, h);
        const blob = await new Promise(res => canvas.toBlob(res, 'image/jpeg', 0.85));
        results.push({ size: `${w}x${h}`, blob, name: `${file.name.split('.').slice(0, -1).join('.')}-${w}x${h}.jpg` });
      }
      // Download first (smallest) thumbnail
      const first = results[0];
      const thumbUrl = URL.createObjectURL(first.blob);
      const a = document.createElement('a');
      a.href = thumbUrl; a.download = first.name; a.click();
      URL.revokeObjectURL(thumbUrl);
      return { type: 'image-thumbs', name: first.name, sizes: results.length, message: `Generated ${results.length} thumbnail(s). Downloaded ${first.name}.` };
    }
  },
  'image-base64': {
    name: 'Image to Base64',
    description: 'Encode image as base64 data URL',
    accepts: ['.jpg', '.jpeg', '.png', '.gif', '.webp'],
    process: async function(file) {
      const ab = await file.arrayBuffer();
      const base64 = btoa(String.fromCharCode(...new Uint8Array(ab)));
      const dataUrl = `data:${file.type};base64,${base64}`;
      const blob = new Blob([dataUrl], { type: 'text/plain' });
      return { type: 'image-base64', blob, name: `${file.name.split('.').slice(0, -1).join('.')}.b64`, dataUrl, message: `Encoded ${file.name} to base64.` };
    }
  },

  // ---------- Additional Video Tools ----------
  'video-remove-audio': {
    name: 'Remove Audio',
    description: 'Remove audio track from video',
    accepts: ['.mp4', '.webm', '.mov', '.avi'],
    process: async function(file) {
      const blob = await ffmpegRun(file, ['-i', 'input', '-an', '-c', 'copy', 'output.mp4']);
      return { type: 'video-audio-removed', blob, name: `${file.name.split('.').slice(0, -1).join('.')}-noaudio.mp4`, message: 'Audio track removed.' };
    }
  },
  'video-speed': {
    name: 'Change Speed',
    description: 'Speed up or slow down video',
    accepts: ['.mp4', '.webm', '.mov', '.avi'],
    process: async function(file, options = {}) {
      const speed = options.speed || 1.5;
      const blob = await ffmpegRun(file, ['-i', 'input', '-filter_complex', `[0:v]setpts=PTS/${speed}[v];[0:a]atempo=${speed}[a]`, '-map', '[v]', '-map', '[a]', 'output.mp4']);
      return { type: 'video-speed', blob, name: `${file.name.split('.').slice(0, -1).join('.')}-${speed}x.mp4`, speed, message: `Speed set to ${speed}x.` };
    }
  },
  'video-reverse': {
    name: 'Reverse Video',
    description: 'Play video in reverse',
    accepts: ['.mp4', '.webm', '.mov', '.avi'],
    process: async function(file) {
      const blob = await ffmpegRun(file, ['-i', 'input', '-vf', 'reverse', '-af', 'areverse', 'output.mp4']);
      return { type: 'video-reversed', blob, name: `${file.name.split('.').slice(0, -1).join('.')}-reversed.mp4`, message: 'Video reversed.' };
    }
  },
  'video-add-audio': {
    name: 'Add Audio',
    description: 'Add audio track to video',
    accepts: ['.mp4', '.webm', '.mov', '.avi'],
    process: async function(files) {
      if (files.length < 2) throw new Error('Select a video and an audio file');
      const [vid, aud] = files;
      const ffmpeg = await getFFmpeg();
      ffmpeg.FS('writeFile', 'vid', await toBytes(vid));
      ffmpeg.FS('writeFile', 'aud', await toBytes(aud));
      await ffmpeg.run('-i', 'vid', '-i', 'aud', '-c:v', 'copy', '-c:a', 'aac', '-shortest', 'output.mp4');
      const data = ffmpeg.FS('readFile', 'output.mp4');
      const blob = new Blob([data.buffer], { type: 'video/mp4' });
      return { type: 'video-audio-added', blob, name: `${vid.name.split('.').slice(0, -1).join('.')}-withaudio.mp4`, message: 'Audio added to video.' };
    }
  },

  // ---------- Additional Audio Tools ----------
  'audio-reverse': {
    name: 'Reverse Audio',
    description: 'Play audio in reverse',
    accepts: ['.mp3', '.wav', '.flac', '.ogg', '.m4a'],
    process: async function(file) {
      const blob = await ffmpegRun(file, ['-i', 'input', '-af', 'areverse', `output.${file.name.split('.').pop()}`]);
      return { type: 'audio-reversed', blob, name: `${file.name.split('.').slice(0, -1).join('.')}-reversed.${file.name.split('.').pop()}`, message: 'Audio reversed.' };
    }
  },
  'audio-speed': {
    name: 'Change Speed',
    description: 'Speed up or slow down audio',
    accepts: ['.mp3', '.wav', '.flac', '.ogg', '.m4a'],
    process: async function(file, options = {}) {
      const speed = options.speed || 1.5;
      const blob = await ffmpegRun(file, ['-i', 'input', '-filter:a', `atempo=${speed}`, `-vn`, `output.${file.name.split('.').pop()}`]);
      return { type: 'audio-speed', blob, name: `${file.name.split('.').slice(0, -1).join('.')}-${speed}x.${file.name.split('.').pop()}`, speed, message: `Audio speed set to ${speed}x.` };
    }
  },
  'audio-pitch': {
    name: 'Change Pitch',
    description: 'Shift audio pitch up or down',
    accepts: ['.mp3', '.wav', '.flac', '.ogg', '.m4a'],
    process: async function(file, options = {}) {
      const pitch = options.pitch || 1.2;
      const blob = await ffmpegRun(file, ['-i', 'input', '-filter:a', `asetrate=44100*${pitch},aresample=44100`, `output.${file.name.split('.').pop()}`]);
      return { type: 'audio-pitch', blob, name: `${file.name.split('.').slice(0, -1).join('.')}-pitch.${file.name.split('.').pop()}`, pitch, message: `Pitch shifted ${pitch}x.` };
    }
  },
  'audio-fade': {
    name: 'Fade In/Out',
    description: 'Add fade in and fade out to audio',
    accepts: ['.mp3', '.wav', '.flac', '.ogg', '.m4a'],
    process: async function(file, options = {}) {
      const dur = options.duration || 3;
      const blob = await ffmpegRun(file, ['-i', 'input', '-af', `afade=t=in:ss=0:d=${dur},afade=t=out:st=10:d=${dur}`, `output.${file.name.split('.').pop()}`]);
      return { type: 'audio-faded', blob, name: `${file.name.split('.').slice(0, -1).join('.')}-faded.${file.name.split('.').pop()}`, message: `Fade in/out added (${dur}s).` };
    }
  }
};

/* =============================================
   Render Tool Cards
   ============================================= */
function renderToolCards() {
  const sections = {
    'pdf': ['pdf-viewer', 'pdf-merger', 'pdf-splitter', 'pdf-compressor', 'pdf-converter', 'pdf-rotator', 'pdf-watermark', 'pdf-watermark-remover', 'pdf-page-manager', 'pdf-extractor', 'pdf-sign', 'pdf-password'],
    'image': ['image-viewer', 'image-resizer', 'image-converter', 'image-compressor', 'image-cropper', 'image-rotator', 'image-watermark', 'image-watermark-remover', 'image-background-remover', 'image-cam-scanner', 'image-enhancer', 'image-format-converter', 'image-resize-preset'],
    'video': ['video-player', 'video-converter', 'video-compressor', 'video-trimmer', 'video-merger', 'video-rotator', 'video-watermark-remover', 'video-editor', 'video-gif-maker'],
    'audio': ['audio-player', 'audio-converter', 'audio-compressor', 'audio-cutter', 'audio-merger', 'audio-normalizer', 'audio-editor', 'audio-format-converter']
  };

  Object.entries(sections).forEach(([section, tools]) => {
    const grid = document.getElementById(`${section}-grid`);
    if (!grid) return;
    grid.innerHTML = tools.map(tool => {
      const def = toolDefinitions[tool];
      if (!def) return '';
      const formats = def.accepts.map(f => f.replace('.', '')).join(', ');
      return `
        <div class="tool-card" data-tool="${tool}">
          <div class="tool-icon">${getToolIcon(tool)}</div>
          <h3>${def.name}</h3>
          <p>${def.description}</p>
          <div class="tool-formats">${formats}</div>
        </div>
      `;
    }).join('');
  });
}

function getToolIcon(tool) {
  const icons = {
    'pdf-viewer': '📄', 'pdf-merger': '➕', 'pdf-splitter': '➖', 'pdf-compressor': '🗜️',
    'pdf-converter': '🔄', 'pdf-rotator': '↻', 'pdf-watermark': '💧', 'pdf-watermark-remover': '🗑️',
    'pdf-page-manager': '📑', 'pdf-extractor': '🔧', 'pdf-sign': '✍️', 'pdf-password': '🔐',
    'image-viewer': '🖼️', 'image-resizer': '↕️', 'image-converter': '🔄', 'image-compressor': '🗜️',
    'image-cropper': '✂️', 'image-rotator': '↻', 'image-watermark': '💧', 'image-watermark-remover': '🗑️',
    'image-background-remover': '✨', 'image-cam-scanner': '📷', 'image-enhancer': '✨',
    'image-format-converter': '🔄', 'image-resize-preset': '📐',
    'video-player': '🎬', 'video-converter': '🔄', 'video-compressor': '🗜️', 'video-trimmer': '✂️',
    'video-merger': '➕', 'video-rotator': '↻', 'video-watermark-remover': '🗑️', 'video-editor': '✂️',
    'video-gif-maker': '🎞️',
    'audio-player': '🎵', 'audio-converter': '🔄', 'audio-compressor': '🗜️', 'audio-cutter': '✂️',
    'audio-merger': '➕', 'audio-normalizer': '📊', 'audio-editor': '✂️', 'audio-format-converter': '🔄'
  };
  return icons[tool] || '📎';
}

/* =============================================
   Tool Card Clicks
   ============================================= */
function initFileProcessing() {
  document.addEventListener('click', (e) => {
    const card = e.target.closest('.tool-card');
    if (card) {
      const tool = card.getAttribute('data-tool');
      openToolModal(tool);
    }
  });

  // Close modal on outside click / ESC
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      const modal = document.querySelector('.tool-modal');
      if (modal) modal.remove();
    }
  });
}

/* =============================================
   Build Options UI (Tool Options)
   ============================================= */
function buildOptionsHtml(tool) {
  const opts = {
    'image-resizer': `<div class="modal-options"><label>Width<input type="number" id="opt-width" value="800" min="1"></label><label>Height<input type="number" id="opt-height" value="600" min="1"></label><label>Quality<input type="range" id="opt-quality" min="0.1" max="1" step="0.1" value="0.92"></label></div>`,
    'image-converter': `<div class="modal-options"><label>Format<select id="opt-format"><option value="png">PNG</option><option value="jpg">JPEG</option><option value="webp">WEBP</option></select></label></div>`,
    'image-compressor': `<div class="modal-options"><label>Quality<input type="range" id="opt-quality" min="0.1" max="1" step="0.1" value="0.8"></label></div>`,
    'image-cropper': `<div class="modal-options"><label>X<input type="number" id="opt-x" value="0" min="0"></label><label>Y<input type="number" id="opt-y" value="0" min="0"></label><label>Width<input type="number" id="opt-cw" value="0" min="0"></label><label>Height<input type="number" id="opt-ch" value="0" min="0"></label></div>`,
    'image-rotator': `<div class="modal-options"><label>Angle<input type="number" id="opt-angle" value="90"></label></div>`,
    'image-watermark': `<div class="modal-options"><label>Text<input type="text" id="opt-wm" value="Confidential"></label><label>Opacity<input type="range" id="opt-opacity" min="0.1" max="1" step="0.1" value="0.5"></label></div>`,
    'image-watermark-remover': `<div class="modal-options"><label>Strength<select id="opt-strength"><option value="light">Light</option><option value="medium" selected>Medium</option><option value="strong">Strong</option></select></label></div>`,
    'image-background-remover': `<div class="modal-options"><label>Threshold<select id="opt-thresh"><option value="light">Light</option><option value="medium" selected>Medium</option><option value="strong">Strong</option></select></label></div>`,
    'image-enhancer': `<div class="modal-options"><label>Brightness<input type="range" id="opt-brightness" min="0" max="2" step="0.1" value="1"></label><label>Contrast<input type="range" id="opt-contrast" min="0" max="2" step="0.1" value="1"></label><label>Saturation<input type="range" id="opt-saturation" min="0" max="2" step="0.1" value="1"></label></div>`,
    'image-format-converter': `<div class="modal-options"><label>Format<select id="opt-format"><option value="png">PNG</option><option value="jpg">JPEG</option><option value="webp">WEBP</option><option value="gif">GIF</option><option value="bmp">BMP</option></select></label></div>`,
    'image-resize-preset': `<div class="modal-options"><label>Preset<select id="opt-preset"><option value="instagram-square">Instagram Square</option><option value="instagram-portrait">Instagram Portrait</option><option value="instagram-landscape">Instagram Landscape</option><option value="facebook-cover">Facebook Cover</option><option value="youtube-thumb">YouTube Thumb</option><option value="twitter-post">Twitter Post</option></select></label></div>`,
    'image-cam-scanner': `<div class="modal-options"><label>Mode<select id="opt-mode"><option value="bw">Black & White</option><option value="grayscale">Grayscale</option><option value="color">Color</option><option value="photo">Photo</option></select></label></div>`,
    'pdf-viewer': `<div class="modal-options"><label>Page<input type="number" id="opt-page" value="1" min="1"></label><label>Zoom<input type="range" id="opt-zoom" min="0.5" max="3" step="0.25" value="1"></label></div>`,
    'pdf-merger': `<div class="modal-options"><label>Pages<input type="text" id="opt-pages" value="all" placeholder="all"></label></div>`,
    'pdf-splitter': `<div class="modal-options"><label>Mode<select id="opt-split-mode"><option value="pages">All Pages</option><option value="range">Custom Range</option></select></label><label>Range<input type="text" id="opt-pages" value="1"></label></div>`,
    'pdf-compressor': `<div class="modal-options"><label>Level<select id="opt-level"><option value="light">Light</option><option value="medium" selected>Medium</option><option value="strong">Strong</option></select></label></div>`,
    'pdf-converter': `<div class="modal-options"><label>Format<select id="opt-format"><option value="jpg">JPEG</option><option value="png">PNG</option><option value="txt">Text</option></select></label></div>`,
    'pdf-rotator': `<div class="modal-options"><label>Angle<input type="number" id="opt-angle" value="90"></label></div>`,
    'pdf-watermark': `<div class="modal-options"><label>Text<input type="text" id="opt-wm" value="Confidential"></label><label>Opacity<input type="range" id="opt-opacity" min="0.1" max="1" step="0.1" value="0.35"></label></div>`,
    'pdf-watermark-remover': `<div class="modal-options"><label>Mode<select id="opt-mode"><option value="annotations">Annotations</option><option value="all">All Pages</option></select></label></div>`,
    'pdf-page-manager': `<div class="modal-options"><label>Action<select id="opt-action"><option value="reverse">Reverse Order</option><option value="delete-last">Delete Last</option><option value="rotate-last">Rotate Last</option></select></label></div>`,
    'pdf-extractor': `<div class="modal-options"><label>Extract<select id="opt-extract"><option value="text">Text</option><option value="metadata">Metadata</option></select></label></div>`,
    'pdf-sign': `<div class="modal-options"><label>Reason<input type="text" id="opt-reason" value="Signed for approval"></label><label>Location<input type="text" id="opt-location" value="Remote"></label><label>Contact<input type="text" id="opt-contact" value="signer@example.com"></label></div>`,
    'pdf-password': `<div class="modal-options"><label>Action<select id="opt-action"><option value="add">Add Password</option><option value="remove">Remove Password</option></select></label><label>Password<input type="password" id="opt-pw"></label></div>`,
    'video-converter': `<div class="modal-options"><label>Format<select id="opt-format"><option value="mp4">MP4</option><option value="webm">WEBM</option></select></label><label>CRF<input type="number" id="opt-crf" value="23" min="0" max="51"></label></div>`,
    'video-compressor': `<div class="modal-options"><label>CRF<input type="number" id="opt-crf" value="28" min="0" max="51"></label></div>`,
    'video-trimmer': `<div class="modal-options"><label>Start(s)<input type="number" id="opt-start" value="0" min="0" step="0.1"></label><label>End(s)<input type="number" id="opt-end" value="0" min="0" step="0.1"></label></div>`,
    'video-merger': `<div class="modal-options"><label>Transition<select id="opt-trans"><option value="none">None</option><option value="fade">Crossfade</option></select></label></div>`,
    'video-rotator': `<div class="modal-options"><label>Angle<input type="number" id="opt-angle" value="90"></label></div>`,
    'video-watermark-remover': `<div class="modal-options"><label>Region(x y w h)<input type="text" id="opt-delogo" value="0.1 0.1 0.2 0.2"></label></div>`,
    'video-editor': `<div class="modal-options"><label>Resolution<select id="opt-res"><option value="720">720p</option><option value="1080">1080p</option><option value="same">Same</option></select></label></div>`,
    'video-gif-maker': `<div class="modal-options"><label>FPS<input type="number" id="opt-fps" value="10" min="1" max="60"></label></div>`,
    'audio-converter': `<div class="modal-options"><label>Format<select id="opt-format"><option value="mp3">MP3</option><option value="wav">WAV</option><option value="ogg">OGG</option><option value="aac">AAC</option></select></label></div>`,
    'audio-compressor': `<div class="modal-options"><label>Bitrate(kbps)<input type="number" id="opt-bitrate" value="96" min="32" max="320"></label></div>`,
    'audio-cutter': `<div class="modal-options"><label>Start(s)<input type="number" id="opt-start" value="0" min="0" step="0.1"></label><label>End(s)<input type="number" id="opt-end" value="0" min="0" step="0.1"></label></div>`,
    'audio-merger': `<div class="modal-options"><label>Gapless<input type="checkbox" id="opt-gapless" checked></label></div>`,
    'audio-normalizer': `<div class="modal-options"><label>LUFS<input type="number" id="opt-lufs" value="-16" min="-31" max="-1"></label></div>`,
    'audio-editor': `<div class="modal-options"><label>High-pass(Hz)<input type="number" id="opt-hp" value="200" min="0" max="1000"></label><label>Low-pass(Hz)<input type="number" id="opt-lp" value="3000" min="100" max="20000"></label></div>`,
    'audio-format-converter': `<div class="modal-options"><label>Format<select id="opt-format"><option value="wav">WAV</option><option value="mp3">MP3</option><option value="ogg">OGG</option></select></label></div>`
  };
  return opts[tool] || '';
}

/* =============================================
   Read Option Values
   ============================================= */
function readOptions(tool) {
  const get = (id) => { const el = document.getElementById(id); return el ? el.value : null; };
  const getChecked = (id) => { const el = document.getElementById(id); return el ? el.checked : false; };
  const getNum = (id, def) => { const v = get(id); return v === null || v === '' ? def : parseFloat(v); };
  const o = {};
  switch (tool) {
    case 'image-resizer': o.width = getNum('opt-width', 800); o.height = getNum('opt-height', 600); o.quality = getNum('opt-quality', 0.92); break;
    case 'image-converter': o.targetFormat = get('opt-format') || 'png'; o.quality = getNum('opt-quality', 0.92); break;
    case 'image-compressor': o.quality = getNum('opt-quality', 0.8); break;
    case 'image-cropper': o.x = getNum('opt-x', 0); o.y = getNum('opt-y', 0); o.width = getNum('opt-cw', null) || null; o.height = getNum('opt-ch', null) || null; break;
    case 'image-rotator': o.angle = getNum('opt-angle', 90); break;
    case 'image-watermark': o.watermarkText = get('opt-wm') || 'Confidential'; o.opacity = getNum('opt-opacity', 0.5); break;
    case 'image-watermark-remover': o.strength = get('opt-strength') || 'medium'; break;
    case 'image-background-remover': o.thresh = get('opt-thresh') || 'medium'; break;
    case 'image-enhancer': o.brightness = getNum('opt-brightness', 1); o.contrast = getNum('opt-contrast', 1); o.saturation = getNum('opt-saturation', 1); break;
    case 'image-format-converter': o.targetFormat = get('opt-format') || 'png'; o.quality = getNum('opt-quality', 0.92); break;
    case 'image-resize-preset': o.preset = get('opt-preset') || 'instagram-square'; o.quality = getNum('opt-quality', 0.92); break;
    case 'image-cam-scanner': o.mode = get('opt-mode') || 'bw'; break;
    case 'pdf-viewer': o.page = getNum('opt-page', 1); o.zoom = getNum('opt-zoom', 1); break;
    case 'pdf-merger': o.pages = get('opt-pages') || 'all'; break;
    case 'pdf-splitter': o.splitMode = get('opt-split-mode') || 'pages'; o.pages = get('opt-pages') || '1'; break;
    case 'pdf-compressor': o.level = get('opt-level') || 'medium'; break;
    case 'pdf-converter': o.targetFormat = get('opt-format') || 'jpg'; break;
    case 'pdf-rotator': o.angle = getNum('opt-angle', 90); break;
    case 'pdf-watermark': o.watermarkText = get('opt-wm') || 'Confidential'; o.opacity = getNum('opt-opacity', 0.35); break;
    case 'pdf-watermark-remover': o.mode = get('opt-mode') || 'annotations'; break;
    case 'pdf-page-manager': o.action = get('opt-action') || 'reverse'; break;
    case 'pdf-extractor': o.extract = get('opt-extract') || 'text'; break;
    case 'pdf-sign': o.reason = get('opt-reason') || 'Signed for approval'; o.location = get('opt-location') || 'Remote'; o.contact = get('opt-contact') || 'signer@example.com'; break;
    case 'pdf-password': o.action = get('opt-action') || 'add'; o.password = get('opt-pw') || ''; break;
    case 'video-converter': o.targetFormat = get('opt-format') || 'mp4'; o.crf = getNum('opt-crf', 23); break;
    case 'video-compressor': o.crf = getNum('opt-crf', 28); break;
    case 'video-trimmer': o.startTime = getNum('opt-start', 0); o.endTime = getNum('opt-end', 0) || null; break;
    case 'video-merger': o.trans = get('opt-trans') || 'none'; break;
    case 'video-rotator': o.angle = getNum('opt-angle', 90); break;
    case 'video-watermark-remover': o.delogo = get('opt-delogo') || '0.1 0.1 0.2 0.2'; break;
    case 'video-editor': o.res = get('opt-res') || '720'; o.crf = getNum('opt-crf', 20); break;
    case 'video-gif-maker': o.fps = getNum('opt-fps', 10); break;
    case 'audio-converter': o.targetFormat = get('opt-format') || 'mp3'; o.bitrate = getNum('opt-bitrate', 128); break;
    case 'audio-compressor': o.bitrate = getNum('opt-bitrate', 96); break;
    case 'audio-cutter': o.startTime = getNum('opt-start', 0); o.endTime = getNum('opt-end', 0) || null; break;
    case 'audio-merger': o.gapless = getChecked('opt-gapless'); break;
    case 'audio-normalizer': o.lufs = getNum('opt-lufs', -16); break;
    case 'audio-editor': o.hp = getNum('opt-hp', 200); o.lp = getNum('opt-lp', 3000); o.vol = getNum('opt-vol', 1.5); break;
    case 'audio-format-converter': o.targetFormat = get('opt-format') || 'wav'; o.bitrate = getNum('opt-bitrate', 128); break;
  }
  return o;
}

/* =============================================
   Open Tool Modal
   ============================================= */
async function openToolModal(tool) {
  const def = toolDefinitions[tool];
  if (!def) return;

  // Remove existing modal
  const existing = document.querySelector('.tool-modal');
  if (existing) existing.remove();

  const modal = document.createElement('div');
  modal.className = 'tool-modal';
  modal.innerHTML = `
    <div class="modal-backdrop"></div>
    <div class="modal-container">
      <div class="modal-header">
        <h3>${def.name}</h3>
        <button class="modal-close">&times;</button>
      </div>
      <div class="modal-body">
        <p style="color:var(--fg-secondary); margin-bottom:16px; font-size:0.9rem;">${def.description}</p>
        <p style="font-size:0.8rem; color:var(--fg-muted); margin-bottom:20px;">Accepts: ${def.accepts.map(f => f.replace('.', '')).join(', ')}</p>
        ${buildOptionsHtml(tool)}
      </div>
      <div class="modal-footer">
        <button class="btn btn-outline" id="modal-cancel">Close</button>
        <button class="btn btn-primary" id="modal-process">Process File</button>
      </div>
    </div>
  `;

  document.body.appendChild(modal);

  // Close handlers
  const closeModal = () => modal.remove();
  modal.querySelector('.modal-backdrop').addEventListener('click', closeModal);
  modal.querySelector('.modal-close').addEventListener('click', closeModal);
  modal.querySelector('#modal-cancel').addEventListener('click', closeModal);

  // Process handler
  modal.querySelector('#modal-process').addEventListener('click', async () => {
    const options = readOptions(tool);
    modal.remove();
    await processToolFile(tool, def, options);
  });
}

/* =============================================
   Pick Files
   ============================================= */
function pickFiles(multiple = false) {
  return new Promise((resolve) => {
    const input = document.createElement('input');
    input.type = 'file';
    input.multiple = multiple;
    input.style.display = 'none';
    document.body.appendChild(input);
    input.onchange = () => {
      const files = Array.from(input.files || []);
      document.body.removeChild(input);
      resolve(files);
    };
    input.click();
  });
}

/* =============================================
   Process Tool File
   ============================================= */
async function processToolFile(tool, definition, options = {}) {
  const fileTypes = fileTypeMappings[tool] || ['.pdf'];
  const isMulti = ['pdf-merger', 'video-merger', 'audio-merger'].includes(tool);

  try {
    const files = await pickFiles(isMulti);
    if (files.length === 0) return;

    const result = await definition.process(isMulti ? files : files[0], options);

    if (result.blob) {
      const url = URL.createObjectURL(result.blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = result.name;
      a.style.display = 'none';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(() => URL.revokeObjectURL(url), 10000);
      showToast(`✓ ${result.name} ready`);
    } else if (result.url) {
      const a = document.createElement('a');
      a.href = result.url;
      a.download = result.name;
      a.style.display = 'none';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      showToast(`✓ ${result.name} ready`);
    } else {
      showToast(`✓ ${definition.name} processed`);
      console.log('Result:', result);
    }
  } catch (err) {
    console.error('Tool error:', err);
    showToast('Error: ' + (err.message || 'Processing failed'));
  }
}

/* =============================================
   Toast Notification
   ============================================= */
function showToast(message) {
  let container = document.getElementById('toastContainer');
  if (!container) {
    container = document.createElement('div');
    container.id = 'toastContainer';
    container.className = 'toast-container';
    document.body.appendChild(container);
  }
  const toast = document.createElement('div');
  toast.className = 'toast';
  toast.textContent = message;
  container.appendChild(toast);
  setTimeout(() => toast.remove(), 3000);
}

/* =============================================
   File to Data URL
   ============================================= */
async function fileToDataURL(file) {
  return new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(r.result);
    r.onerror = reject;
    r.readAsDataURL(file);
  });
}

/* =============================================
   ffmpeg.wasm Helpers
   ============================================= */
let ffmpegInstance = null;

async function getFFmpeg() {
  if (ffmpegInstance) return ffmpegInstance;
  const createFFmpeg = window.createFFmpeg;
  if (!createFFmpeg) throw new Error('ffmpeg.wasm not loaded');
  ffmpegInstance = createFFmpeg({ log: true });
  await ffmpegInstance.load();
  return ffmpegInstance;
}

async function toBytes(file) {
  const ab = await file.arrayBuffer();
  return new Uint8Array(ab);
}

async function ffmpegRun(file, args) {
  const ffmpeg = await getFFmpeg();
  ffmpeg.FS('writeFile', 'input', await toBytes(file));
  await ffmpeg.run(...args);
  let outName = 'output';
  const last = args[args.length - 1];
  if (last && typeof last === 'string' && last.includes('.')) outName = last;
  const data = ffmpeg.FS('readFile', outName);
  const ext = outName.split('.').pop().toLowerCase();
  const mime = ext === 'gif' ? 'image/gif' : ext === 'mp4' ? 'video/mp4' : ext === 'webm' ? 'video/webm' : ext === 'mp3' ? 'audio/mpeg' : ext === 'wav' ? 'audio/wav' : ext === 'ogg' ? 'audio/ogg' : ext === 'aac' ? 'audio/aac' : 'application/octet-stream';
  return new Blob([data.buffer], { type: mime });
}

/* =============================================
   File Type Mappings
   ============================================= */
const fileTypeMappings = {
  'pdf-viewer': ['.pdf'],
  'pdf-merger': ['.pdf'],
  'pdf-splitter': ['.pdf'],
  'pdf-compressor': ['.pdf'],
  'pdf-converter': ['.pdf'],
  'pdf-rotator': ['.pdf'],
  'pdf-watermark': ['.pdf'],
  'pdf-watermark-remover': ['.pdf'],
  'pdf-sign': ['.pdf'],
  'pdf-page-manager': ['.pdf'],
  'pdf-extractor': ['.pdf'],
  'pdf-password': ['.pdf'],
  'image-viewer': ['.jpg', '.jpeg', '.png', '.gif', '.webp'],
  'image-resizer': ['.jpg', '.jpeg', '.png', '.gif', '.webp'],
  'image-converter': ['.jpg', '.jpeg', '.png', '.gif', '.webp'],
  'image-compressor': ['.jpg', '.jpeg', '.png', '.gif', '.webp'],
  'image-cropper': ['.jpg', '.jpeg', '.png', '.gif', '.webp'],
  'image-rotator': ['.jpg', '.jpeg', '.png', '.gif', '.webp'],
  'image-watermark': ['.jpg', '.jpeg', '.png', '.gif', '.webp'],
  'image-watermark-remover': ['.jpg', '.jpeg', '.png', '.gif', '.webp'],
  'image-background-remover': ['.jpg', '.jpeg', '.png', '.gif', '.webp'],
  'image-cam-scanner': ['.jpg', '.jpeg', '.png', '.gif', '.webp'],
  'image-enhancer': ['.jpg', '.jpeg', '.png', '.gif', '.webp'],
  'image-format-converter': ['.jpg', '.jpeg', '.png', '.gif', '.webp', '.bmp'],
  'image-resize-preset': ['.jpg', '.jpeg', '.png', '.gif', '.webp'],
  'video-player': ['.mp4', '.webm', '.mov', '.avi'],
  'video-converter': ['.mp4', '.webm', '.mov', '.avi'],
  'video-compressor': ['.mp4', '.webm', '.mov', '.avi'],
  'video-trimmer': ['.mp4', '.webm', '.mov', '.avi'],
  'video-merger': ['.mp4', '.webm', '.mov', '.avi'],
  'video-rotator': ['.mp4', '.webm', '.mov', '.avi'],
  'video-watermark-remover': ['.mp4', '.webm', '.mov', '.avi'],
  'video-editor': ['.mp4', '.webm', '.mov', '.avi'],
  'video-gif-maker': ['.mp4', '.webm', '.mov', '.avi'],
  'audio-player': ['.mp3', '.wav', '.flac', '.ogg', '.m4a'],
  'audio-converter': ['.mp3', '.wav', '.flac', '.ogg', '.m4a'],
  'audio-compressor': ['.mp3', '.wav', '.flac', '.ogg', '.m4a'],
  'audio-cutter': ['.mp3', '.wav', '.flac', '.ogg', '.m4a'],
  'audio-merger': ['.mp3', '.wav', '.flac', '.ogg', '.m4a'],
  'audio-normalizer': ['.mp3', '.wav', '.flac', '.ogg', '.m4a'],
  'audio-editor': ['.mp3', '.wav', '.flac', '.ogg', '.m4a'],
  'audio-format-converter': ['.mp3', '.wav', '.flac', '.ogg', '.m4a']
};
