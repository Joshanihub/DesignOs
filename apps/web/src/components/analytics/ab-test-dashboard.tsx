'use client';

import React, { useState, useEffect } from 'react';
import { useABTesting, ABTest, TestResults } from '@/lib/analytics/ab-testing';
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
  PieChart,
  Pie,
  Cell
} from 'recharts';
import { Play, Pause, Square, TrendingUp, Users, Target, BarChart3 } from 'lucide-react';

const COLORS = ['#f59e0b', '#3b82f6', '#10b981', '#ef4444', '#8b5cf6', '#ec4899'];

interface ABTestDashboardProps {
  className?: string;
}

export function ABTestDashboard({ className }: ABTestDashboardProps) {
  const [tests, setTests] = useState<ABTest[]>([]);
  const [selectedTest, setSelectedTest] = useState<ABTest | null>(null);
  const [results, setResults] = useState<TestResults | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');

  const abTesting = useABTesting();

  useEffect(() => {
    loadTests();
  }, []);

  const loadTests = async () => {
    try {
      setLoading(true);
      const activeTests = await abTesting.getActiveTests();
      setTests(activeTests);
      
      if (activeTests.length > 0 && !selectedTest) {
        setSelectedTest(activeTests[0]);
        const testResults = await abTesting.getResults(activeTests[0].id);
        setResults(testResults);
      }
    } catch (error) {
      console.error('Failed to load A/B tests:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleTestAction = async (testId: string, action: 'run' | 'pause' | 'complete') => {
    try {
      switch (action) {
        case 'run':
          await abTesting.runTest(testId);
          break;
        case 'pause':
          await abTesting.pauseTest(testId);
          break;
        case 'complete':
          await abTesting.completeTest(testId);
          break;
      }
      await loadTests();
    } catch (error) {
      console.error(`Failed to ${action} test:`, error);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'running': return 'bg-green-500';
      case 'completed': return 'bg-blue-500';
      case 'paused': return 'bg-yellow-500';
      default: return 'bg-gray-500';
    }
  };

  const formatDuration = (ms: number) => {
    const days = Math.floor(ms / (1000 * 60 * 60 * 24));
    const hours = Math.floor((ms % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    return `${days}d ${hours}h`;
  };

  const formatPercentage = (value: number) => {
    return `${(value * 100).toFixed(2)}%`;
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
          <h2 className="text-2xl font-bold text-text">A/B Testing Dashboard</h2>
          <p className="text-muted-foreground">Monitor and manage your A/B tests</p>
        </div>
        <Button className="bg-gold hover:bg-gold/90 text-dark">
          Create New Test
        </Button>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="results">Results</TabsTrigger>
          <TabsTrigger value="analytics">Analytics</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <Card className="bg-dark border-border">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  Active Tests
                </CardTitle>
                <BarChart3 className="h-4 w-4 text-gold" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-text">{tests.length}</div>
                <p className="text-xs text-muted-foreground">Currently running</p>
              </CardContent>
            </Card>

            <Card className="bg-dark border-border">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  Total Visitors
                </CardTitle>
                <Users className="h-4 w-4 text-gold" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-text">
                  {results?.totalVisitors.toLocaleString() || 0}
                </div>
                <p className="text-xs text-muted-foreground">Across all tests</p>
              </CardContent>
            </Card>

            <Card className="bg-dark border-border">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  Conversions
                </CardTitle>
                <Target className="h-4 w-4 text-gold" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-text">
                  {results?.totalConversions.toLocaleString() || 0}
                </div>
                <p className="text-xs text-muted-foreground">Total conversions</p>
              </CardContent>
            </Card>

            <Card className="bg-dark border-border">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  Avg. Conversion Rate
                </CardTitle>
                <TrendingUp className="h-4 w-4 text-gold" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-text">
                  {results ? formatPercentage(results.totalConversions / results.totalVisitors) : '0%'}
                </div>
                <p className="text-xs text-muted-foreground">Overall rate</p>
              </CardContent>
            </Card>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card className="bg-dark border-border">
              <CardHeader>
                <CardTitle className="text-text">Active Tests</CardTitle>
                <CardDescription>Manage your running A/B tests</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {tests.map((test) => (
                  <div key={test.id} className="flex items-center justify-between p-4 border border-border rounded-lg">
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <h3 className="font-medium text-text">{test.name}</h3>
                        <Badge className={`${getStatusColor(test.status)} text-white text-xs`}>
                          {test.status}
                        </Badge>
                      </div>
                      <p className="text-sm text-muted-foreground mt-1">{test.description}</p>
                      <div className="flex items-center gap-4 mt-2 text-xs text-muted-foreground">
                        <span>{test.variants.length} variants</span>
                        <span>Started: {test.startDate?.toLocaleDateString()}</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      {test.status === 'draft' && (
                        <Button
                          size="sm"
                          onClick={() => handleTestAction(test.id, 'run')}
                          className="bg-gold hover:bg-gold/90 text-dark"
                        >
                          <Play className="h-4 w-4" />
                        </Button>
                      )}
                      {test.status === 'running' && (
                        <>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleTestAction(test.id, 'pause')}
                            className="border-gold text-gold hover:bg-gold hover:text-dark"
                          >
                            <Pause className="h-4 w-4" />
                          </Button>
                          <Button
                            size="sm"
                            onClick={() => handleTestAction(test.id, 'complete')}
                            className="bg-gold hover:bg-gold/90 text-dark"
                          >
                            <Square className="h-4 w-4" />
                          </Button>
                        </>
                      )}
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => {
                          setSelectedTest(test);
                          setActiveTab('results');
                        }}
                        className="border-gold text-gold hover:bg-gold hover:text-dark"
                      >
                        View
                      </Button>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>

            <Card className="bg-dark border-border">
              <CardHeader>
                <CardTitle className="text-text">Test Performance</CardTitle>
                <CardDescription>Conversion rates over time</CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart data={[]}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                    <XAxis dataKey="date" stroke="#9ca3af" />
                    <YAxis stroke="#9ca3af" />
                    <Tooltip 
                      contentStyle={{ backgroundColor: '#1f2937', border: '1px solid #374151' }}
                      labelStyle={{ color: '#f3f4f6' }}
                    />
                    <Line type="monotone" dataKey="conversionRate" stroke="#f59e0b" strokeWidth={2} />
                  </LineChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="results" className="space-y-6">
          {selectedTest && results && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card className="bg-dark border-border">
                <CardHeader>
                  <CardTitle className="text-text">{selectedTest.name}</CardTitle>
                  <CardDescription>{selectedTest.description}</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-sm text-muted-foreground">Status</p>
                      <Badge className={`${getStatusColor(selectedTest.status)} text-white`}>
                        {selectedTest.status}
                      </Badge>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Duration</p>
                      <p className="text-text font-medium">
                        {formatDuration(results.testDuration)}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Total Visitors</p>
                      <p className="text-text font-medium">{results.totalVisitors.toLocaleString()}</p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Total Conversions</p>
                      <p className="text-text font-medium">{results.totalConversions.toLocaleString()}</p>
                    </div>
                  </div>

                  <div>
                    <p className="text-sm text-muted-foreground mb-2">Statistical Significance</p>
                    <Badge className={results.statisticalSignificance ? 'bg-green-500' : 'bg-yellow-500'}>
                      {results.statisticalSignificance ? 'Significant' : 'Not Significant'}
                    </Badge>
                  </div>

                  {selectedTest.winner && (
                    <div className="p-4 bg-gold/10 border border-gold/30 rounded-lg">
                      <p className="text-sm font-medium text-gold">Winner: Variant {selectedTest.winner.variantId}</p>
                      <p className="text-xs text-gold/80">
                        {selectedTest.winner.improvement.toFixed(2)}% improvement with {selectedTest.winner.confidence.toFixed(2)}% confidence
                      </p>
                    </div>
                  )}
                </CardContent>
              </Card>

              <Card className="bg-dark border-border">
                <CardHeader>
                  <CardTitle className="text-text">Variant Performance</CardTitle>
                  <CardDescription>Conversion rates by variant</CardDescription>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={300}>
                    <BarChart data={results.variantResults}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                      <XAxis dataKey="variantId" stroke="#9ca3af" />
                      <YAxis stroke="#9ca3af" />
                      <Tooltip 
                        contentStyle={{ backgroundColor: '#1f2937', border: '1px solid #374151' }}
                        labelStyle={{ color: '#f3f4f6' }}
                        formatter={(value: any) => [`${(value * 100).toFixed(2)}%`, 'Conversion Rate']}
                      />
                      <Bar dataKey="conversionRate" fill="#f59e0b" />
                    </BarChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>

              <Card className="bg-dark border-border lg:col-span-2">
                <CardHeader>
                  <CardTitle className="text-text">Detailed Results</CardTitle>
                  <CardDescription>Performance metrics for each variant</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {results.variantResults.map((variant, index) => (
                      <div key={variant.variantId} className="p-4 border border-border rounded-lg">
                        <div className="flex items-center justify-between mb-2">
                          <h3 className="font-medium text-text">Variant {variant.variantId}</h3>
                          <Badge className={variant.significance ? 'bg-green-500' : 'bg-gray-500'}>
                            {variant.significance ? 'Significant' : 'Not Significant'}
                          </Badge>
                        </div>
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                          <div>
                            <p className="text-muted-foreground">Visitors</p>
                            <p className="text-text font-medium">{variant.visitors.toLocaleString()}</p>
                          </div>
                          <div>
                            <p className="text-muted-foreground">Conversions</p>
                            <p className="text-text font-medium">{variant.conversions.toLocaleString()}</p>
                          </div>
                          <div>
                            <p className="text-muted-foreground">Conversion Rate</p>
                            <p className="text-text font-medium">{formatPercentage(variant.conversionRate)}</p>
                          </div>
                          <div>
                            <p className="text-muted-foreground">Confidence</p>
                            <p className="text-text font-medium">{formatPercentage(variant.confidence)}</p>
                          </div>
                        </div>
                        <div className="mt-2">
                          <p className="text-muted-foreground text-xs mb-1">Progress</p>
                          <Progress value={variant.conversionRate * 100} className="h-2" />
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          )}
        </TabsContent>

        <TabsContent value="analytics" className="space-y-6">
          <Card className="bg-dark border-border">
            <CardHeader>
              <CardTitle className="text-text">Traffic Distribution</CardTitle>
              <CardDescription>How traffic is split across variants</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={400}>
                <PieChart>
                  <Pie
                    data={selectedTest?.variants.map((v, i) => ({
                      name: `Variant ${v.id}`,
                      value: selectedTest.trafficSplit[i],
                    })) || []}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, value }) => `${name}: ${value}%`}
                    outerRadius={120}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {selectedTest?.variants.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#1f2937', border: '1px solid #374151' }}
                    labelStyle={{ color: '#f3f4f6' }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          <Card className="bg-dark border-border">
            <CardHeader>
              <CardTitle className="text-text">Conversion Trends</CardTitle>
              <CardDescription>Daily conversion rates over time</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={400}>
                <LineChart data={[]}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                  <XAxis dataKey="date" stroke="#9ca3af" />
                  <YAxis stroke="#9ca3af" />
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#1f2937', border: '1px solid #374151' }}
                    labelStyle={{ color: '#f3f4f6' }}
                  />
                  {selectedTest?.variants.map((variant, index) => (
                    <Line
                      key={variant.id}
                      type="monotone"
                      dataKey={`variant${variant.id}`}
                      stroke={COLORS[index % COLORS.length]}
                      strokeWidth={2}
                    />
                  ))}
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}

