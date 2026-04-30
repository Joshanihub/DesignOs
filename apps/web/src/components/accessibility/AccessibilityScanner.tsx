"use client"

import { useState, useCallback } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { 
  Search, 
  AlertTriangle, 
  CheckCircle, 
  AlertCircle,
  Eye,
  EyeOff,
  Zap,
  Settings,
  Play,
  Download,
  Copy,
  RefreshCw,
  Filter,
  Wrench,
  Shield,
  Accessibility
} from 'lucide-react'
import { useAccessibilityScanner, AccessibilityIssue, AccessibilityReport } from '@/lib/accessibility-scanner'
import { useScreenReader } from '@/hooks/use-accessibility'

interface AccessibilityScannerProps {
  className?: string
}

export function AccessibilityScanner({ 
  className = ""
}: AccessibilityScannerProps) {
  const { announce } = useScreenReader()
  const [selectedIssue, setSelectedIssue] = useState<AccessibilityIssue | null>(null)
  const [showDetails, setShowDetails] = useState(false)
  const [filterSeverity, setFilterSeverity] = useState<string>('all')
  const [filterCategory, setFilterCategory] = useState<string>('all')
  const [showAutoFixable, setShowAutoFixable] = useState(false)

  const {
    isScanning,
    currentReport,
    scanHistory,
    scanPage,
    applyFix,
    getIssuesBySeverity,
    getAutoFixableIssues
  } = useAccessibilityScanner()

  const handleScan = useCallback(async () => {
    announce('Starting accessibility scan')
    const report = await scanPage()
    if (report) {
      announce(`Scan complete. Found ${report.issues.length} issues`)
    }
  }, [scanPage, announce])

  const handleApplyFix = useCallback(async (issueId: string) => {
    const issue = currentReport?.issues.find(i => i.id === issueId)
    if (!issue) return

    announce(`Applying AI fix for: ${issue.title}`)
    
    // In a real implementation, we would find and fix the actual element
    // For now, we'll simulate the fix
    const success = await applyFix(issueId, document.body)
    
    if (success) {
      announce('Fix applied successfully')
    } else {
      announce('Failed to apply fix')
    }
  }, [currentReport, applyFix, announce])

  const getSeverityIcon = (severity: string) => {
    switch (severity) {
      case 'critical':
        return <AlertTriangle className="w-4 h-4 text-red-500" />
      case 'serious':
        return <AlertCircle className="w-4 h-4 text-orange-500" />
      case 'moderate':
        return <Eye className="w-4 h-4 text-yellow-500" />
      case 'minor':
        return <CheckCircle className="w-4 h-4 text-[var(--gold)]" />
      default:
        return <AlertCircle className="w-4 h-4 text-[var(--text-muted)]" />
    }
  }

  const getScoreColor = (score: number) => {
    if (score >= 90) return 'text-green-500'
    if (score >= 70) return 'text-yellow-500'
    if (score >= 50) return 'text-orange-500'
    return 'text-red-500'
  }

  const getFilteredIssues = useCallback(() => {
    if (!currentReport) return []

    let issues = currentReport.issues

    if (showAutoFixable) {
      issues = issues.filter(issue => issue.autoFixable)
    }

    if (filterSeverity !== 'all') {
      issues = issues.filter(issue => issue.severity === filterSeverity)
    }

    if (filterCategory !== 'all') {
      issues = issues.filter(issue => issue.type === filterCategory)
    }

    return issues
  }, [currentReport, filterSeverity, filterCategory, showAutoFixable])

  const IssueCard = ({ issue }: { issue: AccessibilityIssue }) => (
    <Card className="bg-[var(--dark2)] border-[var(--border)]">
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-2">
            {getSeverityIcon(issue.severity)}
            <div>
              <CardTitle className="text-[var(--text)] text-sm">{issue.title}</CardTitle>
              <div className="text-xs text-[var(--text-muted)] mt-1">
                {issue.wcagGuideline} - {issue.wcagLevel}
              </div>
            </div>
          </div>
          <div className="flex gap-1">
            {issue.autoFixable && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => handleApplyFix(issue.id)}
                className="border-[var(--gold)] text-[var(--gold)] text-xs"
                aria-label={`Apply AI fix for ${issue.title}`}
              >
                <Zap className="w-3 h-3 mr-1" />
                AI Fix
              </Button>
            )}
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                setSelectedIssue(issue)
                setShowDetails(true)
              }}
              className="text-[var(--text-muted] hover:text-[var(--text)]"
              aria-label={`View details for ${issue.title}`}
            >
              <Eye className="w-3 h-3" />
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent className="pt-0">
        <div className="space-y-2">
          <p className="text-xs text-[var(--text-muted)]">{issue.description}</p>
          
          <div className="flex items-center justify-between">
            <Badge variant="outline" className="border-[var(--border)] text-[var(--text-muted)] text-xs">
              {issue.type.replace('-', ' ')}
            </Badge>
            <div className="text-xs text-[var(--text-muted)]">
              Element: {issue.element.tag}
            </div>
          </div>

          {issue.codeFix && (
            <div className="text-xs text-[var(--text-muted)]">
              <span className="text-[var(--gold)]">Auto-fix available</span>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  )

  return (
    <div className={`space-y-6 ${className}`}>
      {/* Header */}
      <Card className="bg-[var(--dark2)] border-[var(--border)]">
        <CardHeader className="pb-4">
          <div className="flex items-center justify-between">
            <CardTitle className="text-[var(--text)] flex items-center gap-2">
              <Accessibility className="w-5 h-5 text-[var(--gold)]" />
              WCAG 2.2 AA Accessibility Scanner
            </CardTitle>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={handleScan}
                disabled={isScanning}
                className="border-[var(--border)] text-[var(--text)]"
                aria-label={isScanning ? "Scanning..." : "Start accessibility scan"}
              >
                {isScanning ? (
                  <>
                    <RefreshCw className="w-4 h-4 mr-1 animate-spin" />
                    Scanning...
                  </>
                ) : (
                  <>
                    <Play className="w-4 h-4 mr-1" />
                    Scan Page
                  </>
                )}
              </Button>
              <Button
                variant="ghost"
                size="sm"
                className="text-[var(--text-muted)] hover:text-[var(--text)]"
                aria-label="Scanner settings"
              >
                <Settings className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </CardHeader>
      </Card>

      {/* Score Overview */}
      {currentReport && (
        <Card className="bg-[var(--dark2)] border-[var(--border)]">
          <CardHeader className="pb-4">
            <CardTitle className="text-[var(--text)] text-sm">Accessibility Score</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-center">
              <div className="text-center">
                <div className={`text-4xl font-bold ${getScoreColor(currentReport.score.overall)}`}>
                  {currentReport.score.overall}
                </div>
                <div className="text-sm text-[var(--text-muted)]">Overall Score</div>
              </div>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="text-center">
                <div className={`text-lg font-semibold ${getScoreColor(currentReport.score.wcagA)}`}>
                  {currentReport.score.wcagA}
                </div>
                <div className="text-xs text-[var(--text-muted)]">WCAG A</div>
              </div>
              <div className="text-center">
                <div className={`text-lg font-semibold ${getScoreColor(currentReport.score.wcagAA)}`}>
                  {currentReport.score.wcagAA}
                </div>
                <div className="text-xs text-[var(--text-muted)]">WCAG AA</div>
              </div>
              <div className="text-center">
                <div className={`text-lg font-semibold ${getScoreColor(currentReport.score.wcagAAA)}`}>
                  {currentReport.score.wcagAAA}
                </div>
                <div className="text-xs text-[var(--text-muted)]">WCAG AAA</div>
              </div>
              <div className="text-center">
                <div className={`text-lg font-semibold ${getScoreColor(currentReport.score.colorContrast)}`}>
                  {currentReport.score.colorContrast}
                </div>
                <div className="text-xs text-[var(--text-muted)]">Color Contrast</div>
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-[var(--text)]">Critical Issues</span>
                <span className="text-red-500 font-medium">{currentReport.statistics.criticalIssues}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-[var(--text)]">Serious Issues</span>
                <span className="text-orange-500 font-medium">{currentReport.statistics.seriousIssues}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-[var(--text)]">Moderate Issues</span>
                <span className="text-yellow-500 font-medium">{currentReport.statistics.moderateIssues}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-[var(--text)]">Minor Issues</span>
                <span className="text-[var(--gold)] font-medium">{currentReport.statistics.minorIssues}</span>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Filters */}
      {currentReport && (
        <Card className="bg-[var(--dark2)] border-[var(--border)]">
          <CardHeader className="pb-3">
            <CardTitle className="text-[var(--text)] text-sm">Filters</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Severity Filter */}
            <div>
              <div className="text-sm text-[var(--text)] mb-2">Severity</div>
              <div className="flex flex-wrap gap-2">
                <Button
                  variant={filterSeverity === 'all' ? "default" : "outline"}
                  size="sm"
                  className={`text-xs ${
                    filterSeverity === 'all' 
                      ? 'bg-[var(--gold)] text-[var(--dark)]' 
                      : 'border-[var(--border)] text-[var(--text-muted)]'
                  }`}
                  onClick={() => setFilterSeverity('all')}
                >
                  All ({currentReport.issues.length})
                </Button>
                {['critical', 'serious', 'moderate', 'minor'].map((severity) => (
                  <Button
                    key={severity}
                    variant={filterSeverity === severity ? "default" : "outline"}
                    size="sm"
                    className={`text-xs ${
                      filterSeverity === severity 
                        ? 'bg-[var(--gold)] text-[var(--dark)]' 
                        : 'border-[var(--border)] text-[var(--text-muted)]'
                    }`}
                    onClick={() => setFilterSeverity(severity)}
                  >
                    {severity.charAt(0).toUpperCase() + severity.slice(1)} 
                    ({getIssuesBySeverity(severity as any).length})
                  </Button>
                ))}
              </div>
            </div>

            {/* Auto-fixable Filter */}
            <div className="flex items-center gap-2">
              <Button
                variant={showAutoFixable ? "default" : "outline"}
                size="sm"
                className={`text-xs ${
                  showAutoFixable 
                    ? 'bg-[var(--gold)] text-[var(--dark)]' 
                    : 'border-[var(--border)] text-[var(--text-muted)]'
                }`}
                onClick={() => setShowAutoFixable(!showAutoFixable)}
              >
                <Zap className="w-3 h-3 mr-1" />
                Auto-fixable Only ({getAutoFixableIssues().length})
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Issues List */}
      {currentReport && getFilteredIssues().length > 0 && (
        <div className="space-y-4">
          <div className="text-sm text-[var(--text)]">
            {getFilteredIssues().length} issues found
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {getFilteredIssues().map((issue) => (
              <IssueCard key={issue.id} issue={issue} />
            ))}
          </div>
        </div>
      )}

      {/* No Issues */}
      {currentReport && getFilteredIssues().length === 0 && (
        <Card className="bg-[var(--dark2)] border-[var(--border)]">
          <CardContent className="py-12 text-center">
            <CheckCircle className="w-12 h-12 text-green-500 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-[var(--text)] mb-2">
              Great job! No accessibility issues found
            </h3>
            <p className="text-[var(--text-muted)]">
              Your page meets WCAG 2.2 AA compliance standards.
            </p>
          </CardContent>
        </Card>
      )}

      {/* Issue Details Modal */}
      {showDetails && selectedIssue && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <Card className="bg-[var(--dark2)] border-[var(--border)] max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <CardHeader className="pb-4">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-2">
                  {getSeverityIcon(selectedIssue.severity)}
                  <h2 className="text-xl font-bold text-[var(--text)]">{selectedIssue.title}</h2>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setShowDetails(false)}
                  className="text-[var(--text-muted] hover:text-[var(--text)]"
                >
                  ×
                </Button>
              </div>
            </CardHeader>
            <CardContent className="space-y-6">
              <div>
                <h3 className="text-[var(--text)] font-medium mb-2">Description</h3>
                <p className="text-[var(--text-muted)]">{selectedIssue.description}</p>
              </div>

              <div>
                <h3 className="text-[var(--text)] font-medium mb-2">Impact</h3>
                <p className="text-[var(--text-muted)]">{selectedIssue.impact}</p>
              </div>

              <div>
                <h3 className="text-[var(--text)] font-medium mb-2">Recommendation</h3>
                <p className="text-[var(--text-muted)]">{selectedIssue.recommendation}</p>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <h3 className="text-[var(--text)] font-medium mb-2">WCAG Guideline</h3>
                  <div className="text-[var(--text-muted)]">
                    <div>{selectedIssue.wcagGuideline}</div>
                    <div className="text-sm">Level: {selectedIssue.wcagLevel}</div>
                  </div>
                </div>
                <div>
                  <h3 className="text-[var(--text)] font-medium mb-2">Element</h3>
                  <div className="text-[var(--text-muted)]">
                    <div>Tag: {selectedIssue.element.tag}</div>
                    <div className="text-sm">Selector: {selectedIssue.element.selector}</div>
                  </div>
                </div>
              </div>

              {selectedIssue.codeFix && (
                <div>
                  <h3 className="text-[var(--text)] font-medium mb-2">AI Code Fix</h3>
                  <div className="space-y-2">
                    <div>
                      <div className="text-sm text-[var(--text-muted)] mb-1">Before:</div>
                      <pre className="bg-[var(--dark)] border border-[var(--border)] rounded p-3 text-xs text-red-400 overflow-x-auto">
                        {selectedIssue.codeFix.before}
                      </pre>
                    </div>
                    <div>
                      <div className="text-sm text-[var(--text-muted)] mb-1">After:</div>
                      <pre className="bg-[var(--dark)] border border-[var(--border)] rounded p-3 text-xs text-green-400 overflow-x-auto">
                        {selectedIssue.codeFix.after}
                      </pre>
                    </div>
                    <p className="text-xs text-[var(--text-muted)]">{selectedIssue.codeFix.explanation}</p>
                    <Button
                      onClick={() => handleApplyFix(selectedIssue.id)}
                      className="bg-[var(--gold)] hover:bg-[var(--gold-light)] text-[var(--dark)]"
                    >
                      <Zap className="w-4 h-4 mr-1" />
                      Apply AI Fix
                    </Button>
                  </div>
                </div>
              )}

              {selectedIssue.resources && selectedIssue.resources.length > 0 && (
                <div>
                  <h3 className="text-[var(--text)] font-medium mb-2">Resources</h3>
                  <div className="space-y-2">
                    {selectedIssue.resources.map((resource, index) => (
                      <div key={index} className="flex items-center gap-2">
                        <Badge variant="outline" className="border-[var(--border)] text-[var(--text-muted)] text-xs">
                          {resource.type}
                        </Badge>
                        <a
                          href={resource.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-[var(--gold)] hover:underline text-sm"
                        >
                          {resource.title}
                        </a>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      )}

      {/* Scan History */}
      {scanHistory.length > 0 && (
        <Card className="bg-[var(--dark2)] border-[var(--border)]">
          <CardHeader className="pb-3">
            <CardTitle className="text-[var(--text)] text-sm">Recent Scans</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {scanHistory.map((report, index) => (
                <div key={report.id} className="flex items-center justify-between text-sm">
                  <div className="flex items-center gap-2">
                    <div className={`w-2 h-2 rounded-full ${getScoreColor(report.score.overall)}`} />
                    <span className="text-[var(--text)]">
                      {new Date(report.timestamp).toLocaleDateString()}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className={`font-medium ${getScoreColor(report.score.overall)}`}>
                      {report.score.overall}/100
                    </span>
                    <span className="text-[var(--text-muted)]">
                      {report.issues.length} issues
                    </span>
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

