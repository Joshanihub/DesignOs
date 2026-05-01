/**
 * Unsplash API Utility
 * Provides server-side access to Unsplash photos and search.
 */

export interface UnsplashPhoto {
  id: string;
  urls: {
    raw: string;
    full: string;
    regular: string;
    small: string;
    thumb: string;
  };
  user: {
    name: string;
    username: string;
    links: {
      html: string;
    };
  };
  links: {
    html: string;
    download_location: string;
  };
  description: string | null;
  alt_description: string | null;
}

/**
 * Search Unsplash for photos based on a query
 */
export const searchUnsplash = async (query: string, perPage: number = 20): Promise<UnsplashPhoto[]> => {
  const accessKey = process.env.UNSPLASH_ACCESS_KEY;
  
  if (!accessKey) {
    console.error('[Unsplash] Missing UNSPLASH_ACCESS_KEY in environment variables');
    return [];
  }

  try {
    const response = await fetch(
      `https://api.unsplash.com/search/photos?query=${encodeURIComponent(query)}&per_page=${perPage}&client_id=${accessKey}`,
      {
        next: { revalidate: 3600 }, // Cache for 1 hour
      }
    );

    if (!response.ok) {
      const errorData = await response.json();
      console.error('[Unsplash] API Error:', errorData);
      return [];
    }

    const data = await response.json();
    return data.results;
  } catch (error) {
    console.error('[Unsplash] Fetch error:', error);
    return [];
  }
};

/**
 * Trigger download tracking for Unsplash (required by API terms)
 */
export const trackUnsplashDownload = async (downloadLocation: string) => {
  const accessKey = process.env.UNSPLASH_ACCESS_KEY;
  
  if (!accessKey) return;

  try {
    await fetch(`${downloadLocation}&client_id=${accessKey}`);
  } catch (error) {
    console.error('[Unsplash] Download tracking error:', error);
  }
};
