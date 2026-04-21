'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { 
  Brain, 
  TrendingUp, 
  Palette, 
  Target, 
  Lightbulb,
  User,
  BarChart3,
  Zap,
  Eye,
  Award,
  Settings,
  Download,
  RefreshCw
} from 'lucide-react'
import { designIntelligence, UserStyleProfile, DesignRecommendation } from '@/lib/ai/design-intelligence'
import { useUnifiedAuth } from '@/hooks/use-unified-auth'

export default function DesignIntelligenceDashboard() {
  const { user, isSignedIn } = useUnifiedAuth()
  const [profile, setProfile] = useState<UserStyleProfile | null>(null)
  const [recommendations, setRecommendations] = useState<DesignRecommendation[]>([])
  const [loading, setLoading] = useState(true)
  const [analyzing, setAnalyzing] = useState(false)

  useEffect(() => {
    if (isSignedIn && user) {
      loadUserIntelligence()
    }
  }, [isSignedIn, user])

  const loadUserIntelligence = async () => {
    if (!user) return
    
    try {
      setLoading(true)
      
      // Get or create user style profile
      const userProfile = await designIntelligence.analyzeUserStyle(user.id)
      setProfile(userProfile)
      
      // Get personalized recommendations
      const userRecommendations = await designIntelligence.getPersonalizedRecommendations(user.id)
      setRecommendations(userRecommendations)
    } catch (error) {
      console.error('Error loading design intelligence:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleReanalyze = async () => {
    if (!user) return
    
    try {
      setAnalyzing(true)
      await loadUserIntelligence()
    } finally {
      setAnalyzing(false)
    }
  }

  const handleApplyRecommendation = async (recommendation: DesignRecommendation) => {
    // Implementation for applying recommendations
    console.log('Applying recommendation:', recommendation)
  }

  if (!isSignedIn) {
    return (
      <div className="min-h-screen bg-[var(--dark)] text-[var(--text)] flex items-center justify-center">
        <Card className="bg-[var(--dark2)] border-[var(--gold)]/20 max-w-md">
          <CardContent className="pt-6 text-center">
            <Brain className="w-12 h-12 text-[var(--gold)] mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-[var(--gold)] mb-2">Sign In Required</h3>
            <p className="text-[var(--text-muted)] mb-4">
              Sign in to access your personalized design intelligence and recommendations.
            </p>
            <Button className="bg-[var(--gold)] text-[var(--dark)]">
              Sign In
            </Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-[var(--dark)] text-[var(--text)] flex items-center justify-center">
        <div className="text-center">
          <Brain className="w-16 h-16 text-[var(--gold)] mx-auto mb-4 animate-pulse" />
          <p className="text-[var(--text)]">Analyzing your design patterns...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-[var(--dark)] text-[var(--text)]">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="flex items-center justify-center mb-4">
            <div className="w-16 h-16 bg-gradient-to-br from-[var(--gold)] to-[var(--gold-light)] rounded-2xl flex items-center justify-center mr-4">
              <Brain className="w-8 h-8 text-[var(--dark)]" />
            </div>
            <h1 className="text-4xl font-bold text-[var(--gold)]">Design Intelligence</h1>
          </div>
          <p className="text-xl text-[var(--text-muted)] max-w-3xl mx-auto">
            AI-powered insights into your design style with personalized recommendations
          </p>
          <Button 
            onClick={handleReanalyze} 
            disabled={analyzing}
            className="mt-4 bg-[var(--gold)] text-[var(--dark)]"
          >
            <RefreshCw className={`w-4 h-4 mr-2 ${analyzing ? 'animate-spin' : ''}`} />
            {analyzing ? 'Analyzing...' : 'Reanalyze Style'}
          </Button>
        </div>

        {profile && (
          <Tabs defaultValue="overview" className="w-full">
            <TabsList className="bg-[var(--dark2)] border-[var(--gold)]/20 mb-8">
              <TabsTrigger value="overview" className="data-[state=active]:bg-[var(--gold)] data-[state=active]:text-[var(--dark)]">
                <BarChart3 className="w-4 h-4 mr-2" />
                Overview
              </TabsTrigger>
              <TabsTrigger value="style-dna" className="data-[state=active]:bg-[var(--gold)] data-[state=active]:text-[var(--dark)]">
                <Target className="w-4 h-4 mr-2" />
                Style DNA
              </TabsTrigger>
              <TabsTrigger value="recommendations" className="data-[state=active]:bg-[var(--gold)] data-[state=active]:text-[var(--dark)]">
                <Lightbulb className="w-4 h-4 mr-2" />
                Recommendations
              </TabsTrigger>
              <TabsTrigger value="insights" className="data-[state=active]:bg-[var(--gold)] data-[state=active]:text-[var(--dark)]">
                <TrendingUp className="w-4 h-4 mr-2" />
                Insights
              </TabsTrigger>
            </TabsList>

            {/* Overview Tab */}
            <TabsContent value="overview">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                <Card className="bg-[var(--dark2)] border-[var(--gold)]/20">
                  <CardContent className="pt-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-[var(--text-muted)] text-sm">Style DNA</p>
                        <p className="text-2xl font-bold text-[var(--gold)]">{profile.learning.styleDNA}</p>
                      </div>
                      <Target className="w-8 h-8 text-[var(--gold)]" />
                    </div>
                  </CardContent>
                </Card>

                <Card className="bg-[var(--dark2)] border-[var(--gold)]/20">
                  <CardContent className="pt-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-[var(--text-muted)] text-sm">Designs Created</p>
                        <p className="text-2xl font-bold text-[var(--gold)]">{profile.behavior.generationHistory.length}</p>
                      </div>
                      <Award className="w-8 h-8 text-[var(--gold)]" />
                    </div>
                  </CardContent>
                </Card>

                <Card className="bg-[var(--dark2)] border-[var(--gold)]/20">
                  <CardContent className="pt-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-[var(--text-muted)] text-sm">Avg. Rating</p>
                        <p className="text-2xl font-bold text-[var(--gold)]">
                          {profile.behavior.generationHistory.length > 0
                            ? (profile.behavior.generationHistory
                                .filter(g => g.rating)
                                .reduce((sum, g) => sum + (g.rating || 0), 0) / 
                                profile.behavior.generationHistory.filter(g => g.rating).length || 0
                              ).toFixed(1)
                            : 'N/A'
                          }
                        </p>
                      </div>
                      <Eye className="w-8 h-8 text-[var(--gold)]" />
                    </div>
                  </CardContent>
                </Card>

                <Card className="bg-[var(--dark2)] border-[var(--gold)]/20">
                  <CardContent className="pt-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-[var(--text-muted)] text-sm">Recommendations</p>
                        <p className="text-2xl font-bold text-[var(--gold)]">{recommendations.length}</p>
                      </div>
                      <Lightbulb className="w-8 h-8 text-[var(--gold)]" />
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Quick Stats */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <Card className="bg-[var(--dark2)] border-[var(--gold)]/20">
                  <CardHeader>
                    <CardTitle className="text-[var(--gold)]">Preferred Frameworks</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      {profile.behavior.preferredFrameworks.slice(0, 5).map((framework, index) => (
                        <div key={index} className="flex items-center justify-between">
                          <span className="text-[var(--text)]">{framework.framework}</span>
                          <div className="flex items-center">
                            <Progress value={(framework.usage / Math.max(...profile.behavior.preferredFrameworks.map(f => f.usage))) * 100} className="w-20 mr-2" />
                            <span className="text-sm text-[var(--text-muted)]">{framework.usage}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>

                <Card className="bg-[var(--dark2)] border-[var(--gold)]/20">
                  <CardHeader>
                    <CardTitle className="text-[var(--gold)]">Favorite Colors</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      {profile.behavior.frequentlyUsedColors.slice(0, 5).map((color, index) => (
                        <div key={index} className="flex items-center justify-between">
                          <div className="flex items-center">
                            <div 
                              className="w-6 h-6 rounded mr-3 border border-[var(--gold)]/20" 
                              style={{ backgroundColor: color.color }}
                            />
                            <span className="text-[var(--text)]">{color.color}</span>
                          </div>
                          <span className="text-sm text-[var(--text-muted)]">{color.usage} uses</span>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>

            {/* Style DNA Tab */}
            <TabsContent value="style-dna">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <Card className="bg-[var(--dark2)] border-[var(--gold)]/20">
                  <CardHeader>
                    <CardTitle className="text-[var(--gold)]">Your Style DNA</CardTitle>
                    <CardDescription className="text-[var(--text-muted)]">
                      Unique fingerprint of your design style
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="text-center py-8">
                      <div className="w-24 h-24 bg-gradient-to-br from-[var(--gold)] to-[var(--gold-light)] rounded-2xl flex items-center justify-center mx-auto mb-4">
                        <Target className="w-12 h-12 text-[var(--dark)]" />
                      </div>
                      <p className="text-3xl font-bold text-[var(--gold)] mb-2">{profile.learning.styleDNA}</p>
                      <p className="text-[var(--text-muted)]">Your unique design identifier</p>
                    </div>
                  </CardContent>
                </Card>

                <Card className="bg-[var(--dark2)] border-[var(--gold)]/20">
                  <CardHeader>
                    <CardTitle className="text-[var(--gold)]">Design Patterns</CardTitle>
                    <CardDescription className="text-[var(--text-muted)]">
                      Your most used design patterns and styles
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      {profile.behavior.designPatterns.slice(0, 8).map((pattern, index) => (
                        <div key={index} className="flex items-center justify-between p-3 bg-[var(--dark)] rounded-lg">
                          <span className="text-[var(--text)]">{pattern.pattern}</span>
                          <Badge variant="secondary" className="bg-[var(--gold)]/20 text-[var(--gold)]">
                            {pattern.frequency} uses
                          </Badge>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>

            {/* Recommendations Tab */}
            <TabsContent value="recommendations">
              <div className="grid grid-cols-1 gap-6">
                {recommendations.length > 0 ? (
                  recommendations.map((recommendation, index) => (
                    <Card key={index} className="bg-[var(--dark2)] border-[var(--gold)]/20">
                      <CardHeader>
                        <div className="flex items-center justify-between">
                          <CardTitle className="text-[var(--gold)] capitalize">
                            {recommendation.type} Recommendation
                          </CardTitle>
                          <div className="flex items-center gap-2">
                            <Badge variant="secondary" className="bg-[var(--gold)]/20 text-[var(--gold)]">
                              {Math.round(recommendation.confidence * 100)}% match
                            </Badge>
                          </div>
                        </div>
                        <CardDescription className="text-[var(--text-muted)]">
                          {recommendation.reasoning}
                        </CardDescription>
                      </CardHeader>
                      <CardContent>
                        <div className="flex items-center justify-between">
                          <p className="text-[var(--text)]">{recommendation.suggestion}</p>
                          <Button 
                            size="sm" 
                            className="bg-[var(--gold)] text-[var(--dark)]"
                            onClick={() => handleApplyRecommendation(recommendation)}
                          >
                            Apply
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  ))
                ) : (
                  <Card className="bg-[var(--dark2)] border-[var(--gold)]/20">
                    <CardContent className="pt-6 text-center">
                      <Lightbulb className="w-12 h-12 text-[var(--gold)] mx-auto mb-4" />
                      <h3 className="text-lg font-semibold text-[var(--gold)] mb-2">No Recommendations Yet</h3>
                      <p className="text-[var(--text-muted)]">
                        Create more designs to get personalized recommendations.
                      </p>
                    </CardContent>
                  </Card>
                )}
              </div>
            </TabsContent>

            {/* Insights Tab */}
            <TabsContent value="insights">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <Card className="bg-[var(--dark2)] border-[var(--gold)]/20">
                  <CardHeader>
                    <CardTitle className="text-[var(--gold)]">Improvement Areas</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      {profile.learning.improvements.map((improvement, index) => (
                        <div key={index} className="p-4 bg-[var(--dark)] rounded-lg">
                          <div className="flex items-center justify-between mb-2">
                            <h4 className="font-semibold text-[var(--gold)]">{improvement.area}</h4>
                            <Badge variant="secondary" className={
                              improvement.impact === 'high' ? 'bg-red-600 text-white' :
                              improvement.impact === 'medium' ? 'bg-yellow-600 text-white' :
                              'bg-green-600 text-white'
                            }>
                              {improvement.impact} impact
                            </Badge>
                          </div>
                          <p className="text-[var(--text-muted)]">{improvement.suggestion}</p>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>

                <Card className="bg-[var(--dark2)] border-[var(--gold)]/20">
                  <CardHeader>
                    <CardTitle className="text-[var(--gold)]">Learning Progress</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <div>
                        <div className="flex justify-between mb-2">
                          <span className="text-[var(--text)]">Design Consistency</span>
                          <span className="text-[var(--text-muted)]">75%</span>
                        </div>
                        <Progress value={75} className="h-2" />
                      </div>
                      <div>
                        <div className="flex justify-between mb-2">
                          <span className="text-[var(--text)]">Color Mastery</span>
                          <span className="text-[var(--text-muted)]">82%</span>
                        </div>
                        <Progress value={82} className="h-2" />
                      </div>
                      <div>
                        <div className="flex justify-between mb-2">
                          <span className="text-[var(--text)]">Framework Diversity</span>
                          <span className="text-[var(--text-muted)]">60%</span>
                        </div>
                        <Progress value={60} className="h-2" />
                      </div>
                      <div>
                        <div className="flex justify-between mb-2">
                          <span className="text-[var(--text)]">Innovation Score</span>
                          <span className="text-[var(--text-muted)]">88%</span>
                        </div>
                        <Progress value={88} className="h-2" />
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>
          </Tabs>
        )}
      </div>
    </div>
  )
}

