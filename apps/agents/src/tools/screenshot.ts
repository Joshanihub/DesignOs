// Dynamic import for puppeteer to avoid build issues
let puppeteer: any = null;

async function getPuppeteer() {
  if (!puppeteer) {
    puppeteer = await import('puppeteer');
  }
  return puppeteer;
}

export interface ScreenshotOptions {
  url: string;
  width?: number;
  height?: number;
  fullPage?: boolean;
  quality?: number;
  format?: 'png' | 'jpeg' | 'webp';
  waitUntil?: 'load' | 'domcontentloaded' | 'networkidle0' | 'networkidle2';
  timeout?: number;
}

export interface ScreenshotResult {
  success: boolean;
  imageData?: string; // Base64 encoded image
  metadata?: {
    title?: string;
    description?: string;
    url: string;
    timestamp: string;
    dimensions: {
      width: number;
      height: number;
    };
  };
  error?: string;
}

export class ScreenshotTool {
  private browser: any = null;

  async getBrowser() {
    if (!this.browser) {
      const puppeteerModule = await getPuppeteer();
      this.browser = await puppeteerModule.launch({
        headless: true,
        args: [
          '--no-sandbox',
          '--disable-setuid-sandbox',
          '--disable-dev-shm-usage',
          '--disable-accelerated-2d-canvas',
          '--no-first-run',
          '--no-zygote',
          '--single-process',
          '--disable-gpu',
        ],
      });
    }
    return this.browser;
  }

  async captureScreenshot(options: ScreenshotOptions): Promise<ScreenshotResult> {
    const startTime = Date.now();
    
    try {
      const browser = await this.getBrowser();
      const page = await browser.newPage();

      // Set viewport
      await page.setViewport({
        width: options.width || 1920,
        height: options.height || 1080,
        deviceScaleFactor: 1,
      });

      // Set user agent
      await page.setUserAgent(
        'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36'
      );

      // Navigate to the URL
      const response = await page.goto(options.url, {
        waitUntil: options.waitUntil || 'networkidle2',
        timeout: options.timeout || 30000,
      });

      if (!response || !response.ok()) {
        throw new Error(`Failed to load page: ${response?.status()}`);
      }

      // Get page metadata
      const title = await page.title();
      const description = await page.$eval('meta[name="description"]', (el: any) => 
        el ? el.getAttribute('content') : ''
      ).catch(() => '');

      // Take screenshot
      const imageData = await page.screenshot({
        type: options.format || 'png',
        quality: options.quality || 90,
        fullPage: options.fullPage !== false,
        encoding: 'base64',
      });

      await page.close();

      return {
        success: true,
        imageData: imageData as string,
        metadata: {
          title,
          description,
          url: options.url,
          timestamp: new Date().toISOString(),
          dimensions: {
            width: options.width || 1920,
            height: options.height || 1080,
          },
        },
      };
    } catch (error) {
      console.error('Screenshot capture failed:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
        metadata: {
          url: options.url,
          timestamp: new Date().toISOString(),
          dimensions: {
            width: options.width || 1920,
            height: options.height || 1080,
          },
        },
      };
    }
  }

  async captureMobileScreenshot(url: string): Promise<ScreenshotResult> {
    return this.captureScreenshot({
      url,
      width: 375,
      height: 667,
      fullPage: true,
      quality: 80,
      format: 'png',
    });
  }

  async captureTabletScreenshot(url: string): Promise<ScreenshotResult> {
    return this.captureScreenshot({
      url,
      width: 768,
      height: 1024,
      fullPage: true,
      quality: 85,
      format: 'png',
    });
  }

  async captureDesktopScreenshot(url: string): Promise<ScreenshotResult> {
    return this.captureScreenshot({
      url,
      width: 1920,
      height: 1080,
      fullPage: true,
      quality: 90,
      format: 'png',
    });
  }

  async captureMultipleViewports(url: string): Promise<{
    mobile: ScreenshotResult;
    tablet: ScreenshotResult;
    desktop: ScreenshotResult;
  }> {
    const [mobile, tablet, desktop] = await Promise.all([
      this.captureMobileScreenshot(url),
      this.captureTabletScreenshot(url),
      this.captureDesktopScreenshot(url),
    ]);

    return { mobile, tablet, desktop };
  }

  async close() {
    if (this.browser) {
      await this.browser.close();
      this.browser = null;
    }
  }
}

// Cleanup on process exit
process.on('exit', async () => {
  const tool = new ScreenshotTool();
  await tool.close();
});
