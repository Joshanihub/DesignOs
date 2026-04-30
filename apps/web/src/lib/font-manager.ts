import WebFont from 'webfontloader';

const loadedFonts = new Set<string>();

export const loadFont = (fontFamily: string, callback?: () => void) => {
  if (loadedFonts.has(fontFamily)) {
    if (callback) callback();
    return;
  }

  WebFont.load({
    google: {
      families: [`${fontFamily}:300,400,500,600,700,800,900`]
    },
    active: () => {
      loadedFonts.add(fontFamily);
      if (callback) callback();
    },
    inactive: () => {
      console.warn(`Font ${fontFamily} could not be loaded.`);
      if (callback) callback();
    }
  });
};
