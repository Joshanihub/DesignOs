# DesignOS CLI

Command-line interface for DesignOS - Generate and export designs from your terminal.

## Installation

```bash
npm install -g designos-cli
```

Or use npx without installing:

```bash
npx designos generate "modern landing page"
```

## Quick Start

1. **Generate a design:**
   ```bash
   designos generate "Create a modern SaaS landing page" --style modern --framework react
   ```

2. **Initialize a project:**
   ```bash
   designos init my-project --template landing
   ```

3. **Export to different formats:**
   ```bash
   designos export ./my-project --format vue --minify
   ```

## Commands

### `generate`

Generate a design from a prompt using AI.

```bash
designos generate <prompt> [options]
```

**Arguments:**
- `<prompt>` - Design prompt describing what to create

**Options:**
- `-s, --style <style>` - Design style (modern, minimal, bold, elegant, glassmorphism, dark-luxury)
- `-f, --framework <framework>` - Target framework (html, react, vue, angular, svelte)
- `-m, --mode <mode>` - Design mode (landing-page, dashboard, portfolio, mobile-app, component)
- `-o, --output <output>` - Output directory (default: ./output)
- `--format <format>` - Output format (single-file, component-folder, full-project)

**Examples:**
```bash
# Generate a modern React landing page
designos generate "SaaS landing page with hero and pricing" --style modern --framework react

# Generate a minimal dashboard
designos generate "Clean admin dashboard" --style minimal --mode dashboard --framework vue

# Generate with custom output
designos generate "Portfolio website" --style elegant --output ./my-designs
```

### `export`

Export an existing design to different formats.

```bash
designos export <input> [options]
```

**Arguments:**
- `<input>` - Input file or directory path

**Options:**
- `-f, --format <format>` - Export format (html, react, vue, css, figma)
- `-o, --output <output>` - Output directory (default: ./export)
- `--minify` - Minify output code
- `--responsive` - Add responsive design

**Examples:**
```bash
# Export HTML to React
designos export ./index.html --format react

# Export project to Vue with minification
designos export ./my-project --format vue --minify

# Export to Figma format
designos export ./design --format figma
```

### `init`

Initialize a new DesignOS project with templates.

```bash
designos init [project-name] [options]
```

**Arguments:**
- `[project-name]` - Project name (default: designos-project)

**Options:**
- `-t, --template <template>` - Project template (landing, dashboard, portfolio)
- `--no-git` - Skip git initialization
- `--no-install` - Skip dependency installation

**Examples:**
```bash
# Create a landing page project
designos init my-landing --template landing

# Create a dashboard project
designos init admin-dashboard --template dashboard

# Create project without git
designos init quick-prototype --template portfolio --no-git
```

### `config`

Configure DesignOS CLI settings and API keys.

```bash
designos config [options]
```

**Options:**
- `--api-key <key>` - Set Anthropic API key
- `--figma-token <token>` - Set Figma access token
- `--github-token <token>` - Set GitHub access token
- `--vercel-token <token>` - Set Vercel access token
- `--list` - List current configuration

**Examples:**
```bash
# Set API key
designos config --api-key your_anthropic_api_key_here

# Interactive configuration
designos config

# List current config
designos config --list
```

## Configuration

### Environment Variables

You can set these environment variables instead of using the config command:

```bash
export ANTHROPIC_API_KEY=your_api_key_here
export FIGMA_ACCESS_TOKEN=your_figma_token
export GITHUB_ACCESS_TOKEN=your_github_token
export VERCEL_ACCESS_TOKEN=your_vercel_token
```

### Config File

Configuration is stored in `~/.designos/config.json`:

```json
{
  "apiKey": "your_anthropic_api_key",
  "figmaToken": "your_figma_token",
  "githubToken": "your_github_token",
  "vercelToken": "your_vercel_token",
  "defaultStyle": "modern",
  "defaultFramework": "html",
  "defaultMode": "landing-page"
}
```

## Templates

### Landing Page
Modern landing page with hero section, features, and pricing.

**Features:**
- Hero section with CTA
- Feature cards grid
- Pricing tiers
- Responsive design
- Dark theme with gold accents

**Usage:**
```bash
designos init my-landing --template landing
```

### Dashboard
Admin dashboard with sidebar navigation and stats.

**Features:**
- Sidebar navigation
- Top stats cards
- Recent projects list
- User menu
- Responsive layout

**Usage:**
```bash
designos init my-dashboard --template dashboard
```

### Portfolio
Personal portfolio with project gallery.

**Features:**
- Hero section with intro
- Project grid with tags
- About section
- Contact form
- Smooth animations

**Usage:**
```bash
designos init my-portfolio --template portfolio
```

## Output Formats

### Single File
Complete HTML file with embedded CSS and JavaScript.

**Structure:**
```
output/
└── index.html
```

### Component Folder
Separated HTML, CSS, and JavaScript files.

**Structure:**
```
output/
├── component/
│   ├── index.html
│   ├── styles.css
│   ├── script.js
│   └── README.md
```

### Full Project
Complete project structure with package.json and configuration.

**Structure:**
```
output/
├── index.html
├── package.json
├── README.md
└── .gitignore
```

## Integration with DesignOS

The CLI integrates seamlessly with the DesignOS ecosystem:

- **MCP Server**: Use CLI commands from AI tools
- **Web Platform**: Sync projects with DesignOS web app
- **Collaboration**: Share designs via GitHub integration
- **Deployment**: Deploy directly to Vercel

## Examples

### Workflow Example

```bash
# 1. Configure API key
designos config --api-key your_api_key

# 2. Generate a design
designos generate "Modern SaaS landing page" --style modern --framework react

# 3. Export to different formats
designos export ./output --format vue --minify
designos export ./output --format css

# 4. Initialize a new project
designos init my-project --template landing

# 5. Start development
cd my-project
npm start
```

### Advanced Usage

```bash
# Generate with specific options
designos generate "E-commerce product page" \
  --style bold \
  --framework react \
  --mode component \
  --format component-folder \
  --output ./products

# Export with optimizations
designos export ./design \
  --format html \
  --minify \
  --responsive \
  --output ./optimized

# Create project with custom settings
designos init custom-project \
  --template dashboard \
  --no-git \
  --no-install
```

## API Keys Setup

### Anthropic Claude (Required)
1. Go to [https://console.anthropic.com](https://console.anthropic.com)
2. Create an account
3. Generate an API key
4. Set it with: `designos config --api-key YOUR_KEY`

### Figma (Optional)
1. Go to [https://www.figma.com/developers](https://www.figma.com/developers)
2. Create a new access token
3. Set it with: `designos config --figma-token YOUR_TOKEN`

### GitHub (Optional)
1. Go to [https://github.com/settings/tokens](https://github.com/settings/tokens)
2. Generate a personal access token
3. Set it with: `designos config --github-token YOUR_TOKEN`

### Vercel (Optional)
1. Go to [https://vercel.com/account/tokens](https://vercel.com/account/tokens)
2. Create a new token
3. Set it with: `designos config --vercel-token YOUR_TOKEN`

## Troubleshooting

### Common Issues

**"API key not found"**
```bash
# Check your configuration
designos config --list

# Or set the key
designos config --api-key your_key
```

**"Generation failed"**
- Check your internet connection
- Verify your Anthropic API key is valid
- Try a simpler prompt

**"Export failed"**
- Ensure the input file exists
- Check file permissions
- Verify the output directory is writable

### Debug Mode

Enable verbose output for debugging:

```bash
designos --verbose generate "test design"
```

### Logs

CLI logs are stored in `~/.designos/logs/`.

## Support

- **Documentation**: [https://docs.designos.com/cli](https://docs.designos.com/cli)
- **Issues**: [GitHub Issues](https://github.com/designos/cli/issues)
- **Community**: [Discord](https://discord.gg/designos)
- **Email**: support@designos.com

## Contributing

We welcome contributions! See our [contributing guide](https://github.com/designos/cli/blob/main/CONTRIBUTING.md) for details.

## License

MIT License - see [LICENSE](https://github.com/designos/cli/blob/main/LICENSE) file for details.
