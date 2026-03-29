import axios from 'axios';
import { z } from 'zod';

const ImportFigmaSchema = z.object({
  figmaUrl: z.string().url('Invalid Figma URL format'),
  accessToken: z.string().optional(),
  options: z.object({
    includeComponents: z.boolean().default(true),
    includeStyles: z.boolean().default(true),
    preserveLayers: z.boolean().default(true),
    extractImages: z.boolean().default(false),
    includeVariants: z.boolean().default(false),
    generateResponsive: z.boolean().default(false),
  }).optional(),
});

const ExportToFigmaSchema = z.object({
  designId: z.string().min(1),
  figmaTeamId: z.string().min(1),
  fileName: z.string().min(1),
  options: z.object({
    createComponents: z.boolean().default(true),
    preserveStyles: z.boolean().default(true),
    includeAssets: z.boolean().default(true),
    organizeInFrames: z.boolean().default(true),
  }).optional(),
});

const GetFigmaFileSchema = z.object({
  fileId: z.string().min(1),
  accessToken: z.string().optional(),
});

const GetFigmaComponentsSchema = z.object({
  fileId: z.string().min(1),
  accessToken: z.string().optional(),
  includeVariants: z.boolean().default(false),
});

const GetFigmaStylesSchema = z.object({
  fileId: z.string().min(1),
  accessToken: z.string().optional(),
  styleTypes: z.array(z.enum(['FILL', 'TEXT', 'EFFECT', 'GRID'])).optional(),
});

export class FigmaIntegration {
  private accessToken: string;
  private baseUrl = 'https://api.figma.com/v1';
  private imageCache = new Map<string, string>();

  constructor() {
    this.accessToken = process.env.FIGMA_ACCESS_TOKEN || '';
  }

  async import(args: unknown) {
    const { figmaUrl, accessToken, options = {} } = ImportFigmaSchema.parse(args);
    const token = accessToken || this.accessToken;

    if (!token) {
      throw new Error('Figma access token is required. Please set FIGMA_ACCESS_TOKEN environment variable or provide token in request.');
    }

    try {
      // Extract file ID from URL
      const fileId = this.extractFileId(figmaUrl);
      if (!fileId) {
        throw new Error('Invalid Figma URL format. Expected format: https://figma.com/file/FILE_ID/FILE_NAME');
      }

      // Fetch file data
      const response = await axios.get(`${this.baseUrl}/files/${fileId}`, {
        headers: {
          'X-Figma-Token': token,
        },
        timeout: 30000,
      });

      const figmaFile = response.data;

      // Validate file structure
      if (!figmaFile.document || !figmaFile.document.children) {
        throw new Error('Invalid Figma file structure');
      }

      // Process the file based on options
      const processedDesign = await this.processFigmaFile(figmaFile, options);

      return {
        content: [
          {
            type: 'text',
            text: JSON.stringify({
              success: true,
              figmaFileId: fileId,
              design: processedDesign,
              metadata: {
                name: figmaFile.name,
                lastModified: figmaFile.lastModified,
                version: figmaFile.version,
                thumbnailUrl: figmaFile.thumbnailUrl,
                documentId: figmaFile.documentId,
                schemaVersion: figmaFile.schemaVersion,
              },
              importOptions: options,
            }, null, 2),
          },
        ],
      };
    } catch (error) {
      if (axios.isAxiosError(error)) {
        const status = error.response?.status;
        const message = error.response?.data?.error || error.message;
        
        if (status === 401) {
          throw new Error('Invalid Figma access token. Please check your token and try again.');
        } else if (status === 403) {
          throw new Error('Access denied. Please ensure the token has proper permissions for this file.');
        } else if (status === 404) {
          throw new Error('Figma file not found. Please check the URL and your access permissions.');
        } else {
          throw new Error(`Figma API error (${status}): ${message}`);
        }
      }
      
      return {
        content: [
          {
            type: 'text',
            text: JSON.stringify({
              success: false,
              error: error instanceof Error ? error.message : 'Unknown error during Figma import',
            }, null, 2),
          },
        ],
      };
    }
  }

  async export(args: unknown) {
    const { designId, figmaTeamId, fileName, options = {} } = ExportToFigmaSchema.parse(args);

    if (!this.accessToken) {
      throw new Error('Figma access token is required. Please set FIGMA_ACCESS_TOKEN environment variable.');
    }

    try {
      // In a real implementation, this would:
      // 1. Load the design from DesignOS database
      // 2. Convert to Figma format
      // 3. Create new Figma file
      // 4. Upload design data

      const figmaFileData = await this.convertToFigmaFormat(designId);

      // Create new Figma file
      const createResponse = await axios.post(`${this.baseUrl}/files/${figmaTeamId}`, {
        name: fileName,
        ...(figmaFileData as any),
      }, {
        headers: {
          'X-Figma-Token': this.accessToken,
        },
        timeout: 30000,
      });

      return {
        content: [
          {
            type: 'text',
            text: JSON.stringify({
              success: true,
              designId,
              figmaFileId: createResponse.data.key,
              figmaUrl: `https://www.figma.com/file/${createResponse.data.key}/${fileName}`,
              fileName,
              teamId: figmaTeamId,
              exportOptions: options,
            }, null, 2),
          },
        ],
      };
    } catch (error) {
      if (axios.isAxiosError(error)) {
        const status = error.response?.status;
        const message = error.response?.data?.error || error.message;
        
        if (status === 401) {
          throw new Error('Invalid Figma access token. Please check your token and try again.');
        } else if (status === 403) {
          throw new Error('Access denied. Please ensure the token has proper permissions for team operations.');
        } else if (status === 404) {
          throw new Error('Figma team not found. Please check the team ID.');
        } else {
          throw new Error(`Figma API error (${status}): ${message}`);
        }
      }
      
      return {
        content: [
          {
            type: 'text',
            text: JSON.stringify({
              success: false,
              error: error instanceof Error ? error.message : 'Unknown error during Figma export',
            }, null, 2),
          },
        ],
      };
    }
  }

  async getFile(args: unknown) {
    const { fileId, accessToken } = GetFigmaFileSchema.parse(args);
    const token = accessToken || this.accessToken;

    if (!token) {
      throw new Error('Figma access token is required');
    }

    try {
      const response = await axios.get(`${this.baseUrl}/files/${fileId}`, {
        headers: {
          'X-Figma-Token': token,
        },
        timeout: 30000,
      });

      return {
        content: [
          {
            type: 'text',
            text: JSON.stringify({
              success: true,
              file: response.data,
            }, null, 2),
          },
        ],
      };
    } catch (error) {
      if (axios.isAxiosError(error)) {
        const status = error.response?.status;
        const message = error.response?.data?.error || error.message;
        
        if (status === 404) {
          throw new Error('Figma file not found');
        } else if (status === 401) {
          throw new Error('Invalid Figma access token');
        }
      }
      
      throw new Error(`Failed to get Figma file: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  async getComponents(args: unknown) {
    const { fileId, accessToken, includeVariants = false } = GetFigmaComponentsSchema.parse(args);
    const token = accessToken || this.accessToken;

    if (!token) {
      throw new Error('Figma access token is required');
    }

    try {
      // Get file data first
      const fileResponse = await this.getFile({ fileId, accessToken });
      const fileData = JSON.parse(fileResponse.content[0].text as string);

      if (!fileData.success) {
        throw new Error('Failed to fetch Figma file');
      }

      // Extract components from the file
      const components = await this.extractComponents(fileData.file.document.children);

      return {
        content: [
          {
            type: 'text',
            text: JSON.stringify({
              success: true,
              components,
              total: components.length,
              includeVariants,
            }, null, 2),
          },
        ],
      };
    } catch (error) {
      return {
        content: [
          {
            type: 'text',
            text: JSON.stringify({
              success: false,
              error: error instanceof Error ? error.message : 'Unknown error',
            }, null, 2),
          },
        ],
      };
    }
  }

  async getStyles(args: unknown) {
    const { fileId, accessToken, styleTypes } = GetFigmaStylesSchema.parse(args);
    const token = accessToken || this.accessToken;

    if (!token) {
      throw new Error('Figma access token is required');
    }

    try {
      // Get file data first
      const fileResponse = await this.getFile({ fileId, accessToken });
      const fileData = JSON.parse(fileResponse.content[0].text as string);

      if (!fileData.success) {
        throw new Error('Failed to fetch Figma file');
      }

      // Extract styles from the file
      const styles = await this.extractStyles(fileData.file.styles || {});

      return {
        content: [
          {
            type: 'text',
            text: JSON.stringify({
              success: true,
              styles,
              total: Object.keys(styles).reduce((acc, key) => acc + styles[key].length, 0),
              styleTypes,
            }, null, 2),
          },
        ],
      };
    } catch (error) {
      return {
        content: [
          {
            type: 'text',
            text: JSON.stringify({
              success: false,
              error: error instanceof Error ? error.message : 'Unknown error',
            }, null, 2),
          },
        ],
      };
    }
  }

  private extractFileId(url: string): string | null {
    // Extract file ID from various Figma URL formats
    const patterns = [
      /figma\.com\/file\/([a-zA-Z0-9]+)/,
      /figma\.com\/design\/([a-zA-Z0-9]+)/,
      /([a-zA-Z0-9]{22,})/, // Direct file ID
    ];

    for (const pattern of patterns) {
      const match = url.match(pattern);
      if (match) {
        return match[1];
      }
    }

    return null;
  }

  private async processFigmaFile(figmaFile: any, options: any) {
    const canvas = figmaFile.document.children[0]; // Get first canvas/frame
    if (!canvas) {
      throw new Error('No canvas found in Figma file');
    }

    const design = {
      id: `figma-import-${Date.now()}`,
      name: figmaFile.name,
      type: 'figma-import',
      html: '',
      css: '',
      components: [] as any[],
      styles: {},
      layers: [] as any[],
      images: [] as any[],
      metadata: {
        version: figmaFile.version,
        lastModified: figmaFile.lastModified,
        thumbnailUrl: figmaFile.thumbnailUrl,
        documentId: figmaFile.documentId,
        schemaVersion: figmaFile.schemaVersion,
      },
    };

    // Process layers
    if (options.preserveLayers !== false) {
      design.layers = await this.processLayers(canvas.children, options) as any[];
    }

    // Extract components
    if (options.includeComponents) {
      design.components = await this.extractComponents(canvas.children) as any[];
    }

    // Extract styles
    if (options.includeStyles) {
      design.styles = await this.extractStyles(figmaFile.styles || {});
    }

    // Extract images
    if (options.extractImages) {
      design.images = await this.extractImages(canvas.children, figmaFile.documentId);
    }

    // Generate HTML/CSS from Figma layers
    const { html, css } = await this.generateCodeFromLayers(canvas.children);
    design.html = html;
    design.css = css;

    return design;
  }

  private async processLayers(layers: any[], options: any): Promise<any[]> {
    return layers.map((layer) => ({
      id: layer.id,
      name: layer.name,
      type: layer.type,
      visible: layer.visible,
      locked: layer.locked,
      opacity: layer.opacity,
      x: layer.absoluteBoundingBox?.x || 0,
      y: layer.absoluteBoundingBox?.y || 0,
      width: layer.absoluteBoundingBox?.width || 0,
      height: layer.absoluteBoundingBox?.height || 0,
      fills: layer.fills || [],
      strokes: layer.strokes || [],
      effects: layer.effects || [],
      children: layer.children ? this.processLayers(layer.children, options) : [],
    }));
  }

  private async extractComponents(layers: any[]): Promise<any[]> {
    const components: any[] = [];

    for (const layer of layers) {
      if (layer.type === 'COMPONENT' || layer.type === 'COMPONENT_SET') {
        components.push({
          id: layer.id,
          name: layer.name,
          type: layer.type,
          description: layer.description || '',
          constraints: layer.constraints,
          layoutMode: layer.layoutMode,
          primaryAxisSizingMode: layer.primaryAxisSizingMode,
          counterAxisSizingMode: layer.counterAxisSizingMode,
        });
      }

      if (layer.children) {
        components.push(...await this.extractComponents(layer.children));
      }
    }

    return components;
  }

  private async extractStyles(styles: any): Promise<any> {
    const extractedStyles: any = {};

    Object.keys(styles).forEach((styleType) => {
      extractedStyles[styleType] = styles[styleType].map((style: any) => ({
        key: style.key,
        name: style.name,
        description: style.description,
        style_type: style.style_type,
        remote: style.remote,
      }));
    });

    return extractedStyles;
  }

  private async generateCodeFromLayers(layers: any[], options?: any): Promise<{ html: string; css: string }> {
    let html = '<div class="figma-import">\n';
    let css = '.figma-import {\n  position: relative;\n  width: 100%;\n  max-width: 1200px;\n  margin: 0 auto;\n}\n\n';

    // Add responsive CSS if requested
    if (options?.generateResponsive) {
      css += '@media (max-width: 768px) {\n  .figma-import {\n    max-width: 100%;\n    padding: 0 16px;\n  }\n}\n\n';
    }

    layers.forEach((layer, index) => {
      const layerClass = `layer-${index}`;
      const layerId = layer.id || `layer-${index}`;
      
      // Generate semantic HTML based on layer type
      let htmlTag = 'div';
      if (layer.type === 'TEXT') {
        htmlTag = layer.name.toLowerCase().includes('heading') ? 'h2' : 'p';
      } else if (layer.type === 'RECTANGLE' || layer.type === 'FRAME') {
        htmlTag = 'div';
      }

      html += `  <${htmlTag} class="${layerClass}" id="${layerId}">${layer.name}</${htmlTag}>\n`;

      // Generate CSS for the layer
      css += `.${layerClass} {\n`;
      
      if (layer.absoluteBoundingBox) {
        if (options?.generateResponsive) {
          css += `  position: relative;\n`;
          css += `  margin-bottom: 16px;\n`;
          css += `  width: ${Math.round(layer.absoluteBoundingBox.width)}px;\n`;
          css += `  height: ${Math.round(layer.absoluteBoundingBox.height)}px;\n`;
        } else {
          css += `  position: absolute;\n`;
          css += `  left: ${Math.round(layer.absoluteBoundingBox.x)}px;\n`;
          css += `  top: ${Math.round(layer.absoluteBoundingBox.y)}px;\n`;
          css += `  width: ${Math.round(layer.absoluteBoundingBox.width)}px;\n`;
          css += `  height: ${Math.round(layer.absoluteBoundingBox.height)}px;\n`;
        }
      }

      // Handle fills
      if (layer.fills && layer.fills.length > 0) {
        const fill = layer.fills[0];
        if (fill.type === 'SOLID') {
          const color = this.colorToHex(fill.color);
          css += `  background-color: ${color};\n`;
        } else if (fill.type === 'GRADIENT_LINEAR') {
          const gradient = this.generateGradientCSS(fill);
          css += `  background: ${gradient};\n`;
        } else if (fill.type === 'IMAGE') {
          css += `  background-size: cover;\n`;
          css += `  background-position: center;\n`;
          css += `  background-repeat: no-repeat;\n`;
        }
      }

      // Handle strokes
      if (layer.strokes && layer.strokes.length > 0) {
        const stroke = layer.strokes[0];
        if (stroke.type === 'SOLID') {
          const color = this.colorToHex(stroke.color);
          const strokeWidth = stroke.weight || 1;
          css += `  border: ${stroke.weight}px solid ${color};\n`;
        }
      }

      // Handle corner radius
      if (layer.cornerRadius) {
        css += `  border-radius: ${layer.cornerRadius}px;\n`;
      } else if (layer.topLeftRadius || layer.topRightRadius || layer.bottomLeftRadius || layer.bottomRightRadius) {
        css += `  border-radius: ${layer.topLeftRadius || 0}px ${layer.topRightRadius || 0}px ${layer.bottomRightRadius || 0}px ${layer.bottomLeftRadius || 0}px;\n`;
      }

      // Handle text properties
      if (layer.type === 'TEXT' && layer.style) {
        const style = layer.style;
        css += `  font-family: "${style.fontFamily || 'Inter'}", sans-serif;\n`;
        css += `  font-size: ${style.fontSize || 16}px;\n`;
        css += `  font-weight: ${style.fontWeight || 400};\n`;
        css += `  line-height: ${style.lineHeight || 1.4};\n`;
        css += `  letter-spacing: ${style.letterSpacing || 0}px;\n`;
        
        if (style.textAlignHorizontal) {
          css += `  text-align: ${style.textAlignHorizontal.toLowerCase()};\n`;
        }
        
        if (style.fills && style.fills.length > 0) {
          const textFill = style.fills[0];
          if (textFill.type === 'SOLID') {
            const color = this.colorToHex(textFill.color);
            css += `  color: ${color};\n`;
          }
        }
      }

      // Handle opacity
      if (layer.opacity !== undefined && layer.opacity < 1) {
        css += `  opacity: ${layer.opacity};\n`;
      }

      // Handle shadows
      if (layer.effects && layer.effects.length > 0) {
        const shadows = layer.effects
          .filter((effect: any) => effect.type === 'DROP_SHADOW')
          .map((shadow: any) => {
            const color = this.colorToHex(shadow.color);
            const x = shadow.offset?.x || 0;
            const y = shadow.offset?.y || 0;
            const blur = shadow.radius || 0;
            const opacity = shadow.color?.a || 1;
            return `${x}px ${y}px ${blur}px rgba(${this.extractRgb(color)}, ${opacity})`;
          });
        
        if (shadows.length > 0) {
          css += `  box-shadow: ${shadows.join(', ')};\n`;
        }
      }

      css += '}\n\n';
    });

    html += '</div>';

    return { html, css };
  }

  private generateGradientCSS(gradient: any): string {
    const stops = gradient.gradientStops || [];
    const stopColors = stops.map((stop: any) => {
      const color = this.colorToHex(stop.color);
      const position = Math.round((stop.position || 0) * 100);
      return `${color} ${position}%`;
    }).join(', ');
    
    return `linear-gradient(${gradient.angle || 0}deg, ${stopColors})`;
  }

  private extractRgb(rgba: string): string {
    // Extract RGB values from rgba() or hex color
    if (rgba.startsWith('rgba')) {
      const match = rgba.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)/);
      if (match) {
        return `${match[1]}, ${match[2]}, ${match[3]}`;
      }
    } else if (rgba.startsWith('#')) {
      const hex = rgba.slice(1);
      if (hex.length === 3) {
        const r = parseInt(hex[0] + hex[0], 16);
        const g = parseInt(hex[1] + hex[1], 16);
        const b = parseInt(hex[2] + hex[2], 16);
        return `${r}, ${g}, ${b}`;
      } else if (hex.length === 6) {
        const r = parseInt(hex.slice(0, 2), 16);
        const g = parseInt(hex.slice(2, 4), 16);
        const b = parseInt(hex.slice(4, 6), 16);
        return `${r}, ${g}, ${b}`;
      }
    }
    return '0, 0, 0';
  }

  private colorToHex(color: { r: number; g: number; b: number; a?: number }): string {
    const r = Math.round(color.r * 255);
    const g = Math.round(color.g * 255);
    const b = Math.round(color.b * 255);
    const a = color.a !== undefined ? color.a : 1;

    if (a < 1) {
      return `rgba(${r}, ${g}, ${b}, ${a})`;
    }

    return `#${((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1)}`;
  }

  private async convertToFigmaFormat(designId: string): Promise<any> {
    // In a real implementation, this would:
    // 1. Load the design from database
    // 2. Parse HTML/CSS structure
    // 3. Convert to Figma node structure
    // 4. Generate proper Figma JSON format

    return {
      document: {
        id: '0:0',
        name: 'DesignOS Import',
        type: 'DOCUMENT',
        children: [
          {
            id: '0:1',
            name: 'Page 1',
            type: 'CANVAS',
            children: [
              // Converted design nodes would go here
            ],
          },
        ],
      },
      schemaVersion: 0,
      version: 'DesignOS-Import',
    };
  }

  private async extractImages(layers: any[], documentId: string): Promise<any[]> {
    const images: any[] = [];
    
    for (const layer of layers) {
      // Check if layer has image fill
      if (layer.fills) {
        for (const fill of layer.fills) {
          if (fill.type === 'IMAGE' && fill.imageRef) {
            // Get image URL from Figma API
            const imageUrl = await this.getImageUrl(fill.imageRef, documentId);
            images.push({
              id: layer.id,
              name: layer.name,
              imageUrl,
              imageRef: fill.imageRef,
              width: layer.absoluteBoundingBox?.width || 0,
              height: layer.absoluteBoundingBox?.height || 0,
            });
          }
        }
      }
      
      // Recursively check child layers
      if (layer.children) {
        images.push(...await this.extractImages(layer.children, documentId));
      }
    }
    
    return images;
  }

  private async getImageUrl(imageRef: string, documentId: string): Promise<string> {
    // Check cache first
    if (this.imageCache.has(imageRef)) {
      return this.imageCache.get(imageRef)!;
    }

    try {
      const response = await axios.get(`${this.baseUrl}/images/${documentId}`, {
        params: {
          ids: imageRef,
          format: 'png',
          scale: 2,
        },
        headers: {
          'X-Figma-Token': this.accessToken,
        },
      });

      const imageUrl = response.data.images[imageRef];
      this.imageCache.set(imageRef, imageUrl);
      return imageUrl;
    } catch (error) {
      console.error('Failed to get image URL:', error);
      return '';
    }
  }
}
