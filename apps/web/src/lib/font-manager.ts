const loadedFonts = new Set<string>();

/**
 * Native Font Loader v1.2
 * Dynamically loads and registers Google fonts or custom remote font assets (.ttf, .otf, .woff2)
 * using the standard browser CSS Font Loading API with automatic fallback rendering.
 */
export const loadFont = async (fontFamily: string, fontUrl?: string): Promise<boolean> => {
  if (typeof window === 'undefined') return false;
  if (loadedFonts.has(fontFamily)) return true;

  try {
    let fontFace: FontFace;

    if (fontUrl) {
      console.log(`[Font Loader] Loading custom remote font family "${fontFamily}" from: ${fontUrl}`);
      fontFace = new FontFace(fontFamily, `url(${fontUrl})`);
      const loadedFace = await fontFace.load();
      document.fonts.add(loadedFace);
    } else {
      console.log(`[Font Loader] Loading Google Web Font "${fontFamily}"...`);
      
      // Inject standard Google Fonts stylesheet link
      const fontNameFormatted = fontFamily.replace(/\s+/g, '+');
      const href = `https://fonts.googleapis.com/css2?family=${fontNameFormatted}:wght@300;400;500;600;700;800;900&display=swap`;
      
      // Check if already injected
      let existingLink = document.querySelector(`link[href="${href}"]`);
      if (!existingLink) {
        const link = document.createElement('link');
        link.rel = 'stylesheet';
        link.href = href;
        document.head.appendChild(link);
      }

      // Wait until browser completes style loading
      await document.fonts.ready;
    }

    loadedFonts.add(fontFamily);
    console.log(`[Font Loader] Font family "${fontFamily}" successfully active.`);
    return true;
  } catch (err) {
    console.warn(`[Font Loader] Failed to load font family "${fontFamily}". Cascading to default system fallbacks.`, err);
    return false;
  }
};
