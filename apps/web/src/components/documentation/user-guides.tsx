'use client'

import React, { useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { 
  BookOpen, 
  PlayCircle, 
  Lightbulb, 
  Target, 
  Zap,
  Search,
  Clock,
  Users,
  Star,
  ChevronRight,
  Video,
  FileText,
  HelpCircle,
  Rocket,
  Palette,
  Code,
  BarChart3,
  Settings,
  Shield,
  Globe
} from 'lucide-react'

const UserGuides = () => {
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedLevel, setSelectedLevel] = useState('all')

  const guideLevels = [
    { id: 'all', name: 'All Levels', color: 'bg-gray-600' },
    { id: 'beginner', name: 'Beginner', color: 'bg-green-600' },
    { id: 'intermediate', name: 'Intermediate', color: 'bg-yellow-600' },
    { id: 'advanced', name: 'Advanced', color: 'bg-red-600' },
  ]

  const guides = [
    {
      title: 'Getting Started with DesignOS',
      description: 'Complete beginner\'s guide to start using DesignOS AI design platform',
      level: 'beginner',
      duration: '10 min read',
      category: 'getting-started',
      icon: Rocket,
      steps: [
        'Create your account',
        'Set up your profile',
        'Explore the dashboard',
        'Create your first project',
        'Export your design'
      ],
      videoUrl: 'https://example.com/getting-started',
      relatedGuides: ['ai-generator-basics', 'first-project']
    },
    {
      title: 'AI Design Generator Basics',
      description: 'Learn how to use AI to generate stunning designs from text prompts',
      level: 'beginner',
      duration: '15 min read',
      category: 'ai-tools',
      icon: Zap,
      steps: [
        'Understanding AI prompts',
        'Choosing the right framework',
        'Customizing design styles',
        'Iterating on designs',
        'Best practices'
      ],
      videoUrl: 'https://example.com/ai-generator',
      relatedGuides: ['prompt-engineering', 'design-customization']
    },
    {
      title: 'Advanced Prompt Engineering',
      description: 'Master the art of writing effective AI prompts for better design results',
      level: 'advanced',
      duration: '20 min read',
      category: 'ai-tools',
      icon: Lightbulb,
      steps: [
        'Prompt structure fundamentals',
        'Style and mood specifications',
        'Technical requirements',
        'Industry-specific prompts',
        'A/B testing prompts'
      ],
      videoUrl: 'https://example.com/prompt-engineering',
      relatedGuides: ['ai-generator-basics', 'design-customization']
    },
    {
      title: 'Creating Design Briefs with AI',
      description: 'Transform rough ideas into comprehensive project briefs using AI',
      level: 'intermediate',
      duration: '12 min read',
      category: 'ai-tools',
      icon: FileText,
      steps: [
        'Defining project goals',
        'Identifying target audience',
        'Technical specifications',
        'Design requirements',
        'Success metrics'
      ],
      videoUrl: 'https://example.com/design-briefs',
      relatedGuides: ['ai-generator-basics', 'project-management']
    },
    {
      title: 'Mood Board Creation',
      description: 'Create visual mood boards and design systems with AI assistance',
      level: 'intermediate',
      duration: '18 min read',
      category: 'design-tools',
      icon: Palette,
      steps: [
        'Keyword-based generation',
        'Color palette selection',
        'Typography systems',
        'Imagery suggestions',
        'Layout strategies'
      ],
      videoUrl: 'https://example.com/mood-boards',
      relatedGuides: ['design-systems', 'color-theory']
    },
    {
      title: 'Social Media Design',
      description: 'Create platform-optimized designs for all major social media platforms',
      level: 'intermediate',
      duration: '15 min read',
      category: 'design-tools',
      icon: Globe,
      steps: [
        'Platform specifications',
        'Content strategy',
        'Brand consistency',
        'Cross-platform optimization',
        'Performance tracking'
      ],
      videoUrl: 'https://example.com/social-media',
      relatedGuides: ['email-design', 'brand-guidelines']
    },
    {
      title: 'Email Template Design',
      description: 'Design responsive, cross-client compatible email templates',
      level: 'advanced',
      duration: '25 min read',
      category: 'design-tools',
      icon: Code,
      steps: [
        'Email client compatibility',
        'Responsive design principles',
        'Accessibility compliance',
        'HTML/CSS best practices',
        'Testing and optimization'
      ],
      videoUrl: 'https://example.com/email-design',
      relatedGuides: ['social-media', 'html-export']
    },
    {
      title: 'Project Management',
      description: 'Organize, collaborate, and manage your design projects efficiently',
      level: 'intermediate',
      duration: '16 min read',
      category: 'workflow',
      icon: Users,
      steps: [
        'Project organization',
        'Team collaboration',
        'Version control',
        'Feedback and approvals',
        'Project delivery'
      ],
      videoUrl: 'https://example.com/project-management',
      relatedGuides: ['team-collaboration', 'version-control']
    },
    {
      title: 'Export and Deployment',
      description: 'Export your designs in various formats and deploy to different platforms',
      level: 'intermediate',
      duration: '14 min read',
      category: 'workflow',
      icon: Rocket,
      steps: [
        'Format selection',
        'Code optimization',
        'Platform deployment',
        'CDN configuration',
        'Performance monitoring'
      ],
      videoUrl: 'https://example.com/export-deployment',
      relatedGuides: ['code-generation', 'performance-optimization']
    },
    {
      title: 'Analytics and Performance',
      description: 'Track design performance and user engagement with built-in analytics',
      level: 'advanced',
      duration: '22 min read',
      category: 'analytics',
      icon: BarChart3,
      steps: [
        'Setting up analytics',
        'Conversion tracking',
        'A/B testing',
        'Performance metrics',
        'Optimization strategies'
      ],
      videoUrl: 'https://example.com/analytics',
      relatedGuides: ['ab-testing', 'conversion-optimization']
    },
    {
      title: 'Team Collaboration',
      description: 'Work effectively with teams using DesignOS collaboration features',
      level: 'intermediate',
      duration: '18 min read',
      category: 'workflow',
      icon: Users,
      steps: [
        'Team setup and roles',
        'Real-time collaboration',
        'Comment and feedback',
        'Approval workflows',
        'Communication tools'
      ],
      videoUrl: 'https://example.com/team-collaboration',
      relatedGuides: ['project-management', 'feedback-systems']
    },
    {
      title: 'Security and Privacy',
      description: 'Understanding DesignOS security features and privacy controls',
      level: 'beginner',
      duration: '8 min read',
      category: 'settings',
      icon: Shield,
      steps: [
        'Account security',
        'Data privacy',
        'Permission management',
        'Compliance features',
        'Best practices'
      ],
      videoUrl: 'https://example.com/security',
      relatedGuides: ['account-settings', 'privacy-controls']
    }
  ]

  const tutorials = [
    {
      title: 'Create a Landing Page in 5 Minutes',
      description: 'Quick tutorial to create a professional landing page using AI',
      duration: '5 min',
      level: 'beginner',
      thumbnail: '/api/placeholder/400/225',
      videoUrl: 'https://example.com/landing-page-tutorial'
    },
    {
      title: 'Design System from Scratch',
      description: 'Build a complete design system using AI design tools',
      duration: '12 min',
      level: 'intermediate',
      thumbnail: '/api/placeholder/400/225',
      videoUrl: 'https://example.com/design-system-tutorial'
    },
    {
      title: 'Multi-platform Social Campaign',
      description: 'Create consistent designs across all social media platforms',
      duration: '8 min',
      level: 'intermediate',
      thumbnail: '/api/placeholder/400/225',
      videoUrl: 'https://example.com/social-campaign-tutorial'
    },
    {
      title: 'Email Newsletter Template',
      description: 'Design and code a responsive email newsletter template',
      duration: '10 min',
      level: 'advanced',
      thumbnail: '/api/placeholder/400/225',
      videoUrl: 'https://example.com/email-newsletter-tutorial'
    }
  ]

  const filteredGuides = guides.filter(guide => {
    const matchesSearch = guide.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         guide.description.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesLevel = selectedLevel === 'all' || guide.level === selectedLevel
    return matchesSearch && matchesLevel
  })

  const getLevelColor = (level: string) => {
    const levelConfig = guideLevels.find(l => l.id === level)
    return levelConfig?.color || 'bg-gray-600'
  }

  return (
    <div className="min-h-screen bg-[var(--dark)] text-[var(--text)]">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="flex items-center justify-center mb-4">
            <div className="w-16 h-16 bg-gradient-to-br from-[var(--gold)] to-[var(--gold-light)] rounded-2xl flex items-center justify-center mr-4">
              <BookOpen className="w-8 h-8 text-[var(--dark)]" />
            </div>
            <h1 className="text-4xl font-bold text-[var(--gold)]">User Guides</h1>
          </div>
          <p className="text-xl text-[var(--text-muted)] max-w-3xl mx-auto">
            Comprehensive guides and tutorials to help you master DesignOS AI-powered design platform
          </p>
        </div>

        {/* Search and Filter */}
        <div className="flex flex-col md:flex-row gap-4 mb-8">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-[var(--text-muted)] w-4 h-4" />
            <Input
              placeholder="Search guides..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 bg-[var(--dark2)] border-[var(--gold)]/20 text-[var(--text)]"
            />
          </div>
          <div className="flex gap-2 flex-wrap">
            {guideLevels.map((level) => (
              <Button
                key={level.id}
                variant={selectedLevel === level.id ? "default" : "outline"}
                size="sm"
                onClick={() => setSelectedLevel(level.id)}
                className={selectedLevel === level.id ? 
                  "bg-[var(--gold)] text-[var(--dark)]" : 
                  "border-[var(--gold)]/20 text-[var(--text)]"
                }
              >
                {level.name}
              </Button>
            ))}
          </div>
        </div>

        {/* Main Content */}
        <Tabs defaultValue="guides" className="w-full">
          <TabsList className="bg-[var(--dark)] border-[var(--gold)]/20 mb-8">
            <TabsTrigger value="guides" className="data-[state=active]:bg-[var(--gold)] data-[state=active]:text-[var(--dark)]">
              <FileText className="w-4 h-4 mr-2" />
              Written Guides
            </TabsTrigger>
            <TabsTrigger value="tutorials" className="data-[state=active]:bg-[var(--gold)] data-[state=active]:text-[var(--dark)]">
              <Video className="w-4 h-4 mr-2" />
              Video Tutorials
            </TabsTrigger>
            <TabsTrigger value="quick" className="data-[state=active]:bg-[var(--gold)] data-[state=active]:text-[var(--dark)]">
              <Zap className="w-4 h-4 mr-2" />
              Quick Start
            </TabsTrigger>
          </TabsList>

          {/* Written Guides */}
          <TabsContent value="guides">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {filteredGuides.map((guide) => (
                <Card key={guide.title} className="bg-[var(--dark2)] border-[var(--gold)]/20 hover:border-[var(--gold)]/40 transition-colors">
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div className="flex items-center">
                        <div className="w-10 h-10 bg-gradient-to-br from-[var(--gold)]/20 to-[var(--gold-light)]/20 rounded-lg flex items-center justify-center mr-3">
                          <guide.icon className="w-5 h-5 text-[var(--gold)]" />
                        </div>
                        <div>
                          <CardTitle className="text-[var(--gold)] text-lg">{guide.title}</CardTitle>
                          <div className="flex items-center gap-2 mt-1">
                            <Badge className={`${getLevelColor(guide.level)} text-white text-xs`}>
                              {guide.level}
                            </Badge>
                            <div className="flex items-center text-[var(--text-muted)] text-xs">
                              <Clock className="w-3 h-3 mr-1" />
                              {guide.duration}
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                    <CardDescription className="text-[var(--text-muted)]">
                      {guide.description}
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="mb-4">
                      <h4 className="font-semibold text-[var(--gold)] mb-2">What you'll learn:</h4>
                      <ul className="text-sm text-[var(--text)] space-y-1">
                        {guide.steps.slice(0, 3).map((step, index) => (
                          <li key={index} className="flex items-center">
                            <ChevronRight className="w-3 h-3 mr-2 text-[var(--gold)]" />
                            {step}
                          </li>
                        ))}
                        {guide.steps.length > 3 && (
                          <li className="text-[var(--text-muted)]">
                            +{guide.steps.length - 3} more steps
                          </li>
                        )}
                      </ul>
                    </div>
                    <div className="flex gap-2">
                      <Button className="bg-[var(--gold)] text-[var(--dark)] flex-1">
                        <FileText className="w-4 h-4 mr-2" />
                        Read Guide
                      </Button>
                      {guide.videoUrl && (
                        <Button variant="outline" className="border-[var(--gold)]/20 text-[var(--gold)]">
                          <PlayCircle className="w-4 h-4" />
                        </Button>
                      )}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          {/* Video Tutorials */}
          <TabsContent value="tutorials">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {tutorials.map((tutorial) => (
                <Card key={tutorial.title} className="bg-[var(--dark2)] border-[var(--gold)]/20 overflow-hidden group hover:border-[var(--gold)]/40 transition-colors">
                  <div className="relative">
                    <div className="aspect-video bg-[var(--dark)] flex items-center justify-center">
                      <Video className="w-12 h-12 text-[var(--text-muted)]" />
                    </div>
                    <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                      <Button className="bg-[var(--gold)] text-[var(--dark)]">
                        <PlayCircle className="w-5 h-5 mr-2" />
                        Play
                      </Button>
                    </div>
                    <div className="absolute top-2 right-2">
                      <Badge className={`${getLevelColor(tutorial.level)} text-white text-xs`}>
                        {tutorial.level}
                      </Badge>
                    </div>
                    <div className="absolute bottom-2 left-2">
                      <div className="flex items-center text-white text-xs bg-black/60 rounded px-2 py-1">
                        <Clock className="w-3 h-3 mr-1" />
                        {tutorial.duration}
                      </div>
                    </div>
                  </div>
                  <CardContent className="p-4">
                    <h3 className="font-semibold text-[var(--gold)] mb-2">{tutorial.title}</h3>
                    <p className="text-sm text-[var(--text-muted)] mb-3">{tutorial.description}</p>
                    <Button variant="outline" className="w-full border-[var(--gold)]/20 text-[var(--gold)]">
                      <PlayCircle className="w-4 h-4 mr-2" />
                      Watch Tutorial
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          {/* Quick Start */}
          <TabsContent value="quick">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              <Card className="bg-[var(--dark2)] border-[var(--gold)]/20">
                <CardHeader>
                  <CardTitle className="text-[var(--gold)] flex items-center">
                    <Rocket className="w-5 h-5 mr-2" />
                    Quick Start Guide
                  </CardTitle>
                  <CardDescription className="text-[var(--text-muted)]">
                    Get up and running with DesignOS in under 10 minutes
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {[
                      { step: 1, title: 'Sign Up', description: 'Create your free DesignOS account' },
                      { step: 2, title: 'Choose Template', description: 'Select from our template library' },
                      { step: 3, title: 'Customize with AI', description: 'Use AI to personalize your design' },
                      { step: 4, title: 'Export & Deploy', description: 'Download your design or deploy directly' }
                    ].map((item) => (
                      <div key={item.step} className="flex items-start space-x-3">
                        <div className="w-8 h-8 bg-[var(--gold)] text-[var(--dark)] rounded-full flex items-center justify-center font-semibold text-sm">
                          {item.step}
                        </div>
                        <div>
                          <h4 className="font-semibold text-[var(--gold)]">{item.title}</h4>
                          <p className="text-sm text-[var(--text-muted)]">{item.description}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                  <Button className="w-full mt-6 bg-[var(--gold)] text-[var(--dark)]">
                    Start Now
                  </Button>
                </CardContent>
              </Card>

              <Card className="bg-[var(--dark2)] border-[var(--gold)]/20">
                <CardHeader>
                  <CardTitle className="text-[var(--gold)] flex items-center">
                    <HelpCircle className="w-5 h-5 mr-2" />
                    Need Help?
                  </CardTitle>
                  <CardDescription className="text-[var(--text-muted)]">
                    Common questions and support resources
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="p-3 bg-[var(--dark)] rounded-lg">
                      <h4 className="font-semibold text-[var(--gold)] mb-1">How do I get started?</h4>
                      <p className="text-sm text-[var(--text-muted)]">
                        Check out our getting started guide or watch the quick start video tutorial.
                      </p>
                    </div>
                    <div className="p-3 bg-[var(--dark)] rounded-lg">
                      <h4 className="font-semibold text-[var(--gold)] mb-1">Is there a free trial?</h4>
                      <p className="text-sm text-[var(--text-muted)]">
                        Yes! You can start with our free plan which includes 50 AI generations per month.
                      </p>
                    </div>
                    <div className="p-3 bg-[var(--dark)] rounded-lg">
                      <h4 className="font-semibold text-[var(--gold)] mb-1">Can I export my designs?</h4>
                      <p className="text-sm text-[var(--text-muted)]">
                        Absolutely! Export to HTML, React, Vue, or deploy directly to platforms.
                      </p>
                    </div>
                  </div>
                  <div className="flex gap-2 mt-6">
                    <Button variant="outline" className="flex-1 border-[var(--gold)]/20 text-[var(--gold)]">
                      <HelpCircle className="w-4 h-4 mr-2" />
                      Help Center
                    </Button>
                    <Button variant="outline" className="flex-1 border-[var(--gold)]/20 text-[var(--gold)]">
                      <Users className="w-4 h-4 mr-2" />
                      Community
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}

export default UserGuides

