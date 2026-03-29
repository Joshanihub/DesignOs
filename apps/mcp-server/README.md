# DesignOS MCP Server

Expose DesignOS design tools as an MCP (Model Context Protocol) server for AI tools like Claude Desktop, Cursor, and Windsurf.

## Features

### Core Design Tools
- **generate_design** - Generate designs from prompts using AI
- **shuffle_design** - Create variations of existing designs
- **export_design** - Export designs to multiple formats (HTML, React, Vue, CSS, Figma)
- **get_components** - Browse design components and templates
- **analyze_design** - Analyze designs for accessibility, performance, and best practices
- **apply_brand_kit** - Apply brand kits to designs

### Platform Integrations
- **Figma Integration** - Import/export Figma designs
- **GitHub Integration** - Push generated code as PRs
- **Vercel Integration** - One-click deployments
- **Media APIs** - Unsplash + Pexels for automatic image filling
- **Google Fonts** - Font browsing and AI-powered pairings

## Installation

1. Clone the repository and navigate to the MCP server:
```bash
cd apps/mcp-server
```

2. Install dependencies:
```bash
npm install
```

3. Copy environment template:
```bash
cp .env.example .env
```

4. Configure your API keys in `.env`:
```env
ANTHROPIC_API_KEY=your_anthropic_api_key_here
FIGMA_ACCESS_TOKEN=your_figma_access_token_here
GITHUB_ACCESS_TOKEN=your_github_personal_access_token_here
VERCEL_ACCESS_TOKEN=your_vercel_access_token_here
UNSPLASH_ACCESS_KEY=your_unsplash_access_key_here
PEXELS_API_KEY=your_pexels_api_key_here
GOOGLE_FONTS_API_KEY=your_google_fonts_api_key_here
```

## Usage

### Development
```bash
npm run dev
```

### Production
```bash
npm run build
npm start
```

### MCP Client Configuration

Add to your MCP client configuration (e.g., Claude Desktop):

```json
{
  "mcpServers": {
    "designos": {
      "command": "node",
      "args": ["path/to/designos/apps/mcp-server/dist/index.js"],
      "env": {
        "ANTHROPIC_API_KEY": "your_api_key_here"
      }
    }
  }
}
```

## Available Tools

### Design Generation
- `generate_design(prompt, style, framework, mode)`
- `shuffle_design(designId, aspect)`
- `export_design(designId, format, options)`

### Design Analysis
- `get_components(category, style)`
- `analyze_design(designId, checks)`
- `apply_brand_kit(designId, brandKit)`

### Platform Integrations
- `import_figma(figmaUrl, accessToken, options)`
- `export_to_figma(designId, figmaTeamId, fileName)`
- `push_to_github(designId, repository, options)`
- `deploy_to_vercel(designId, projectName, options)`

### Media & Fonts
- `fill_images(designId, style, source)`
- `browse_fonts(category, search, limit)`
- `suggest_font_pairings(designId, style)`

## Example Usage

### Generate a Modern Landing Page
```
generate_design({
  "prompt": "Create a modern SaaS landing page with hero section, features, and pricing",
  "style": "modern",
  "framework": "react",
  "mode": "landing-page"
})
```

### Import from Figma
```
import_figma({
  "figmaUrl": "https://www.figma.com/file/ABC123/My-Design",
  "options": {
    "includeComponents": true,
    "includeStyles": true,
    "preserveLayers": true
  }
})
```

### Push to GitHub
```
push_to_github({
  "designId": "design-123",
  "repository": "myorg/myrepo",
  "fileStructure": "component-folder",
  "prTitle": "Add new landing page design"
})
```

### Deploy to Vercel
```
deploy_to_vercel({
  "designId": "design-123",
  "projectName": "my-awesome-design",
  "environment": "preview"
})
```

## API Keys Setup

### Required Keys
- **Anthropic Claude** - For AI design generation
  - Get from: https://console.anthropic.com/
  - Required for: `generate_design`, `shuffle_design`, `analyze_design`

### Optional Keys (for platform integrations)
- **Figma** - For Figma import/export
  - Get from: https://www.figma.com/developers/api#access-tokens
  - Required for: `import_figma`, `export_to_figma`

- **GitHub** - For pushing code as PRs
  - Get from: https://github.com/settings/tokens
  - Required for: `push_to_github`

- **Vercel** - For deployments
  - Get from: https://vercel.com/account/tokens
  - Required for: `deploy_to_vercel`

- **Unsplash** - For stock photos
  - Get from: https://unsplash.com/developers
  - Required for: `fill_images`

- **Pexels** - For stock photos
  - Get from: https://www.pexels.com/api/
  - Required for: `fill_images`

- **Google Fonts** - For font browsing
  - Get from: https://developers.google.com/fonts/docs/developer_api
  - Required for: `browse_fonts`, `suggest_font_pairings`

## Architecture

```
src/
├── index.ts              # Main MCP server
├── tools/
│   ├── design-generator.ts  # Core design tools
│   ├── figma.ts            # Figma integration
│   ├── github.ts           # GitHub integration
│   ├── vercel.ts           # Vercel integration
│   ├── media.ts            # Unsplash/Pexels APIs
│   └── fonts.ts            # Google Fonts API
└── types/
    └── index.ts            # TypeScript type definitions
```

## Development

### Building
```bash
npm run build
```

### Type Checking
```bash
npm run type-check
```

### Linting
```bash
npm run lint
```

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## License

MIT License - see LICENSE file for details.

## Support

For issues and questions:
- GitHub Issues: https://github.com/your-org/designos/issues
- Documentation: https://docs.designos.com
- Community: https://discord.gg/designos
