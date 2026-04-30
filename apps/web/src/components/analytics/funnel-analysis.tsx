'use client';

import React, { useState, useEffect } from 'react';
import { useConversionTracking, type FunnelAnalysis } from '@/lib/analytics/conversion-tracker';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  BarChart,
  Bar,
  AreaChart,
  Area,
} from 'recharts';
import { 
  TrendingUp, 
  TrendingDown, 
  Users, 
  Target, 
  AlertTriangle, 
  Clock,
  Funnel,
  BarChart3,
  Activity
} from 'lucide-react';

interface FunnelAnalysisProps {
  className?: string;
}

export function FunnelAnalysis({ className }: FunnelAnalysisProps) {
  const [funnels, setFunnels] = useState<any[]>([]);
  const [selectedFunnel, setSelectedFunnel] = useState<any>(null);
  const [analysis, setAnalysis] = useState<FunnelAnalysis | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');

  const conversionTracking = useConversionTracking();

  useEffect(() => {
    loadFunnels();
  }, []);

  const loadFunnels = async () => {
    try {
      setLoading(true);
      const funnelList = await conversionTracking.getFunnels();
      setFunnels(funnelList);
      
      if (funnelList.length > 0 && !selectedFunnel) {
        setSelectedFunnel(funnelList[0]);
        const funnelAnalysis = await conversionTracking.analyzeFunnel(funnelList[0].id);
        setAnalysis(funnelAnalysis);
      }
    } catch (error) {
      console.error('Failed to load funnels:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleFunnelSelect = async (funnel: any) => {
    setSelectedFunnel(funnel);
    try {
      const funnelAnalysis = await conversionTracking.analyzeFunnel(funnel.id);
      setAnalysis(funnelAnalysis);
    } catch (error) {
      console.error('Failed to analyze funnel:', error);
    }
  };

  const formatPercentage = (value: number) => {
    return `${(value * 100).toFixed(2)}%`;
  };

  const formatDuration = (ms: number) => {
    const seconds = Math.floor(ms / 1000);
    const minutes = Math.floor(seconds / 60);
    const hours = Math.floor(minutes / 60);
    
    if (hours > 0) return `${hours}h ${minutes % 60}m`;
    if (minutes > 0) return `${minutes}m ${seconds % 60}s`;
    return `${seconds}s`;
  };

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'high': return 'bg-red-500';
      case 'medium': return 'bg-yellow-500';
      case 'low': return 'bg-blue-500';
      default: return 'bg-gray-500';
    }
  };

  const getPerformanceColor = (performance: string) => {
    switch (performance) {
      case 'above': return 'text-green-500';
      case 'below': return 'text-red-500';
      case 'average': return 'text-yellow-500';
      default: return 'text-[var(--text-muted)]';
    }
  };

  if (loading) {
    return (
      <div className={`flex items-center justify-center h-64 ${className}`}>
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gold"></div>
      </div>
    );
  }

  return (
    <div className={`space-y-6 ${className}`}>
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-text">Funnel Analysis</h2>
          <p className="text-muted-foreground">Analyze conversion funnels and user journeys</p>
        </div>
        <Button className="bg-gold hover:bg-gold/90 text-dark">
          Create New Funnel
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
        <Card className="bg-dark border-border">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Total Users
            </CardTitle>
            <Users className="h-4 w-4 text-gold" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-text">
              {analysis?.totalUsers.toLocaleString() || 0}
            </div>
            <p className="text-xs text-muted-foreground">Entered funnel</p>
          </CardContent>
        </Card>

        <Card className="bg-dark border-border">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Conversion Rate
            </CardTitle>
            <Target className="h-4 w-4 text-gold" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-text">
              {analysis ? formatPercentage(analysis.overallConversionRate) : '0%'}
            </div>
            <p className="text-xs text-muted-foreground">Overall rate</p>
          </CardContent>
        </Card>

        <Card className="bg-dark border-border">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Bottlenecks
            </CardTitle>
            <AlertTriangle className="h-4 w-4 text-gold" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-text">
              {analysis?.bottlenecks.length || 0}
            </div>
            <p className="text-xs text-muted-foreground">Issues found</p>
          </CardContent>
        </Card>

        <Card className="bg-dark border-border">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Avg. Time
            </CardTitle>
            <Clock className="h-4 w-4 text-gold" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-text">
              {analysis?.stepAnalysis.length ? 
                formatDuration(analysis.stepAnalysis.reduce((sum, step) => sum + step.avgTimeToComplete, 0) / analysis.stepAnalysis.length) : 
                '0s'
              }
            </div>
            <p className="text-xs text-muted-foreground">Per step</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="bg-dark border-border lg:col-span-1">
          <CardHeader>
            <CardTitle className="text-text">Funnels</CardTitle>
            <CardDescription>Select a funnel to analyze</CardDescription>
          </CardHeader>
          <CardContent className="space-y-2">
            {funnels.map((funnel) => (
              <div
                key={funnel.id}
                className={`p-3 border border-border rounded-lg cursor-pointer transition-colors ${
                  selectedFunnel?.id === funnel.id ? 'border-gold bg-gold/10' : 'hover:border-gold/50'
                }`}
                onClick={() => handleFunnelSelect(funnel)}
              >
                <h3 className="font-medium text-text">{funnel.name}</h3>
                <p className="text-sm text-muted-foreground mt-1">{funnel.description}</p>
                <div className="flex items-center gap-2 mt-2 text-xs text-muted-foreground">
                  <span>{funnel.steps.length} steps</span>
                  <span>Created: {funnel.createdAt.toLocaleDateString()}</span>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        {analysis && (
          <Card className="bg-dark border-border lg:col-span-2">
            <CardHeader>
              <CardTitle className="text-text">{selectedFunnel?.name}</CardTitle>
              <CardDescription>{selectedFunnel?.description}</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {analysis.stepAnalysis.map((step, index) => (
                  <div key={step.stepId} className="space-y-2">
                    <div className="flex items-center justify-between">
                      <div>
                        <h3 className="font-medium text-text">{step.stepName}</h3>
                        <p className="text-sm text-muted-foreground">{step.users.toLocaleString()} users</p>
                      </div>
                      <div className="text-right">
                        <p className="font-medium text-text">{formatPercentage(step.conversionRate)}</p>
                        <p className="text-sm text-muted-foreground">{formatPercentage(step.dropOffRate)} drop-off</p>
                      </div>
                    </div>
                    <Progress value={step.conversionRate * 100} className="h-2" />
                    <div className="grid grid-cols-2 gap-4 text-xs text-muted-foreground">
                      <div>
                        <span>Avg. time: {formatDuration(step.avgTimeToComplete)}</span>
                      </div>
                      <div>
                        <span>Abandonment: {formatPercentage(step.abandonmentRate)}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="bottlenecks">Bottlenecks</TabsTrigger>
          <TabsTrigger value="segments">Segments</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          {analysis && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card className="bg-dark border-border">
                <CardHeader>
                  <CardTitle className="text-text">Conversion Trend</CardTitle>
                  <CardDescription>Daily conversion rates over time</CardDescription>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={300}>
                    <LineChart data={analysis.trends}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                      <XAxis dataKey="date" stroke="#9ca3af" />
                      <YAxis stroke="#9ca3af" />
                      <Tooltip 
                        contentStyle={{ backgroundColor: '#1f2937', border: '1px solid #374151' }}
                        labelStyle={{ color: '#f3f4f6' }}
                        formatter={(value: any) => [`${(value * 100).toFixed(2)}%`, 'Conversion Rate']}
                      />
                      <Line type="monotone" dataKey="rate" stroke="#f59e0b" strokeWidth={2} />
                    </LineChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>

              <Card className="bg-dark border-border">
                <CardHeader>
                  <CardTitle className="text-text">User Flow</CardTitle>
                  <CardDescription>Users at each funnel step</CardDescription>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={300}>
                    <AreaChart data={analysis.stepAnalysis}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                      <XAxis dataKey="stepName" stroke="#9ca3af" />
                      <YAxis stroke="#9ca3af" />
                      <Tooltip 
                        contentStyle={{ backgroundColor: '#1f2937', border: '1px solid #374151' }}
                        labelStyle={{ color: '#f3f4f6' }}
                      />
                      <Area type="monotone" dataKey="users" stroke="#f59e0b" fill="#f59e0b" fillOpacity={0.3} />
                    </AreaChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            </div>
          )}
        </TabsContent>

        <TabsContent value="bottlenecks" className="space-y-6">
          {analysis && analysis.bottlenecks.length > 0 ? (
            <Card className="bg-dark border-border">
              <CardHeader>
                <CardTitle className="text-text">Identified Bottlenecks</CardTitle>
                <CardDescription>Steps with high drop-off rates or issues</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {analysis.bottlenecks.map((bottleneck, index) => (
                    <div key={bottleneck.stepId} className="p-4 border border-border rounded-lg">
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-2">
                            <Badge className={`${getSeverityColor(bottleneck.severity)} text-white text-xs`}>
                              {bottleneck.severity.toUpperCase()}
                            </Badge>
                            <h3 className="font-medium text-text">Step {bottleneck.stepId}</h3>
                          </div>
                          <p className="text-sm text-muted-foreground">{bottleneck.issue}</p>
                          <p className="text-sm text-gold mt-2">{bottleneck.recommendation}</p>
                        </div>
                        <AlertTriangle className="h-5 w-5 text-yellow-500 mt-1" />
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          ) : (
            <Card className="bg-dark border-border">
              <CardContent className="flex items-center justify-center h-32">
                <p className="text-muted-foreground">No bottlenecks identified</p>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="segments" className="space-y-6">
          {analysis && (
            <Card className="bg-dark border-border">
              <CardHeader>
                <CardTitle className="text-text">Segment Performance</CardTitle>
                <CardDescription>How different user segments perform in the funnel</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {analysis.segments.map((segment, index) => (
                    <div key={segment.segmentName} className="p-4 border border-border rounded-lg">
                      <div className="flex items-center justify-between">
                        <div>
                          <h3 className="font-medium text-text">{segment.segmentName}</h3>
                          <p className="text-sm text-muted-foreground">{segment.users.toLocaleString()} users</p>
                        </div>
                        <div className="text-right">
                          <p className={`font-medium ${getPerformanceColor(segment.performance)}`}>
                            {formatPercentage(segment.conversionRate)}
                          </p>
                          <p className="text-sm text-muted-foreground capitalize">{segment.performance} average</p>
                        </div>
                      </div>
                      <Progress value={segment.conversionRate * 100} className="h-2 mt-2" />
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}

