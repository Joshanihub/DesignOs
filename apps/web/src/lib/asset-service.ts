export class AssetService {
  private static UNSPLASH_ACCESS_KEY = process.env.NEXT_PUBLIC_UNSPLASH_ACCESS_KEY;
  private static PEXELS_API_KEY = process.env.NEXT_PUBLIC_PEXELS_API_KEY;

  static async searchImages(query: string, provider: 'unsplash' | 'pexels' = 'unsplash') {
    try {
      const res = await fetch(`/api/assets/search?query=${encodeURIComponent(query)}&provider=${provider}`);
      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || `${provider} search failed`);
      }

      if (provider === 'unsplash') {
        if (!data.results) {
          console.error('Unsplash API returned unexpected data structure:', data);
          return [];
        }

        return data.results.map((r: any) => ({
          id: r.id,
          url: r.urls.regular,
          thumb: r.urls.thumb,
          author: r.user.name,
          source: 'Unsplash'
        }));
      } else {
        if (!data.photos) {
          console.error('Pexels API returned unexpected data structure:', data);
          return [];
        }

        return data.photos.map((p: any) => ({
          id: p.id,
          url: p.src.large,
          thumb: p.src.small,
          author: p.photographer,
          source: 'Pexels'
        }));
      }
    } catch (error) {
      console.error('AssetService search error:', error);
      throw error;
    }
  }

  static async searchIcons(query: string) {
    const res = await fetch(`https://api.iconify.design/search?query=${query}`);
    const data = await res.json();
    // Iconify returns icon names, we can use them with their SVG API
    return data.icons.map((icon: string) => ({
      id: icon,
      name: icon,
      url: `https://api.iconify.design/${icon}.svg`,
      source: 'Iconify'
    }));
  }
}
