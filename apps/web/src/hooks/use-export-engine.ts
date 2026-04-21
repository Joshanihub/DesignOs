"use client"

import { useState, useCallback } from 'react'
import JSZip from 'jszip'
import { saveAs } from 'file-saver'

interface ExportOptions {
  format: 'html' | 'zip' | 'assets'
  projectName: string
}

export function useExportEngine() {
  const [isExporting, setIsExporting] = useState(false)
  const [progress, setProgress] = useState(0)

  const exportHeroDesign = useCallback(async (state: any, name: string) => {
    setIsExporting(true)
    setProgress(10)
    
    const zip = new JSZip()
    
    // Generate CSS
    setProgress(30)
    const css = `
/* DesignOS Standalone Export - ${name} */
@import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800;900&family=Outfit:wght@400;500;600;700;800;900&display=swap');

:root {
  --primary: ${state.theme === 'cinematic' ? '#FFB800' : '#8B5CF6'};
  --bg-dark: #0A0A0A;
  --text: #FFFFFF;
  --text-muted: #A1A1AA;
}

* { margin: 0; padding: 0; box-sizing: border-box; }
body { 
  background-color: var(--bg-dark); 
  color: var(--text); 
  font-family: 'Inter', sans-serif;
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow-x: hidden;
}

.hero-stage {
  width: 100%;
  max-width: 1200px;
  padding: 4rem 2rem;
  text-align: ${state.alignment};
  position: relative;
}

.aurora {
  position: fixed;
  inset: 0;
  z-index: -1;
  background: radial-gradient(circle at 50% 50%, var(--primary), transparent 70%);
  opacity: 0.05;
  filter: blur(100px);
}

h1 {
  font-family: 'Outfit', sans-serif;
  font-size: 4.5rem;
  font-weight: 900;
  line-height: 1.1;
  letter-spacing: -0.05em;
  margin-bottom: 1.5rem;
  background: linear-gradient(to bottom, #fff 40%, rgba(255,255,255,0.7));
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
}

p {
  font-size: 1.25rem;
  color: var(--text-muted);
  max-width: 600px;
  margin: 0 ${state.alignment === 'center' ? 'auto' : '0'} 2.5rem;
  line-height: 1.6;
}

.cta-group {
  display: flex;
  gap: 1rem;
  justify-content: ${state.alignment === 'center' ? 'center' : 'flex-start'};
}

.btn {
  padding: 1rem 2rem;
  border-radius: 99px;
  font-weight: 700;
  text-decoration: none;
  font-size: 0.9rem;
  text-transform: uppercase;
  letter-spacing: 0.1em;
  transition: all 0.3s ease;
}

.btn-primary {
  background: var(--primary);
  color: #000;
  box-shadow: 0 10px 30px -10px var(--primary);
}

.btn-secondary {
  background: rgba(255,255,255,0.05);
  color: #fff;
  border: 1px solid rgba(255,255,255,0.1);
}

@media (max-width: 768px) {
  h1 { font-size: 3rem; }
  p { font-size: 1rem; }
}
    `

    // Generate HTML
    setProgress(50)
    const html = `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${name} - DesignOS Export</title>
    <link rel="stylesheet" href="style.css">
</head>
<body>
    <div class="aurora"></div>
    <div class="hero-stage">
        <span style="font-size: 10px; text-transform: uppercase; letter-spacing: 0.2em; color: var(--primary); font-weight: 800; margin-bottom: 1rem; display: block;">
            ${state.badge || 'New Release'}
        </span>
        <h1>${state.headline}</h1>
        <p>${state.subheadline}</p>
        <div class="cta-group">
            ${state.ctaPrimary.label ? `<a href="#" class="btn btn-primary">${state.ctaPrimary.label}</a>` : ''}
            ${state.ctaSecondary.label ? `<a href="#" class="btn btn-secondary">${state.ctaSecondary.label}</a>` : ''}
        </div>
    </div>
</body>
</html>
    `

    setProgress(80)
    zip.file('index.html', html)
    zip.file('style.css', css)
    
    const content = await zip.generateAsync({ type: 'blob' })
    saveAs(content, `${name.toLowerCase().replace(/\s+/g, '-')}-export.zip`)
    
    setProgress(100)
    setTimeout(() => {
      setIsExporting(false)
      setProgress(0)
    }, 1000)
  }, [])

  const exportShowcaseAssets = useCallback(async (state: any, name: string) => {
    setIsExporting(true)
    setProgress(10)
    
    const zip = new JSZip()
    const assetsFolder = zip.folder('assets')
    
    setProgress(40)
    state.logos.forEach((logo: any, idx: number) => {
      if (logo.url && logo.url.startsWith('data:')) {
        // Handle data URLs
        const base64Data = logo.url.split(',')[1]
        assetsFolder?.file(`${logo.name || 'logo-' + idx}.png`, base64Data, { base64: true })
      } else if (logo.url) {
        // For external URLs in a real app, you'd fetch them here
        // For now we'll create a manifest
        assetsFolder?.file(`readme-${idx}.txt`, `External Asset: ${logo.url}`)
      }
    })
    
    setProgress(80)
    zip.file('manifest.json', JSON.stringify(state, null, 2))
    
    const content = await zip.generateAsync({ type: 'blob' })
    saveAs(content, `${name.toLowerCase().replace(/\s+/g, '-')}-assets.zip`)
    
    setProgress(100)
    setTimeout(() => {
      setIsExporting(false)
      setProgress(0)
    }, 1000)
  }, [])

  return {
    exportHeroDesign,
    exportShowcaseAssets,
    isExporting,
    progress
  }
}
