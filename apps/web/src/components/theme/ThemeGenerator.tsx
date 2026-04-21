"use client"

import { useState, useCallback } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { 
  Palette, 
  Wand2, 
  Copy, 
  Download, 
  Settings, 
  Play, 
  RefreshCw,
  Eye, 
  EyeOff,
  Sun, 
  Moon,
  Code,
  CheckCircle,
  AlertTriangle,
  Info,
  Sparkles,
  Zap,
  Target
} from 'lucide-react'
import { useThemeGenerator, useThemeToggle, Theme, ThemeGenerationOptions } from '@/lib/theme-generator'
import { useScreenReader } from '@/hooks/use-accessibility'

interface ThemeGeneratorProps {
  className?: string
}

export function ThemeGenerator({ 
  className = ""
}: ThemeGeneratorProps) {
  const { announce } = useScreenReader()
  const [showPreview, setShowPreview] = useState(true)
  const [exportFormat, setExportFormat] = useState<'css' | 'json' | 'tailwind'>('css')
  const [customColors, setCustomColors] = useState<string[]>(['', '', ''])
  const [showAdvanced, setShowAdvanced] = useState(false)

  const {
    currentTheme,
    isGenerating,
    generationOptions,
    generateTheme,
    exportTheme,
    getThemeHistory,
    updateGenerationOptions
  } = useThemeGenerator()

  const { isDark, currentTheme: toggleTheme, toggleTheme: toggleThemeMode, applyTheme } = useThemeToggle()

  const handleGenerate = useCallback(async () => {
    announce('Generating theme with AI')
    const theme = await generateTheme({
      ...generationOptions,
      primaryColor: customColors[0] || undefined,
      accentColor: customColors[1] || undefined,
      backgroundColor: customColors[2] || undefined
    })
    if (theme) {
      announce('Theme generated successfully')
      applyTheme(theme)
    }
  }, [generationOptions, customColors, generateTheme, applyTheme, announce])

  const handleExport = useCallback(() => {
    const exported = exportTheme(exportFormat)
    if (exported) {
      navigator.clipboard.writeText(exported)
      announce(`${exportFormat.toUpperCase()} theme exported to clipboard`)
    }
  }, [exportTheme, exportFormat, announce])

  const handleTogglePreview = useCallback(() => {
    setShowPreview(!showPreview)
    announce(`Preview ${showPreview ? 'hidden' : 'shown'}`)
  }, [showPreview, announce])

  const getStyleIcon = (style: string) => {
    switch (style) {
      case 'minimal':
        return <Target className="w-4 h-4" />
      case 'bold':
        return <Zap className="w-4 h-4" />
      case 'elegant':
        return <Sparkles className="w-4 h-4" />
      case 'modern':
        return <Palette className="w-4 h-4" />
      case 'vintage':
        return <Sun className="w-4 h-4" />
      case 'neon':
        return <Moon className="w-4 h-4" />
      case 'pastel':
        return <Eye className="w-4 h-4" />
      case 'corporate':
        return <Settings className="w-4 h-4" />
      default:
        return <Palette className="w-4 h-4" />
    }
  }

  const ColorSwatch = ({ color, label }: { color: any, label: string }) => (
    <div className="flex items-center gap-2">
      <div
        className="w-8 h-8 rounded border border-[var(--border)]"
        style={{ backgroundColor: color.value }}
        title={color.name}
      />
      <div className="flex-1">
        <div className="text-xs text-[var(--text)]">{label}</div>
        <div className="text-xs text-[var(--text-muted)]">{color.value}</div>
      </div>
    </div>
  )

  const ThemePreview = ({ theme }: { theme: Theme }) => (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div
          className="p-4 rounded border border-[var(--border)]"
          style={{ backgroundColor: theme.palette.background.primary.value }}
        >
          <h3
            className="font-medium mb-2"
            style={{ color: theme.palette.text.primary.value }}
          >
            Primary Background
          </h3>
          <p
            className="text-sm"
            style={{ color: theme.palette.text.secondary.value }}
          >
            Sample text with primary background and secondary text color
          </p>
          <Button
            className="mt-2"
            style={{
              backgroundColor: theme.palette.primary.value,
              color: theme.palette.text.inverse.value
            }}
          >
            Primary Button
          </Button>
        </div>

        <div
          className="p-4 rounded border border-[var(--border)]"
          style={{ backgroundColor: theme.palette.surface.primary.value }}
        >
          <h3
            className="font-medium mb-2"
            style={{ color: theme.palette.text.primary.value }}
          >
            Surface Background
          </h3>
          <p
            className="text-sm"
            style={{ color: theme.palette.text.secondary.value }}
          >
            Sample text with surface background and secondary text color
          </p>
          <Button
            className="mt-2"
            variant="outline"
            style={{
              borderColor: theme.palette.border.primary.value,
              color: theme.palette.text.primary.value
            }}
          >
            Surface Button
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-2">
        <div
          className="p-3 rounded text-center"
          style={{ backgroundColor: theme.palette.primary.value }}
        >
          <div
            className="text-sm font-medium"
            style={{ color: theme.palette.text.inverse.value }}
          >
            Primary
          </div>
        </div>
        <div
          className="p-3 rounded text-center"
          style={{ backgroundColor: theme.palette.secondary.value }}
        >
          <div
            className="text-sm font-medium"
            style={{ color: theme.palette.text.inverse.value }}
          >
            Secondary
          </div>
        </div>
        <div
          className="p-3 rounded text-center"
          style={{ backgroundColor: theme.palette.accent.value }}
        >
          <div
            className="text-sm font-medium"
            style={{ color: theme.palette.text.inverse.value }}
          >
            Accent
          </div>
        </div>
      </div>

      <div className="space-y-2">
        <div className="text-sm text-[var(--text)]">Typography Sample</div>
        <div
          style={{
            fontFamily: theme.typography.fontFamily.primary,
            color: theme.palette.text.primary.value
          }}
        >
          <h1 className="text-2xl font-bold">Heading 1</h1>
          <h2 className="text-xl font-semibold">Heading 2</h2>
          <h3 className="text-lg font-medium">Heading 3</h3>
          <p className="text-base">Regular paragraph text for readability testing.</p>
          <p className="text-sm">Small text for captions and metadata.</p>
        </div>
      </div>
    </div>
  )

  return (
    <div className={`space-y-6 ${className}`}>
      {/* Header */}
      <Card className="bg-[var(--dark2)] border-[var(--border)]">
        <CardHeader className="pb-4">
          <div className="flex items-center justify-between">
            <CardTitle className="text-[var(--text)] flex items-center gap-2">
              <Palette className="w-5 h-5 text-[var(--gold)]" />
              AI Theme Generator
            </CardTitle>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={handleTogglePreview}
                className="border-[var(--border)] text-[var(--text)]"
                aria-label={showPreview ? "Hide preview" : "Show preview"}
              >
                {showPreview ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setShowAdvanced(!showAdvanced)}
                className="border-[var(--border)] text-[var(--text)]"
                aria-label="Toggle advanced options"
              >
                <Settings className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="text-center">
              <div className="text-2xl font-bold text-[var(--gold)]">
                {currentTheme?.metadata.ai.confidence ? Math.round(currentTheme.metadata.ai.confidence * 100) : 0}%
              </div>
              <div className="text-xs text-[var(--text-muted)]">AI Confidence</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-[var(--gold)]">
                {currentTheme?.metadata.accessibility.wcagCompliant ? 'AAA' : 'AA'}
              </div>
              <div className="text-xs text-[var(--text-muted)]">WCAG Level</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-[var(--gold)]">
                {Object.keys(currentTheme?.palette || {}).length}
              </div>
              <div className="text-xs text-[var(--text-muted)]">Colors</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-[var(--gold)]">
                {getThemeHistory().length}
              </div>
              <div className="text-xs text-[var(--text-muted)]">History</div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Generation Options */}
      <Card className="bg-[var(--dark2)] border-[var(--border)]">
        <CardHeader className="pb-4">
          <CardTitle className="text-[var(--text)] text-sm">Theme Options</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
            {['minimal', 'bold', 'elegant', 'modern', 'vintage', 'neon', 'pastel', 'corporate'].map((style) => (
              <Button
                key={style}
                variant={generationOptions.style === style ? "default" : "outline"}
                size="sm"
                className={`text-xs ${
                  generationOptions.style === style
                    ? 'bg-[var(--gold)] text-[var(--dark)]'
                    : 'border-[var(--border)] text-[var(--text)]'
                }`}
                onClick={() => updateGenerationOptions({ style: style as any })}
              >
                {getStyleIcon(style)}
                {style.charAt(0).toUpperCase() + style.slice(1)}
              </Button>
            ))}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="space-y-2">
              <label className="text-sm text-[var(--text)]">Purpose</label>
              <select
                value={generationOptions.purpose}
                onChange={(e) => updateGenerationOptions({ purpose: e.target.value as any })}
                className="bg-[var(--dark)] border border-[var(--border)] text-[var(--text)] w-full"
              >
                <option value="general">General</option>
                <option value="website">Website</option>
                <option value="dashboard">Dashboard</option>
                <option value="portfolio">Portfolio</option>
                <option value="blog">Blog</option>
                <option value="ecommerce">E-commerce</option>
                <option value="mobile">Mobile</option>
              </select>
            </div>

            <div className="space-y-2">
              <label className="text-sm text-[var(--text)]">Accessibility</label>
              <select
                value={generationOptions.accessibility}
                onChange={(e) => updateGenerationOptions({ accessibility: e.target.value as any })}
                className="bg-[var(--dark)] border border-[var(--border)] text-[var(--text)] w-full"
              >
                <option value="AA">WCAG AA</option>
                <option value="AAA">WCAG AAA</option>
              </select>
            </div>

            <div className="space-y-2">
              <label className="text-sm text-[var(--text)]">Font Family</label>
              <select
                value={generationOptions.fontFamily || ''}
                onChange={(e) => updateGenerationOptions({ fontFamily: e.target.value || undefined })}
                className="bg-[var(--dark)] border border-[var(--border)] text-[var(--text)] w-full"
              >
                <option value="">Auto</option>
                <option value="Inter">Inter</option>
                <option value="Poppins">Poppins</option>
                <option value="Playfair Display">Playfair Display</option>
                <option value="Roboto">Roboto</option>
                <option value="Space Mono">Space Mono</option>
              </select>
            </div>
          </div>

          {showAdvanced && (
            <div className="space-y-4">
              <h3 className="text-[var(--text)] font-medium">Custom Colors</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="space-y-2">
                  <label className="text-sm text-[var(--text)]">Primary Color</label>
                  <Input
                    type="color"
                    value={customColors[0]}
                    onChange={(e) => setCustomColors([e.target.value, customColors[1], customColors[2]])}
                    className="bg-[var(--dark)] border-[var(--border)]"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm text-[var(--text)]">Accent Color</label>
                  <Input
                    type="color"
                    value={customColors[1]}
                    onChange={(e) => setCustomColors([customColors[0], e.target.value, customColors[2]])}
                    className="bg-[var(--dark)] border-[var(--border)]"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm text-[var(--text)]">Background Color</label>
                  <Input
                    type="color"
                    value={customColors[2]}
                    onChange={(e) => setCustomColors([customColors[0], customColors[1], e.target.value])}
                    className="bg-[var(--dark)] border-[var(--border)]"
                  />
                </div>
              </div>
            </div>
          )}

          <Button
            onClick={handleGenerate}
            disabled={isGenerating}
            className="bg-[var(--gold)] hover:bg-[var(--gold-light)] text-[var(--dark)] w-full"
          >
            {isGenerating ? (
              <>
                <RefreshCw className="w-4 h-4 mr-1 animate-spin" />
                Generating...
              </>
            ) : (
              <>
                <Wand2 className="w-4 h-4 mr-1" />
                Generate Theme
              </>
            )}
          </Button>
        </CardContent>
      </Card>

      {/* Current Theme */}
      {currentTheme && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Theme Details */}
          <Card className="bg-[var(--dark2)] border-[var(--border)]">
            <CardHeader className="pb-4">
              <div className="flex items-center justify-between">
                <CardTitle className="text-[var(--text)] text-sm">
                  {currentTheme.name}
                </CardTitle>
                <div className="flex items-center gap-2">
                  {currentTheme.metadata.ai.generated && (
                    <Badge variant="outline" className="border-[var(--gold)] text-[var(--gold)] text-xs">
                      <Sparkles className="w-3 h-3 mr-1" />
                      AI Generated
                    </Badge>
                  )}
                  <Badge variant="outline" className="border-[var(--border)] text-[var(--text-muted)] text-xs">
                    {currentTheme.type}
                  </Badge>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-sm text-[var(--text-muted)]">
                {currentTheme.description}
              </p>

              <div className="space-y-3">
                <h3 className="text-[var(--text)] font-medium">Color Palette</h3>
                <div className="space-y-2">
                  <ColorSwatch color={currentTheme.palette.primary} label="Primary" />
                  <ColorSwatch color={currentTheme.palette.secondary} label="Secondary" />
                  <ColorSwatch color={currentTheme.palette.accent} label="Accent" />
                </div>
              </div>

              <div className="space-y-3">
                <h3 className="text-[var(--text)] font-medium">Background Colors</h3>
                <div className="space-y-2">
                  <ColorSwatch color={currentTheme.palette.background.primary} label="Primary" />
                  <ColorSwatch color={currentTheme.palette.background.secondary} label="Secondary" />
                  <ColorSwatch color={currentTheme.palette.background.tertiary} label="Tertiary" />
                </div>
              </div>

              <div className="space-y-3">
                <h3 className="text-[var(--text)] font-medium">Text Colors</h3>
                <div className="space-y-2">
                  <ColorSwatch color={currentTheme.palette.text.primary} label="Primary" />
                  <ColorSwatch color={currentTheme.palette.text.secondary} label="Secondary" />
                  <ColorSwatch color={currentTheme.palette.text.tertiary} label="Tertiary" />
                </div>
              </div>

              <div className="space-y-3">
                <h3 className="text-[var(--text)] font-medium">Typography</h3>
                <div className="text-sm text-[var(--text-muted)]">
                  <div>Primary: {currentTheme.typography.fontFamily.primary}</div>
                  <div>Secondary: {currentTheme.typography.fontFamily.secondary}</div>
                  <div>Mono: {currentTheme.typography.fontFamily.mono}</div>
                </div>
              </div>

              <div className="space-y-3">
                <h3 className="text-[var(--text)] font-medium">Accessibility</h3>
                <div className="flex items-center gap-2">
                  {currentTheme.metadata.accessibility.wcagCompliant ? (
                    <CheckCircle className="w-4 h-4 text-green-500" />
                  ) : (
                    <AlertTriangle className="w-4 h-4 text-yellow-500" />
                  )}
                  <span className="text-sm text-[var(--text)]">
                    WCAG {currentTheme.metadata.accessibility.wcagCompliant ? 'AAA' : 'AA'} Compliant
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Theme Preview */}
          {showPreview && (
            <Card className="bg-[var(--dark2)] border-[var(--border)]">
              <CardHeader className="pb-4">
                <CardTitle className="text-[var(--text)] text-sm">Live Preview</CardTitle>
              </CardHeader>
              <CardContent>
                <ThemePreview theme={currentTheme} />
              </CardContent>
            </Card>
          )}
        </div>
      )}

      {/* Export Options */}
      {currentTheme && (
        <Card className="bg-[var(--dark2)] border-[var(--border)]">
          <CardHeader className="pb-4">
            <CardTitle className="text-[var(--text)] text-sm">Export Theme</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-3 gap-2">
              {(['css', 'json', 'tailwind'] as const).map((format) => (
                <Button
                  key={format}
                  variant={exportFormat === format ? "default" : "outline"}
                  size="sm"
                  className={`text-xs ${
                    exportFormat === format
                      ? 'bg-[var(--gold)] text-[var(--dark)]'
                      : 'border-[var(--border)] text-[var(--text)]'
                  }`}
                  onClick={() => setExportFormat(format)}
                >
                  <Code className="w-3 h-3 mr-1" />
                  {format.toUpperCase()}
                </Button>
              ))}
            </div>
            
            <div className="flex gap-2">
              <Button
                onClick={handleExport}
                className="bg-[var(--gold)] hover:bg-[var(--gold-light)] text-[var(--dark)]"
              >
                <Copy className="w-4 h-4 mr-1" />
                Copy {exportFormat.toUpperCase()}
              </Button>
              <Button
                variant="outline"
                onClick={() => toggleThemeMode()}
                className="border-[var(--border)] text-[var(--text)]"
              >
                {isDark ? <Sun className="w-4 h-4 mr-1" /> : <Moon className="w-4 h-4 mr-1" />}
                Toggle Theme
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Theme History */}
      {getThemeHistory().length > 1 && (
        <Card className="bg-[var(--dark2)] border-[var(--border)]">
          <CardHeader className="pb-3">
            <CardTitle className="text-[var(--text)] text-sm">Recent Themes</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {getThemeHistory().slice(0, 5).map((theme, index) => (
                <div key={theme.id} className="flex items-center justify-between text-sm">
                  <div className="flex items-center gap-2">
                    <div
                      className="w-4 h-4 rounded"
                      style={{ backgroundColor: theme.palette.primary.value }}
                    />
                    <span className="text-[var(--text)]">{theme.name}</span>
                    {theme.metadata.ai.generated && (
                      <Sparkles className="w-3 h-3 text-[var(--gold)]" />
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-[var(--text-muted)]">
                      {new Date(theme.metadata.created).toLocaleDateString()}
                    </span>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => applyTheme(theme)}
                      className="text-[var(--text-muted] hover:text-[var(--text)]"
                    >
                      <Play className="w-3 h-3" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}

