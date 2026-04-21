"use client"

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { useToast } from '@/components/ui/use-toast'
import { SkipLink } from '@/components/accessibility/skip-link'
import { useScreenReader } from '@/hooks/use-accessibility'
import { useUnifiedAuth } from '@/hooks/use-unified-auth'
import { Navigation } from '@/components/navigation'
import { 
  Download,
  FileText,
  Code,
  Globe,
  Zap,
  CheckCircle,
  AlertTriangle,
  Settings,
  HelpCircle
} from 'lucide-react'

interface ExportFormat {
  id: string
  name: string
  description: string
  icon: React.ReactNode
  extension: string
  mimeType: string
  enabled: boolean
}

export default function ExportPage() {
  const { isSignedIn, isLoading, user } = useUnifiedAuth()
  const { announce } = useScreenReader()
  const router = useRouter()
  const [selectedProjects, setSelectedProjects] = useState<string[]>([])
  const [exportFormat, setExportFormat] = useState<string>('')
  const [isExporting, setIsExporting] = useState(false)
  const [exportHistory, setExportHistory] = useState<any[]>([])

  const exportFormats: ExportFormat[] = [
    {
      id: 'html',
      name: 'HTML',
      description: 'Static HTML files with embedded styles',
      icon: <Globe className="w-5 h-5" />,
      extension: '.zip',
      mimeType: 'application/zip',
      enabled: true
    },
    {
      id: 'react',
      name: 'React',
      description: 'React components with dependencies',
      icon: <Code className="w-5 h-5" />,
      extension: '.zip',
      mimeType: 'application/zip',
      enabled: true
    },
    {
      id: 'nextjs',
      name: 'Next.js',
      description: 'Next.js application with pages and API routes',
      icon: <Zap className="w-5 h-5" />,
      extension: '.zip',
      mimeType: 'application/zip',
      enabled: true
    },
    {
      id: 'vue',
      name: 'Vue',
      description: 'Vue.js single-file components',
      icon: <FileText className="w-5 h-5" />,
      extension: '.zip',
      mimeType: 'application/zip',
      enabled: true
    },
    {
      id: 'figma',
      name: 'Figma',
      description: 'Figma design file format',
      icon: <Settings className="w-5 h-5" />,
      extension: '.fig',
      mimeType: 'application/json',
      enabled: false
    },
    {
      id: 'sketch',
      name: 'Sketch',
      description: 'Sketch design file format',
      icon: <FileText className="w-5 h-5" />,
      extension: '.sketch',
      mimeType: 'application/json',
      enabled: false
    }
  ]

  useEffect(() => {
    if (!isSignedIn) {
      return
    }

    // Mock export history - replace with real API call
    const mockHistory = [
      {
        id: '1',
        format: 'html',
        projectName: 'Modern Landing Page',
        exportedAt: new Date(Date.now() - 3600000).toISOString(),
        size: '2.4 MB',
        status: 'completed'
      },
      {
        id: '2',
        format: 'react',
        projectName: 'E-commerce Dashboard',
        exportedAt: new Date(Date.now() - 7200000).toISOString(),
        size: '5.1 MB',
        status: 'completed'
      }
    ]

    setExportHistory(mockHistory)
  }, [isSignedIn])

  const handleExport = async () => {
    if (!exportFormat || selectedProjects.length === 0) {
      announce('Please select projects and export format')
      return
    }

    setIsExporting(true)
    announce('Starting export process...')

    try {
      // Mock export process - replace with real API calls
      await new Promise(resolve => setTimeout(resolve, 2000)) // Simulate export time
      
      const format = exportFormats.find(f => f.id === exportFormat)
      const size = Math.floor(Math.random() * 10) + 1 // Mock size in MB
      
      const newExport = {
        id: Date.now().toString(),
        format: exportFormat,
        projectName: `${selectedProjects.length} project(s)`,
        exportedAt: new Date().toISOString(),
        size: `${size}.${Math.floor(Math.random() * 10)} MB`,
        status: 'completed'
      }

      setExportHistory(prev => [newExport, ...prev])
      
      // Simulate file download
      const blob = new Blob(['Mock exported content'], { 
        type: format?.mimeType || 'application/zip' 
      })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `designos-export.${format?.extension || 'zip'}`
      a.click()
      URL.revokeObjectURL(url)

      announce('Export completed successfully')
    } catch (error) {
      announce('Export failed')
    } finally {
      setIsExporting(false)
    }
  }

  const toggleProjectSelection = (projectId: string) => {
    setSelectedProjects(prev => 
      prev.includes(projectId) 
        ? prev.filter(id => id !== projectId)
        : [...prev, projectId]
    )
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[var(--dark)] text-[var(--text)] flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[var(--gold)] mx-auto mb-4"></div>
          <p>Loading export options...</p>
        </div>
      </div>
    )
  }

  if (!isSignedIn) {
    return (
      <div className="min-h-screen bg-[var(--dark)] text-[var(--text)] flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-[var(--gold)] mb-4">Authentication Required</h1>
          <p className="mb-4">Please sign in to access export options.</p>
          <button 
            onClick={() => router.push('/sign-in')}
            className="px-4 py-2 bg-[var(--gold)] text-[var(--dark)] rounded hover:bg-[var(--gold-light)]"
          >
            Go to Sign-in
          </button>
        </div>
      </div>
    )
  }

  return (
    <>
      <SkipLink />
      <Navigation />
      
      <div className="min-h-screen bg-[var(--dark)] text-[var(--text)]">
        {/* Header */}
        <header className="border-b border-[var(--border)] bg-[var(--dark2)]/50 backdrop-blur-sm">
          <div className="max-w-7xl mx-auto px-6 py-4">
            <div className="flex items-center gap-4">
              <Download className="w-6 h-6 text-[var(--gold)]" />
              <h1 className="text-2xl font-semibold text-[var(--text)]">Export Projects</h1>
            </div>
          </div>
        </header>

        <main className="max-w-4xl mx-auto px-6 py-8">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Project Selection */}
            <div className="lg:col-span-2">
              <div className="bg-[var(--dark2)] border border-[var(--border)] rounded-lg p-6">
                <h2 className="text-lg font-semibold text-[var(--text)] mb-4">Select Projects</h2>
                <p className="text-sm text-[var(--text-muted)] mb-4">
                  Choose the projects you want to export. You can select multiple projects.
                </p>
                
                <div className="mb-4">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      // This would typically load projects from API
                      announce('Loading projects...')
                    }}
                    className="text-[var(--text-muted)] border-[var(--border)]"
                  >
                    <HelpCircle className="w-4 h-4 mr-2" />
                    Load Projects
                  </Button>
                </div>

                {/* Mock project list - replace with real data */}
                <div className="space-y-2 max-h-60 overflow-y-auto">
                  {['Modern Landing Page', 'E-commerce Dashboard', 'Mobile App Design', 'Brand Identity'].map((projectName, index) => (
                    <div
                      key={index}
                      className={`flex items-center gap-3 p-3 rounded-lg border transition-all cursor-pointer ${
                        selectedProjects.includes(index.toString())
                          ? 'bg-[var(--mid)] border-[var(--gold)]'
                          : 'bg-[var(--dark)] border-[var(--border)] hover:border-[var(--gold)]'
                      }`}
                      onClick={() => toggleProjectSelection(index.toString())}
                    >
                      <input
                        type="checkbox"
                        checked={selectedProjects.includes(index.toString())}
                        onChange={() => {}}
                        className="w-4 h-4 text-[var(--gold)] rounded"
                        aria-label={`Select ${projectName}`}
                      />
                      <div className="flex-1">
                        <div className="font-medium text-[var(--text)]">{projectName}</div>
                        <div className="text-sm text-[var(--text-muted)]">Project {index + 1}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Export Format Selection */}
            <div>
              <div className="bg-[var(--dark2)] border border-[var(--border)] rounded-lg p-6">
                <h2 className="text-lg font-semibold text-[var(--text)] mb-4">Export Format</h2>
                <p className="text-sm text-[var(--text-muted)] mb-4">
                  Choose the export format for your projects.
                </p>
                
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {exportFormats.map((format) => (
                    <div
                      key={format.id}
                      className={`relative rounded-lg border p-4 cursor-pointer transition-all ${
                        exportFormat === format.id
                          ? 'bg-[var(--mid)] border-[var(--gold)]'
                          : format.enabled
                            ? 'bg-[var(--dark)] border-[var(--border)] hover:border-[var(--gold)]'
                            : 'bg-[var(--dark)] border-[var(--border)] opacity-50 cursor-not-allowed'
                      }`}
                      onClick={() => format.enabled && setExportFormat(format.id)}
                    >
                      <div className="flex items-center gap-3 mb-2">
                        <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                          format.enabled ? 'text-[var(--gold)]' : 'text-[var(--text-muted)]'
                        }`}>
                          {format.icon}
                        </div>
                        <div className="flex-1">
                          <div className={`font-medium text-sm ${
                            format.enabled ? 'text-[var(--text)]' : 'text-[var(--text-muted)]'
                          }`}>
                            {format.name}
                          </div>
                          <div className={`text-xs text-[var(--text-muted)] ${
                            format.enabled ? '' : 'line-through'
                          }`}>
                            {format.description}
                          </div>
                        </div>
                      </div>
                      
                      {!format.enabled && (
                        <div className="absolute top-2 right-2">
                          <AlertTriangle className="w-4 h-4 text-[var(--text-muted)]" />
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Export Actions */}
            <div>
              <div className="bg-[var(--dark2)] border border-[var(--border)] rounded-lg p-6">
                <h2 className="text-lg font-semibold text-[var(--text)] mb-4">Export Actions</h2>
                
                <div className="space-y-4">
                  <Button
                    onClick={handleExport}
                    disabled={!exportFormat || selectedProjects.length === 0 || isExporting}
                    className="w-full bg-[var(--gold)] hover:bg-[var(--gold-light)] text-[var(--dark)] disabled:opacity-50"
                  >
                    {isExporting ? (
                      <>
                        <div className="animate-spin rounded-full h-4 w-4 border-2 border-white mr-2"></div>
                        Exporting...
                      </>
                    ) : (
                      <>
                        <Download className="w-4 h-4 mr-2" />
                        Export {selectedProjects.length} Project{selectedProjects.length > 1 ? 's' : ''}
                      </>
                    )}
                  </Button>
                  
                  <div className="text-sm text-[var(--text-muted)] mt-2">
                    {selectedProjects.length > 0 && (
                      <>Exporting {selectedProjects.length} project{selectedProjects.length > 1 ? 's' : ''} as {exportFormats.find(f => f.id === exportFormat)?.name}</>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Export History */}
          <div className="mt-8">
            <div className="bg-[var(--dark2)] border border-[var(--border)] rounded-lg p-6">
              <h2 className="text-lg font-semibold text-[var(--text)] mb-4">Export History</h2>
              <p className="text-sm text-[var(--text-muted)] mb-4">
                Your recent export history.
              </p>
              
              {exportHistory.length === 0 ? (
                <div className="text-center py-8 text-[var(--text-muted)]">
                  <div className="w-12 h-12 bg-[var(--mid)] rounded-full flex items-center justify-center mx-auto mb-4">
                    <FileText className="w-6 h-6 text-[var(--text-muted)]" />
                  </div>
                  <p>No export history yet</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {exportHistory.map((exportItem) => (
                    <div
                      key={exportItem.id}
                      className="flex items-center justify-between p-3 bg-[var(--dark)] border border-[var(--border)] rounded-lg"
                    >
                      <div className="flex items-center gap-3">
                        <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                          exportItem.status === 'completed' ? 'bg-green-500/20 text-green-400' : 'bg-[var(--mid)] text-[var(--text-muted)]'
                        }`}>
                          <CheckCircle className="w-4 h-4" />
                        </div>
                        <div>
                          <div className="font-medium text-[var(--text)]">{exportItem.projectName}</div>
                          <div className="text-sm text-[var(--text-muted)]">
                            {exportFormats.find(f => f.id === exportItem.format)?.name} • {exportItem.size}
                          </div>
                          <div className="text-xs text-[var(--text-muted)]">
                            {new Date(exportItem.exportedAt).toLocaleDateString()}
                          </div>
                        </div>
                      </div>
                      
                      <div className="text-sm text-[var(--text-muted)]">
                        {exportItem.status === 'completed' ? 'Completed' : 'Processing'}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </main>
      </div>
    </>
  )
}

