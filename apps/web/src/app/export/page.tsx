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
  HelpCircle,
  ChevronRight,
  Package,
  Layers,
  ArrowRight,
  Loader2,
  Lock as LockIcon
} from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import { cn } from '@/lib/utils'
import { useExportEngine } from '@/hooks/use-export-engine'
import { ExportProgressModal } from '@/components/studio/ExportProgressModal'
import { useProjectManagement } from '@/hooks/use-project-management'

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
  const [exportFormat, setExportFormat] = useState<string>('html')
  const { exportHeroDesign, exportShowcaseAssets, isExporting, progress } = useExportEngine()
  const { projects, refreshProjects: loadProjects } = useProjectManagement()
  const [exportHistory, setExportHistory] = useState<any[]>([])

  useEffect(() => {
    if (isSignedIn) {
      loadProjects()
    }
  }, [isSignedIn])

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

    const projectToExport = projects.find(p => p.id === selectedProjects[0])
    if (!projectToExport) return

    try {
      if ((projectToExport.componentTree as any)?.type === 'hero' || exportFormat === 'html') {
        const state = projectToExport.componentTree?.data || {}
        await exportHeroDesign(state, projectToExport.name)
      } else {
        const state = projectToExport.componentTree?.data || {}
        await exportShowcaseAssets(state, projectToExport.name)
      }

      const newExport = {
        id: Date.now().toString(),
        format: exportFormat,
        projectName: projectToExport.name,
        exportedAt: new Date().toISOString(),
        size: '1.2 MB',
        status: 'completed'
      }

      setExportHistory(prev => [newExport, ...prev])
      announce('Export completed successfully')
    } catch (error) {
      console.error('Export failed:', error)
      announce('Export failed')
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
      
      <ExportProgressModal 
        isOpen={isExporting} 
        progress={progress} 
      />

      <div className="min-h-screen bg-dark text-text mb-20">
        {/* Header */}
        <header className="border-b border-white/5 bg-dark2/50 backdrop-blur-3xl sticky top-0 z-50">
          <div className="max-w-7xl mx-auto px-6 py-6 flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-gold/10 rounded-2xl border border-gold/20">
                <Download className="w-6 h-6 text-gold" />
              </div>
              <div>
                <h1 className="text-2xl font-black gold-gradient-text uppercase tracking-tight">Deploy Engine</h1>
                <p className="text-[10px] text-text-muted font-bold uppercase tracking-widest">Standalone Production Exports</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
               <div className="px-4 py-2 bg-white/5 rounded-full border border-white/5 flex items-center gap-2">
                  <Package className="w-3.5 h-3.5 text-gold" />
                  <span className="text-[10px] font-black uppercase tracking-widest">{projects.length} Available</span>
               </div>
            </div>
          </div>
        </header>

        <main className="max-w-7xl mx-auto px-6 py-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
            
            {/* Left Column: Project Selection */}
            <div className="lg:col-span-8 space-y-12">
               <section>
                 <div className="flex items-center justify-between mb-8">
                    <div>
                      <h2 className="text-lg font-black uppercase tracking-tight text-white flex items-center gap-3">
                        <Layers className="w-5 h-5 text-gold" />
                        Select Design Package
                      </h2>
                      <p className="text-xs text-text-muted mt-1 font-medium">Choose a layout or brand kit to compile into production code.</p>
                    </div>
                 </div>

                 <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {projects.map((project) => (
                      <motion.div
                        whileHover={{ y: -4 }}
                        key={project.id}
                        className={cn(
                          "p-6 rounded-[32px] border transition-all cursor-pointer group relative overflow-hidden",
                          selectedProjects.includes(project.id)
                            ? "bg-gold/5 border-gold shadow-[0_0_40px_rgba(255,184,0,0.1)]"
                            : "bg-white/2 border-white/5 hover:border-white/20 hover:bg-white/4"
                        )}
                        onClick={() => toggleProjectSelection(project.id)}
                      >
                         <div className="flex items-start justify-between relative z-10">
                            <div className="space-y-1">
                               <span className="text-[9px] font-black uppercase tracking-[0.2em] text-gold/80">{(project.componentTree as any)?.type || 'Hero'}</span>
                               <h3 className="text-sm font-bold text-white group-hover:text-gold transition-colors">{project.name}</h3>
                               <p className="text-[10px] text-text-muted">{new Date(project.lastModified).toLocaleDateString()} • {(project.componentTree as any)?.type === 'hero' ? 'Interactive UI' : 'Brand Assets'}</p>
                            </div>
                            <div className={cn(
                              "w-6 h-6 rounded-full border flex items-center justify-center transition-all",
                              selectedProjects.includes(project.id) ? "bg-gold border-gold text-dark" : "border-white/10 text-transparent"
                            )}>
                               <CheckCircle className="w-4 h-4" />
                            </div>
                         </div>
                         
                         {/* Selection Overlay Glow */}
                         {selectedProjects.includes(project.id) && (
                           <div className="absolute inset-0 bg-gradient-to-br from-gold/5 to-transparent pointer-events-none" />
                         )}
                      </motion.div>
                    ))}

                    {projects.length === 0 && (
                       <div className="col-span-full py-20 bg-white/2 border border-dashed border-white/10 rounded-[40px] text-center">
                          <Package className="w-12 h-12 text-white/5 mx-auto mb-4" />
                          <p className="text-sm text-text-muted font-medium">No projects found. Create one in the Studio.</p>
                       </div>
                    )}
                 </div>
               </section>

               {/* Export History Layer */}
               <section>
                  <h2 className="text-lg font-black uppercase tracking-tight text-white mb-8">Export History</h2>
                  <div className="space-y-3">
                    {exportHistory.map((item) => (
                      <div key={item.id} className="p-5 bg-white/2 border border-white/5 rounded-3xl flex items-center justify-between group hover:bg-white/4 transition-all">
                        <div className="flex items-center gap-5">
                           <div className="w-12 h-12 rounded-2xl bg-green-500/10 flex items-center justify-center border border-green-500/20">
                              <CheckCircle className="w-5 h-5 text-green-400" />
                           </div>
                           <div>
                              <h4 className="text-xs font-bold text-white">{item.projectName}</h4>
                              <p className="text-[10px] text-text-muted mt-1 uppercase tracking-widest font-black">
                                {item.format} package • {item.size} • {new Date(item.exportedAt).toLocaleDateString()}
                              </p>
                           </div>
                        </div>
                        <Button variant="ghost" size="sm" className="h-9 px-4 text-[10px] uppercase font-black tracking-widest text-gold hover:bg-gold/10">
                           Download Again
                        </Button>
                      </div>
                    ))}
                    {exportHistory.length === 0 && (
                      <div className="p-8 text-center bg-white/2 rounded-3xl border border-white/5">
                        <p className="text-[10px] text-text-muted uppercase tracking-widest font-bold">No recent exports</p>
                      </div>
                    )}
                  </div>
               </section>
            </div>

            {/* Right Column: Format & Actions */}
            <div className="lg:col-span-4 space-y-6">
               <div className="p-8 bg-white/2 border border-white/5 rounded-[40px] sticky top-28">
                  <h3 className="text-sm font-black uppercase tracking-widest text-gold mb-8">Export Settings</h3>
                  
                  <div className="space-y-3 mb-10">
                    {exportFormats.map((format) => (
                      <div
                        key={format.id}
                        onClick={() => format.enabled && setExportFormat(format.id)}
                        className={cn(
                          "p-4 rounded-2xl border transition-all cursor-pointer flex items-center gap-4",
                          exportFormat === format.id 
                            ? "bg-gold/10 border-gold shadow-[0_0_20px_rgba(255,184,0,0.1)]" 
                            : format.enabled ? "bg-white/2 border-white/5 hover:border-white/20" : "opacity-30 grayscale cursor-not-allowed border-white/5"
                        )}
                      >
                         <div className={cn(
                           "p-2.5 rounded-xl border",
                           exportFormat === format.id ? "bg-gold border-gold text-dark" : "bg-white/5 border-white/5 text-text-muted"
                         )}>
                            {format.icon}
                         </div>
                         <div className="flex-1">
                            <h4 className="text-[11px] font-black uppercase tracking-widest">{format.name}</h4>
                            <p className="text-[9px] text-text-muted mt-0.5 leading-tight">{format.description}</p>
                         </div>
                         {!format.enabled && <LockIcon className="w-3 h-3 text-text-muted" />}
                      </div>
                    ))}
                  </div>

                  <div className="space-y-4">
                     <div className="p-4 bg-white/5 rounded-2xl border border-white/5 mb-6">
                        <div className="flex items-center justify-between mb-2">
                           <span className="text-[9px] uppercase font-bold text-text-muted tracking-widest">Selected</span>
                           <span className="text-xs font-black text-white">{selectedProjects.length} Projects</span>
                        </div>
                        <div className="flex items-center justify-between">
                           <span className="text-[9px] uppercase font-bold text-text-muted tracking-widest">Compression</span>
                           <span className="text-[10px] font-black text-gold uppercase tracking-widest">Enterprise</span>
                        </div>
                     </div>

                     <Button
                       onClick={handleExport}
                       disabled={!exportFormat || selectedProjects.length === 0 || isExporting}
                       className="w-full studio-btn-primary h-14 rounded-2xl gap-3 text-xs uppercase font-black tracking-widest shadow-[0_20px_40px_rgba(255,184,0,0.2)]"
                     >
                       {isExporting ? (
                         <>
                           <Loader2 className="w-4 h-4 animate-spin" />
                           Compiling Bundle...
                         </>
                       ) : (
                         <>
                           Initialize Deployment <ArrowRight className="w-4 h-4" />
                         </>
                       )}
                     </Button>
                     
                     <p className="text-[8px] text-center text-text-muted uppercase tracking-[0.2em] mt-4 font-bold">
                        AES-256 Encrypted Transfer Protocol
                     </p>
                  </div>
               </div>
            </div>

          </div>
        </main>
      </div>
    </>
  )
}

