export class AssetService {
  private static UNSPLASH_ACCESS_KEY = process.env.NEXT_PUBLIC_UNSPLASH_ACCESS_KEY;
  private static PEXELS_API_KEY = process.env.NEXT_PUBLIC_PEXELS_API_KEY;

  static async searchImages(query: string, provider: 'unsplash' | 'pexels' = 'unsplash') {
    if (provider === 'unsplash') {
      const res = await fetch(`https://api.unsplash.com/search/photos?query=${query}&per_page=20`, {
        headers: { Authorization: `Client-ID ${this.UNSPLASH_ACCESS_KEY}` }
      });
      const data = await res.json();
      return data.results.map((r: any) => ({
        id: r.id,
        url: r.urls.regular,
        thumb: r.urls.thumb,
        author: r.user.name,
        source: 'Unsplash'
      }));
    } else {
      const res = await fetch(`https://api.pexels.com/v1/search?query=${query}&per_page=20`, {
        headers: { Authorization: this.PEXELS_API_KEY || '' }
      });
      const data = await res.json();
      return data.photos.map((p: any) => ({
        id: p.id,
        url: p.src.large,
        thumb: p.src.small,
        author: p.photographer,
        source: 'Pexels'
      }));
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
