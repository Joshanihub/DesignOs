'use client';

import * as React from 'react';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { exportProject, getSupportedFormats, ExportOptions, ProjectData, SupportedFormat } from '@/lib/export-engine';
import { Download, FileText, Code, Package, Palette } from 'lucide-react';
import { cn } from '@/lib/utils';

interface ExportPanelProps {
  project: ProjectData;
  className?: string;
}

export const ExportPanel: React.FC<ExportPanelProps> = ({ project, className }) => {
  const [selectedFormat, setSelectedFormat] = useState<string>('html');
  const [options, setOptions] = useState({
    includeAssets: false,
    minify: false,
    inlineStyles: true,
  });
  const [isExporting, setIsExporting] = useState(false);

  const supportedFormats = getSupportedFormats();
  const currentFormat = supportedFormats.find(f => f.value === selectedFormat);

  const handleExport = async () => {
    setIsExporting(true);
    try {
      await exportProject(project, {
        format: selectedFormat as ExportOptions['format'],
        ...options,
      });
    } catch (error) {
      console.error('Export failed:', error);
    } finally {
      setIsExporting(false);
    }
  };

  const getFormatIcon = (format: string): React.ReactNode => {
    switch (format) {
      case 'html':
      case 'react':
      case 'vue':
      case 'nextjs':
        return <Code className="w-4 h-4" />;
      case 'zip':
        return <Package className="w-4 h-4" />;
      case 'figma':
      case 'sketch':
        return <Palette className="w-4 h-4" />;
      default:
        return <FileText className="w-4 h-4" />;
    }
  };

  return (
    <div className={cn('space-y-6', className)}>
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Download className="w-5 h-5" />
            Export Project
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Format Selection */}
          <div className="space-y-3">
            <label className="text-sm font-medium">Export Format</label>
            <Select value={selectedFormat} onValueChange={setSelectedFormat}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {supportedFormats.map((format: SupportedFormat) => (
                  <SelectItem key={format.value} value={format.value}>
                    <div className="flex items-center gap-2">
                      {getFormatIcon(format.value)}
                      <div>
                        <div className="font-medium">{format.label}</div>
                        <div className="text-xs text-muted-foreground">{format.description}</div>
                      </div>
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {currentFormat && (
              <p className="text-sm text-muted-foreground">{currentFormat.description}</p>
            )}
          </div>

          {/* Export Options */}
          <div className="space-y-4">
            <label className="text-sm font-medium">Export Options</label>
            
            <div className="space-y-3">
              <div className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  id="includeAssets"
                  checked={options.includeAssets}
                  onChange={(e) => 
                    setOptions(prev => ({ ...prev, includeAssets: e.target.checked }))
                  }
                />
                <label htmlFor="includeAssets" className="text-sm">
                  Include assets and images
                </label>
              </div>

              <div className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  id="minify"
                  checked={options.minify}
                  onChange={(e) => 
                    setOptions(prev => ({ ...prev, minify: e.target.checked }))
                  }
                />
                <label htmlFor="minify" className="text-sm">
                  Minify output files
                </label>
              </div>

              <div className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  id="inlineStyles"
                  checked={options.inlineStyles}
                  onChange={(e) => 
                    setOptions(prev => ({ ...prev, inlineStyles: e.target.checked }))
                  }
                />
                <label htmlFor="inlineStyles" className="text-sm">
                  Inline CSS styles
                </label>
              </div>
            </div>
          </div>

          {/* Project Preview */}
          <div className="space-y-3">
            <label className="text-sm font-medium">Project Preview</label>
            <div className="bg-[var(--dark)] dark:bg-[var(--dark2)] rounded-lg p-4 space-y-2">
              <div className="flex justify-between text-sm">
                <span>HTML Content:</span>
                <span className="text-muted-foreground">{project.htmlcontent.length} chars</span>
              </div>
              {project.cssContent && (
                <div className="flex justify-between text-sm">
                  <span>CSS Content:</span>
                  <span className="text-muted-foreground">{project.cssContent.length} chars</span>
                </div>
              )}
              {project.jsContent && (
                <div className="flex justify-between text-sm">
                  <span>JavaScript:</span>
                  <span className="text-muted-foreground">{project.jsContent.length} chars</span>
                </div>
              )}
              {project.assets && (
                <div className="flex justify-between text-sm">
                  <span>Assets:</span>
                  <span className="text-muted-foreground">{project.assets.length} files</span>
                </div>
              )}
            </div>
          </div>

          {/* Export Button */}
          <Button 
            onClick={handleExport} 
            disabled={isExporting}
            className="w-full"
          >
            {isExporting ? (
              <>
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                Exporting...
              </>
            ) : (
              <>
                <Download className="w-4 h-4 mr-2" />
                Export as {currentFormat?.label}
              </>
            )}
          </Button>
        </CardContent>
      </Card>

      {/* Export History */}
      <Card>
        <CardHeader>
          <CardTitle>Export History</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-sm text-muted-foreground">
            Export history will appear here after your first export.
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

