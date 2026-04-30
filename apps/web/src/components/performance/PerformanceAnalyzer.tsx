"use client"

import { useState, useCallback } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { 
  Gauge,
  TrendingUp,
  TrendingDown,
  AlertTriangle,
  CheckCircle,
  AlertCircle,
  Play,
  Download,
  RefreshCw,
  Settings,
  Zap,
  Monitor,
  Wifi,
  Smartphone,
  Clock,
  Activity,
  FileText,
  Code,
  Image,
  Type,
  Layout
} from 'lucide-react'
import { usePerformanceAnalyzer, PerformanceReport, PerformanceMetric } from '@/lib/performance-analyzer'
import { useScreenReader } from '@/hooks/use-accessibility'

interface PerformanceAnalyzerProps {
  className?: string
}

export function PerformanceAnalyzer({ 
  className = ""
}: PerformanceAnalyzerProps) {
  const { announce } = useScreenReader()
  const [selectedMetric, setSelectedMetric] = useState<PerformanceMetric | null>(null)
  const [showDetails, setShowDetails] = useState(false)
  const [filterRating, setFilterRating] = useState<string>('all')
  const [showOpportunities, setShowOpportunities] = useState(false)
  const [exportFormat, setExportFormat] = useState<'json' | 'csv' | 'html'>('json')

  const {
    isAnalyzing,
    currentReport,
    analysisHistory,
    analyzePerformance,
    exportReport,
    getMetricByRating,
    getOpportunitiesByImpact
  } = usePerformanceAnalyzer()

  const handleAnalyze = useCallback(async () => {
    announce('Starting performance analysis')
    const report = await analyzePerformance()
    if (report) {
      announce(`Analysis complete. Overall score: ${report.overallScore}/100`)
    }
  }, [analyzePerformance, announce])

  const handleExport = useCallback(() => {
    const report = exportReport(exportFormat)
    if (report) {
      navigator.clipboard.writeText(report)
      announce(`${exportFormat.toUpperCase()} report exported to clipboard`)
    }
  }, [exportReport, exportFormat, announce])

  const getMetricIcon = (metricName: string) => {
    switch (metricName.toLowerCase()) {
      case 'largest contentful paint':
        return <Image className="w-4 h-4" />
      case 'first contentful paint':
        return <FileText className="w-4 h-4" />
      case 'speed index':
        return <Gauge className="w-4 h-4" />
      case 'time to interactive':
        return <Activity className="w-4 h-4" />
      case 'total blocking time':
        return <Clock className="w-4 h-4" />
      case 'cumulative layout shift':
        return <Layout className="w-4 h-4" />
      default:
        return <Monitor className="w-4 h-4" />
    }
  }

  const getRatingIcon = (rating: string) => {
    switch (rating) {
      case 'good':
        return <CheckCircle className="w-4 h-4 text-green-500" />
      case 'needs-improvement':
        return <AlertCircle className="w-4 h-4 text-yellow-500" />
      case 'poor':
        return <AlertTriangle className="w-4 h-4 text-red-500" />
      default:
        return <AlertCircle className="w-4 h-4 text-[var(--text-muted)]" />
    }
  }

  const getScoreColor = (score: number) => {
    if (score >= 90) return 'text-green-500'
    if (score >= 50) return 'text-yellow-500'
    return 'text-red-500'
  }

  const getRatingColor = (rating: string) => {
    switch (rating) {
      case 'good': return 'text-green-500'
      case 'needs-improvement': return 'text-yellow-500'
      case 'poor': return 'text-red-500'
      default: return 'text-[var(--text-muted)]'
    }
  }

  const getImpactColor = (impact: string) => {
    switch (impact) {
      case 'high': return 'text-red-500'
      case 'medium': return 'text-yellow-500'
      case 'low': return 'text-[var(--gold)]'
      default: return 'text-[var(--text-muted)]'
    }
  }

  const MetricCard = ({ metric }: { metric: PerformanceMetric }) => (
    <Card className="bg-[var(--dark2)] border-[var(--border)]">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            {getMetricIcon(metric.name)}
            <div>
              <CardTitle className="text-[var(--text)] text-sm">{metric.name}</CardTitle>
              <div className="text-xs text-[var(--text-muted)]">
                {metric.value} {metric.unit}
              </div>
            </div>
          </div>
          <div className="flex gap-1">
            {getRatingIcon(metric.rating)}
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                setSelectedMetric(metric)
                setShowDetails(true)
              }}
              className="text-[var(--text-muted] hover:text-[var(--text)]"
              aria-label={`View details for ${metric.name}`}
            >
              <Activity className="w-3 h-3" />
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent className="pt-0">
        <div className="space-y-3">
          <div className="flex items-center justify-between text-sm">
            <span className="text-[var(--text)]">Rating</span>
            <Badge variant="outline" className={`border-[var(--border)] ${getRatingColor(metric.rating)} text-xs`}>
              {metric.rating.replace('-', ' ')}
            </Badge>
          </div>
          
          <div className="space-y-2">
            <div className="flex justify-between text-xs">
              <span className="text-[var(--text-muted)]">Good threshold</span>
              <span className="text-green-500">{metric.threshold.good} {metric.unit}</span>
            </div>
            <div className="flex justify-between text-xs">
              <span className="text-[var(--text-muted)]">Poor threshold</span>
              <span className="text-red-500">{metric.threshold.poor} {metric.unit}</span>
            </div>
          </div>

          <Progress 
            value={metric.rating === 'good' ? 100 : metric.rating === 'needs-improvement' ? 50 : 0}
            className="w-full"
          />
          
          <p className="text-xs text-[var(--text-muted)]">
            {metric.description}
          </p>
        </div>
      </CardContent>
    </Card>
  )

  const OpportunityCard = ({ opportunity }: { opportunity: any }) => (
    <Card className="bg-[var(--dark2)] border-[var(--border)]">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Zap className="w-4 h-4 text-[var(--gold)]" />
            <div>
              <CardTitle className="text-[var(--text)] text-sm">{opportunity.title}</CardTitle>
              <div className="text-xs text-[var(--text-muted)]">
                {opportunity.category}
              </div>
            </div>
          </div>
          <Badge variant="outline" className={`border-[var(--border)] ${getImpactColor(opportunity.impact)} text-xs`}>
            {opportunity.impact}
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="pt-0">
        <div className="space-y-3">
          <p className="text-xs text-[var(--text-muted)]">
            {opportunity.description}
          </p>
          
          <div className="flex justify-between text-sm">
            <span className="text-[var(--text)]">Potential savings</span>
            <div className="text-right">
              <div className="text-[var(--text)]">{opportunity.savings.ms}ms</div>
              <div className="text-xs text-[var(--text-muted)]">{opportunity.savings.kb}KB</div>
            </div>
          </div>

          <div className="text-xs text-[var(--text-muted)]">
            {opportunity.details}
          </div>

          {opportunity.actionable && (
            <Button
              variant="outline"
              size="sm"
              className="border-[var(--gold)] text-[var(--gold)] text-xs w-full"
            aria-label={`Apply fix for ${opportunity.title}`}
            >
              <Zap className="w-3 h-3 mr-1" />
              Apply Fix
            </Button>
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
              <Gauge className="w-5 h-5 text-[var(--gold)]" />
              Performance Analyzer
            </CardTitle>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={handleAnalyze}
                disabled={isAnalyzing}
                className="border-[var(--border)] text-[var(--text)]"
                aria-label={isAnalyzing ? "Analyzing..." : "Start performance analysis"}
              >
                {isAnalyzing ? (
                  <>
                    <RefreshCw className="w-4 h-4 mr-1 animate-spin" />
                    Analyzing...
                  </>
                ) : (
                  <>
                    <Play className="w-4 h-4 mr-1" />
                    Analyze Page
                  </>
                )}
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setShowOpportunities(!showOpportunities)}
                className="text-[var(--text-muted)] hover:text-[var(--text)]"
                aria-label="Toggle optimization opportunities"
              >
                <Zap className="w-4 h-4" />
              </Button>
              <Button
                variant="ghost"
                size="sm"
                className="text-[var(--text-muted)] hover:text-[var(--text)]"
                aria-label="Analyzer settings"
              >
                <Settings className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </CardHeader>
      </Card>

      {/* Overall Score */}
      {currentReport && (
        <Card className="bg-[var(--dark2)] border-[var(--border)]">
          <CardHeader className="pb-4">
            <CardTitle className="text-[var(--text)] text-sm">Performance Score</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-center">
              <div className="text-center">
                <div className={`text-6xl font-bold ${getScoreColor(currentReport.overallScore)}`}>
                  {currentReport.overallScore}
                </div>
                <div className="text-sm text-[var(--text-muted)]">Overall Score</div>
                <div className="text-xs text-[var(--text-muted)] mt-2">
                  {currentReport.testInfo.device} • {currentReport.testInfo.connection}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-4 text-center">
              <div>
                <div className={`text-2xl font-semibold ${getScoreColor(currentReport.metrics.largestContentfulPaint.rating === 'good' ? 100 : currentReport.metrics.largestContentfulPaint.rating === 'needs-improvement' ? 50 : 0)}`}>
                  {currentReport.metrics.largestContentfulPaint.rating === 'good' ? 'Good' : currentReport.metrics.largestContentfulPaint.rating === 'needs-improvement' ? 'OK' : 'Poor'}
                </div>
                <div className="text-xs text-[var(--text-muted)]">LCP</div>
              </div>
              <div>
                <div className={`text-2xl font-semibold ${getScoreColor(currentReport.metrics.interactive.rating === 'good' ? 100 : currentReport.metrics.interactive.rating === 'needs-improvement' ? 50 : 0)}`}>
                  {currentReport.metrics.interactive.rating === 'good' ? 'Good' : currentReport.metrics.interactive.rating === 'needs-improvement' ? 'OK' : 'Poor'}
                </div>
                <div className="text-xs text-[var(--text-muted)]">TTI</div>
              </div>
              <div>
                <div className={`text-2xl font-semibold ${getScoreColor(currentReport.metrics.cumulativeLayoutShift.rating === 'good' ? 100 : currentReport.metrics.cumulativeLayoutShift.rating === 'needs-improvement' ? 50 : 0)}`}>
                  {currentReport.metrics.cumulativeLayoutShift.rating === 'good' ? 'Good' : currentReport.metrics.cumulativeLayoutShift.rating === 'needs-improvement' ? 'OK' : 'Poor'}
                </div>
                <div className="text-xs text-[var(--text-muted)]">CLS</div>
              </div>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
              <div className="text-center">
                <div className="text-lg font-semibold text-[var(--text)]">
                  {currentReport.metrics.firstContentfulPaint.value}ms
                </div>
                <div className="text-xs text-[var(--text-muted)]">FCP</div>
              </div>
              <div className="text-center">
                <div className="text-lg font-semibold text-[var(--text)]">
                  {currentReport.metrics.speedIndex.value}ms
                </div>
                <div className="text-xs text-[var(--text-muted)]">Speed Index</div>
              </div>
              <div className="text-center">
                <div className="text-lg font-semibold text-[var(--text)]">
                  {currentReport.metrics.totalBlockingTime.value}ms
                </div>
                <div className="text-xs text-[var(--text-muted)]">TBT</div>
              </div>
              <div className="text-center">
                <div className="text-lg font-semibold text-[var(--text)]">
                  {(currentReport.metrics.totalSize / 1000000).toFixed(1)}MB
                </div>
                <div className="text-xs text-[var(--text-muted)]">Page Size</div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Core Web Vitals */}
      {currentReport && (
        <Card className="bg-[var(--dark2)] border-[var(--border)]">
          <CardHeader className="pb-4">
            <div className="flex items-center justify-between">
              <CardTitle className="text-[var(--text)] text-sm">Core Web Vitals</CardTitle>
              <div className="flex gap-2">
                <Button
                  variant={filterRating === 'all' ? "default" : "outline"}
                  size="sm"
                  className={`text-xs ${
                    filterRating === 'all' 
                      ? 'bg-[var(--gold)] text-[var(--dark)]' 
                      : 'border-[var(--border)] text-[var(--text-muted)]'
                  }`}
                  onClick={() => setFilterRating('all')}
                >
                  All
                </Button>
                <Button
                  variant={filterRating === 'good' ? "default" : "outline"}
                  size="sm"
                  className={`text-xs ${
                    filterRating === 'good' 
                      ? 'bg-green-500 text-white' 
                      : 'border-[var(--border)] text-[var(--text-muted)]'
                  }`}
                  onClick={() => setFilterRating('good')}
                >
                  Good
                </Button>
                <Button
                  variant={filterRating === 'needs-improvement' ? "default" : "outline"}
                  size="sm"
                  className={`text-xs ${
                    filterRating === 'needs-improvement' 
                      ? 'bg-yellow-500 text-white' 
                      : 'border-[var(--border)] text-[var(--text-muted)]'
                  }`}
                  onClick={() => setFilterRating('needs-improvement')}
                >
                  Needs Improvement
                </Button>
                <Button
                  variant={filterRating === 'poor' ? "default" : "outline"}
                  size="sm"
                  className={`text-xs ${
                    filterRating === 'poor' 
                      ? 'bg-red-500 text-white' 
                      : 'border-[var(--var(--border)] text-[var(--text-muted)]'
                  }`}
                  onClick={() => setFilterRating('poor')}
                >
                  Poor
                </Button>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {Object.values(currentReport.metrics)
                .filter(metric => filterRating === 'all' || metric.rating === filterRating)
                .map((metric) => (
                  <MetricCard key={metric.name} metric={metric} />
                ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Optimization Opportunities */}
      {currentReport && showOpportunities && (
        <Card className="bg-[var(--dark2)] border-[var(--border)]">
          <CardHeader className="pb-4">
            <CardTitle className="text-[var(--text)] text-sm flex items-center gap-2">
              <Zap className="w-4 h-4 text-[var(--gold)]" />
              Optimization Opportunities
              <Badge variant="outline" className="border-[var(--border)] text-[var(--text-muted)] text-xs">
                {currentReport.opportunities.length} items
              </Badge>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {currentReport.opportunities
                .filter(opp => opp.actionable)
                .map((opportunity) => (
                  <OpportunityCard key={opportunity.id} opportunity={opportunity} />
                ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Recommendations */}
      {currentReport && currentReport.recommendations.length > 0 && (
        <Card className="bg-[var(--dark2)] border-[var(--border)]">
          <CardHeader className="pb-4">
            <CardTitle className="text-[var(--text)] text-sm">Recommendations</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {currentReport.recommendations.slice(0, 3).map((rec, index) => (
              <div key={rec.id} className="border border-[var(--border)] rounded p-4">
                <div className="flex items-start justify-between mb-2">
                  <h3 className="text-[var(--text)] font-medium">{rec.title}</h3>
                  <Badge variant="outline" className={`border-[var(--border)] ${getImpactColor(rec.priority)} text-xs`}>
                    {rec.priority}
                  </Badge>
                </div>
                <p className="text-sm text-[var(--text-muted)] mb-2">{rec.description}</p>
                <div className="flex gap-2 text-xs">
                  <span className="text-[var(--text-muted)]">Impact: {rec.impact}</span>
                  <span className="text-[var(--text-muted)]">Effort: {rec.effort}</span>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      {/* Export Options */}
      {currentReport && (
        <Card className="bg-[var(--dark2)] border-[var(--border)]">
          <CardHeader className="pb-4">
            <CardTitle className="text-[var(--text)] text-sm">Export Report</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-3 gap-2">
              {(['json', 'csv', 'html'] as const).map((format) => (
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
            <Button
              onClick={handleExport}
              className="bg-[var(--gold)] hover:bg-[var(--gold-light)] text-[var(--dark)] w-full"
            >
              <Download className="w-4 h-4 mr-1" />
              Export Report
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Analysis History */}
      {analysisHistory.length > 0 && (
        <Card className="bg-[var(--dark2)] border-[var(--border)]">
          <CardHeader className="pb-3">
            <CardTitle className="text-[var(--text)] text-sm">Recent Analyses</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {analysisHistory.map((report, index) => (
                <div key={report.id} className="flex items-center justify-between text-sm">
                  <div className="flex items-center gap-2">
                    <div className={`w-2 h-2 rounded-full ${getScoreColor(report.overallScore)}`} />
                    <span className="text-[var(--text)]">
                      {new Date(report.timestamp).toLocaleDateString()}
                    </span>
                    <div className="flex items-center gap-1">
                      {report.testInfo.device === 'mobile' && <Smartphone className="w-3 h-3" />}
                      {report.testInfo.device === 'desktop' && <Monitor className="w-3 h-3" />}
                      <span className="text-[var(--text-muted)]">{report.testInfo.connection}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className={`font-medium ${getScoreColor(report.overallScore)}`}>
                      {report.overallScore}/100
                    </span>
                    <span className="text-[var(--text-muted)]">
                      {report.opportunities.length} opportunities
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Metric Details Modal */}
      {showDetails && selectedMetric && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <Card className="bg-[var(--dark2)] border-[var(--border)] max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <CardHeader className="pb-4">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-2">
                  {getMetricIcon(selectedMetric.name)}
                  <h2 className="text-xl font-bold text-[var(--text)]">{selectedMetric.name}</h2>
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
                <h3 className="text-[var(--text)] font-medium mb-2">Current Value</h3>
                <div className="text-2xl font-bold text-[var(--text)]">
                  {selectedMetric.value} {selectedMetric.unit}
                </div>
                <div className={`text-sm ${getRatingColor(selectedMetric.rating)}`}>
                  Rating: {selectedMetric.rating.replace('-', ' ')}
                </div>
              </div>

              <div>
                <h3 className="text-[var(--text)] font-medium mb-2">Description</h3>
                <p className="text-[var(--text-muted)]">{selectedMetric.description}</p>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <h3 className="text-[var(--text)] font-medium mb-2">Good Threshold</h3>
                  <div className="text-[var(--text)]">
                    {selectedMetric.threshold.good} {selectedMetric.unit}
                  </div>
                </div>
                <div>
                  <h3 className="text-[var(--text)] font-medium mb-2">Poor Threshold</h3>
                  <div className="text-[var(--text)]">
                    {selectedMetric.threshold.poor} {selectedMetric.unit}
                  </div>
                </div>
              </div>

              <div>
                <h3 className="text-[var(--text)] font-medium mb-2">Recommendations</h3>
                <ul className="space-y-1">
                  {selectedMetric.recommendations.map((rec, index) => (
                    <li key={index} className="text-sm text-[var(--text-muted)]">
                      • {rec}
                    </li>
                  ))}
                </ul>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  )
}

