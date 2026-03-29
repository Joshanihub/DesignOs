# Figma Integration Documentation

## Overview

DesignOS provides comprehensive Figma integration allowing seamless import/export of designs between Figma and DesignOS. This integration supports component extraction, style preservation, image handling, and responsive design generation.

## Features

### 🔄 **Import Capabilities**
- **Full Design Import**: Import complete Figma files with all layers and properties
- **Component Extraction**: Extract and preserve Figma components and variants
- **Style Preservation**: Import colors, typography, and effects from Figma styles
- **Layer Management**: Preserve layer hierarchy and organization
- **Image Extraction**: Extract and download images from Figma designs
- **Responsive Generation**: Convert absolute positioning to responsive layouts

### 📤 **Export Capabilities**
- **Design Export**: Export DesignOS designs back to Figma format
- **Team Integration**: Create files directly in Figma teams
- **Component Creation**: Generate Figma components from DesignOS elements
- **Style Organization**: Preserve and organize styles in Figma
- **Asset Management**: Include images and assets in exported files

### 🔍 **Analysis Tools**
- **File Inspection**: Get detailed file metadata and structure
- **Component Browser**: Browse and analyze Figma components
- **Style Explorer**: Extract and categorize design styles
- **Layer Analysis**: Deep dive into layer properties and relationships

## Setup

### 1. Get Figma Access Token

1. Go to [Figma Account Settings](https://www.figma.com/developers/api#access-tokens)
2. Click "Generate new token"
3. Copy the token (starts with `figd_`)
4. Set environment variable: `export FIGMA_ACCESS_TOKEN=your_token_here`

### 2. Configure MCP Server

Add the Figma integration to your MCP server configuration:

```json
{
  "mcpServers": {
    "designos": {
      "command": "node",
      "args": ["path/to/designos/apps/mcp-server/dist/index.js"],
      "env": {
        "FIGMA_ACCESS_TOKEN": "your_figma_token_here"
      }
    }
  }
}
```

### 3. File Permissions

Ensure your Figma token has access to:
- Files you want to import
- Teams where you want to export files
- Required scopes: `files:read`, `files:write`

## MCP Tools

### `import_figma`

Import a Figma design into DesignOS.

**Parameters:**
- `figmaUrl` (string, required): Figma file URL or ID
- `accessToken` (string, optional): Override environment token
- `options` (object, optional): Import options
  - `includeComponents` (boolean, default: true): Extract components
  - `includeStyles` (boolean, default: true): Extract styles
  - `preserveLayers` (boolean, default: true): Preserve layer hierarchy
  - `extractImages` (boolean, default: false): Download images
  - `includeVariants` (boolean, default: false): Include component variants
  - `generateResponsive` (boolean, default: false): Generate responsive CSS

**Example:**
```json
{
  "figmaUrl": "https://figma.com/file/ABC123/My-Design",
  "options": {
    "includeComponents": true,
    "includeStyles": true,
    "extractImages": true,
    "generateResponsive": true
  }
}
```

**Response:**
```json
{
  "success": true,
  "figmaFileId": "ABC123",
  "design": {
    "id": "figma-import-1234567890",
    "name": "My Design",
    "type": "figma-import",
    "html": "<div class=\"figma-import\">...</div>",
    "css": ".figma-import { ... }",
    "components": [...],
    "styles": {...},
    "layers": [...],
    "images": [...],
    "metadata": {...}
  }
}
```

### `export_to_figma`

Export a DesignOS design to Figma.

**Parameters:**
- `designId` (string, required): DesignOS design ID
- `figmaTeamId` (string, required): Figma team ID
- `fileName` (string, required): Name for the Figma file
- `options` (object, optional): Export options
  - `createComponents` (boolean, default: true): Create Figma components
  - `preserveStyles` (boolean, default: true): Preserve design styles
  - `includeAssets` (boolean, default: true): Include images and assets
  - `organizeInFrames` (boolean, default: true): Organize in frames

**Example:**
```json
{
  "designId": "design-123456",
  "figmaTeamId": "team-789",
  "fileName": "Exported Design",
  "options": {
    "createComponents": true,
    "preserveStyles": true,
    "organizeInFrames": true
  }
}
```

**Response:**
```json
{
  "success": true,
  "designId": "design-123456",
  "figmaFileId": "XYZ789",
  "figmaUrl": "https://figma.com/file/XYZ789/Exported-Design",
  "fileName": "Exported Design",
  "teamId": "team-789"
}
```

### `get_figma_file`

Get detailed information about a Figma file.

**Parameters:**
- `fileId` (string, required): Figma file ID
- `accessToken` (string, optional): Override environment token

**Example:**
```json
{
  "fileId": "ABC123"
}
```

**Response:**
```json
{
  "success": true,
  "file": {
    "name": "My Design",
    "key": "ABC123",
    "thumbnailUrl": "https://s3.amazonaws.com/...",
    "lastModified": "2024-03-28T10:00:00Z",
    "document": {...},
    "components": {...},
    "styles": {...}
  }
}
```

### `get_figma_components`

Extract components from a Figma file.

**Parameters:**
- `fileId` (string, required): Figma file ID
- `accessToken` (string, optional): Override environment token
- `includeVariants` (boolean, default: false): Include component variants

**Example:**
```json
{
  "fileId": "ABC123",
  "includeVariants": true
}
```

**Response:**
```json
{
  "success": true,
  "components": [
    {
      "id": "comp-1",
      "name": "Button",
      "type": "COMPONENT",
      "description": "Primary button component",
      "constraints": {...},
      "layoutMode": "HORIZONTAL",
      "variants": [...]
    }
  ],
  "total": 1,
  "includeVariants": true
}
```

### `get_figma_styles`

Extract styles from a Figma file.

**Parameters:**
- `fileId` (string, required): Figma file ID
- `accessToken` (string, optional): Override environment token
- `styleTypes` (array, optional): Filter by style types

**Example:**
```json
{
  "fileId": "ABC123",
  "styleTypes": ["FILL", "TEXT"]
}
```

**Response:**
```json
{
  "success": true,
  "styles": {
    "FILL": [
      {
        "key": "fill-1",
        "name": "Primary Color",
        "description": "Main brand color",
        "style_type": "FILL",
        "remote": true
      }
    ],
    "TEXT": [...]
  },
  "total": 5,
  "styleTypes": ["FILL", "TEXT"]
}
```

## Code Generation

### HTML Generation

The Figma integration generates semantic HTML based on layer types:

```html
<div class="figma-import">
  <h2 class="layer-0" id="layer-abc">Heading Text</h2>
  <p class="layer-1" id="layer-def">Body text content</p>
  <div class="layer-2" id="layer-ghi">Container element</div>
</div>
```

### CSS Generation

Generated CSS includes:

- **Layout**: Position, size, and spacing
- **Colors**: Solid fills, gradients, and images
- **Typography**: Font family, size, weight, and styling
- **Effects**: Shadows, borders, and corner radius
- **Responsive**: Media queries for mobile layouts

```css
.figma-import {
  position: relative;
  width: 100%;
  max-width: 1200px;
  margin: 0 auto;
}

.layer-0 {
  font-family: "Inter", sans-serif;
  font-size: 24px;
  font-weight: 600;
  color: #1a1a1a;
  margin-bottom: 16px;
}

.layer-1 {
  font-family: "Inter", sans-serif;
  font-size: 16px;
  font-weight: 400;
  color: #666666;
  margin-bottom: 16px;
}

@media (max-width: 768px) {
  .figma-import {
    max-width: 100%;
    padding: 0 16px;
  }
}
```

## Image Handling

### Image Extraction

When `extractImages: true`, the integration:

1. Identifies layers with image fills
2. Extracts image references from Figma
3. Downloads high-resolution images (2x scale)
4. Returns image URLs and metadata

**Image Metadata:**
```json
{
  "id": "layer-abc",
  "name": "Hero Image",
  "imageUrl": "https://s3.amazonaws.com/figma-files/...",
  "imageRef": "img-ref-123",
  "width": 1200,
  "height": 600
}
```

### Caching

Images are cached to improve performance:
- In-memory cache during session
- Automatic cache invalidation
- Support for manual cache clearing

## Error Handling

### Common Errors

**Authentication Errors:**
- `401`: Invalid or expired token
- `403`: Insufficient permissions

**File Access Errors:**
- `404`: File not found
- `403`: No access to file

**Network Errors:**
- Timeout: Request took too long
- Rate limit: Too many requests

### Error Responses

```json
{
  "success": false,
  "error": "Invalid Figma access token. Please check your token and try again."
}
```

## Best Practices

### 1. Token Security
- Store tokens in environment variables
- Use team tokens for shared access
- Rotate tokens regularly
- Never commit tokens to version control

### 2. File Organization
- Use descriptive file names
- Organize components in logical groups
- Use consistent naming conventions
- Add descriptions to components and styles

### 3. Performance
- Use image extraction only when needed
- Enable responsive generation for web designs
- Cache frequently accessed files
- Use component variants efficiently

### 4. Design Consistency
- Maintain consistent naming in Figma
- Use proper component structure
- Define styles for reusable elements
- Test imports with complex designs

## Troubleshooting

### Common Issues

**"Invalid Figma URL format"**
- Ensure URL follows format: `https://figma.com/file/FILE_ID/FILE_NAME`
- Check for typos in the URL
- Verify file is accessible

**"Access denied"**
- Check token permissions
- Verify file sharing settings
- Ensure team access for exports

**"Component extraction failed"**
- Verify components exist in file
- Check component naming
- Ensure file structure is valid

**"Image download failed"**
- Check image references in Figma
- Verify image permissions
- Check network connectivity

### Debug Mode

Enable verbose logging for debugging:

```bash
export DEBUG=figma:*
node dist/index.js
```

## Limitations

### Current Limitations
- **Prototype Links**: Not supported in import/export
- **Vector Networks**: Simplified conversion
- **Auto Layout**: Basic support only
- **Interactive Components**: Static export only
- **Plugin Data**: Not preserved

### Planned Enhancements
- Full auto layout support
- Interactive component export
- Plugin data preservation
- Real-time collaboration
- Version history integration

## API Reference

### Figma API Endpoints Used

- `GET /v1/files/{file_id}` - Get file data
- `GET /v1/files/{file_id}/images` - Get image URLs
- `POST /v1/files/{team_id}` - Create new file
- `GET /v1/files/{file_id}/components` - Get components
- `GET /v1/files/{file_id}/styles` - Get styles

### Rate Limits

- **Read Operations**: 60 requests/minute
- **Write Operations**: 30 requests/minute
- **Image Exports**: 120 requests/minute

## Support

For issues with the Figma integration:

1. Check the [Figma API Documentation](https://www.figma.com/developers/api)
2. Review the [Troubleshooting Guide](#troubleshooting)
3. Check [Common Issues](#common-issues)
4. Create an issue in the DesignOS repository

## Examples

### Complete Import Workflow

```json
{
  "figmaUrl": "https://figma.com/file/ABC123/Landing-Page",
  "options": {
    "includeComponents": true,
    "includeStyles": true,
    "preserveLayers": true,
    "extractImages": true,
    "generateResponsive": true
  }
}
```

### Component Analysis

```json
{
  "fileId": "ABC123",
  "includeVariants": true
}
```

### Style Extraction

```json
{
  "fileId": "ABC123",
  "styleTypes": ["FILL", "TEXT", "EFFECT"]
}
```

### Export to Team

```json
{
  "designId": "design-123456",
  "figmaTeamId": "team-789",
  "fileName": "Updated Landing Page",
  "options": {
    "createComponents": true,
    "preserveStyles": true,
    "organizeInFrames": true
  }
}
```

This comprehensive Figma integration enables seamless workflow between Figma and DesignOS, supporting both import and export operations with full preservation of design intent and structure.
