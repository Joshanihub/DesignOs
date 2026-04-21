'use client'

import React, { useState, useCallback, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useScreenReader } from '@/hooks/use-accessibility'
import { Navigation } from '@/components/navigation'
import { SkipLink } from '@/components/accessibility/skip-link'

interface DocumentationSection {
  id: string
  title: string
  description: string
  content: string
  category: 'getting-started' | 'user-guide' | 'developer-api' | 'tutorials' | 'troubleshooting' | 'faq'
  difficulty: 'beginner' | 'intermediate' | 'advanced'
  estimatedReadTime: number // minutes
  lastUpdated: Date
  tags: string[]
  relatedSections: string[]
  codeExamples: Array<{
    language: string
    code: string
    description: string
  }>
  images: string[]
  videos: string[]
}

interface SupportTicket {
  id: string
  title: string
  description: string
  category: 'bug' | 'feature' | 'question' | 'account' | 'billing' | 'technical'
  priority: 'low' | 'medium' | 'high' | 'urgent'
  status: 'open' | 'in-progress' | 'resolved' | 'closed'
  user_id: string
  userName: string
  userEmail: string
  assignedTo?: string
  createdat: Date
  updatedat: Date
  responses: Array<{
    id: string
    user_id: string
    userName: string
    content: string
    createdat: Date
    isInternal: boolean
  }>
  attachments: string[]
}

interface KnowledgeBaseArticle {
  id: string
  title: string
  content: string
  category: string
  tags: string[]
  views: number
  helpful: number
  notHelpful: number
  lastUpdated: Date
  relatedArticles: string[]
}

interface DocumentationAndSupportProps {
  enableDocumentation?: boolean
  enableSupport?: boolean
  enableKnowledgeBase?: boolean
  enableCommunity?: boolean
}

export default function DocumentationAndSupport({
  enableDocumentation = true,
  enableSupport = true,
  enableKnowledgeBase = true,
  enableCommunity = true
}: DocumentationAndSupportProps) {
  const [activeTab, setActiveTab] = useState<'documentation' | 'support' | 'knowledge-base' | 'community'>('documentation')
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedCategory, setSelectedCategory] = useState<string>('all')
  const [selectedDifficulty, setSelectedDifficulty] = useState<string>('all')
  const [showSearchResults, setShowSearchResults] = useState(false)
  
  const { announce } = useScreenReader()

  const [documentationSections, setDocumentationSections] = useState<DocumentationSection[]>([
    {
      id: 'getting-started-intro',
      title: 'Introduction to DesignOS',
      description: 'Learn the basics of DesignOS and get started with your first design project',
      content: `
# Introduction to DesignOS

DesignOS is a comprehensive AI-powered design platform that combines cutting-edge technology with intuitive design tools. Whether you're a beginner or a professional designer, DesignOS provides everything you need to create stunning designs efficiently.

## Key Features

- **AI-Powered Design**: Generate designs using advanced AI algorithms
- **Animation Studio**: Create professional animations with timeline controls
- **3D Workspace**: Design in three-dimensional space
- **Multi-Screen Generation**: Create responsive designs for all devices
- **Voice Commands**: Control the interface using voice commands
- **Collaboration Tools**: Work together with your team in real-time

## Getting Started

1. **Create an Account**: Sign up for a free account to get started
2. **Explore the Dashboard**: Familiarize yourself with the main interface
3. **Try the AI Generator**: Create your first AI-powered design
4. **Explore Advanced Features**: Discover animation, 3D, and collaboration tools

## System Requirements

- Modern web browser (Chrome, Firefox, Safari, Edge)
- Stable internet connection
- Minimum 4GB RAM recommended
- WebGL support for 3D features

## Next Steps

- Read the User Guide for detailed instructions
- Check out our video tutorials
- Join the community forum for support
      `,
      category: 'getting-started',
      difficulty: 'beginner',
      estimatedReadTime: 5,
      lastUpdated: new Date('2024-06-01'),
      tags: ['introduction', 'basics', 'overview'],
      relatedSections: ['user-guide-dashboard', 'getting-started-account'],
      codeExamples: [],
      images: ['/docs/introduction-dashboard.png', '/docs/features-overview.png'],
      videos: ['/docs/intro-video.mp4']
    },
    {
      id: 'user-guide-dashboard',
      title: 'Dashboard Overview',
      description: 'Complete guide to using the DesignOS dashboard and its features',
      content: `
# Dashboard Overview

The DesignOS dashboard is your central hub for all design activities. It provides quick access to all tools, recent projects, and collaboration features.

## Dashboard Layout

### Main Navigation
- **Home**: Return to the main dashboard
- **AI Generator**: Access AI-powered design tools
- **Animation Studio**: Open the animation workspace
- **3D Workspace**: Access 3D design tools
- **Projects**: View and manage your projects
- **Settings**: Configure your account and preferences

### Project Cards
Each project card displays:
- Project thumbnail
- Project name and description
- Last modified date
- Collaboration status
- Quick actions (edit, share, delete)

### Quick Actions Bar
- **New Project**: Create a new design project
- **Import**: Import existing designs
- **Templates**: Browse design templates
- **Recent**: View recently accessed projects

## Customizing Your Dashboard

### Personalization Options
- **Theme**: Choose between light and dark themes
- **Layout**: Arrange project cards and widgets
- **Widgets**: Add/remove dashboard widgets
- **Shortcuts**: Create custom keyboard shortcuts

### Collaboration Features
- **Team Activity**: View recent team actions
- **Shared Projects**: Access team projects
- **Comments**: Respond to team comments
- **Notifications**: Manage project notifications

## Dashboard Shortcuts

| Shortcut | Action |
|----------|--------|
| Ctrl + N | New Project |
| Ctrl + O | Open Project |
| Ctrl + S | Save Project |
| Ctrl + Z | Undo |
| Ctrl + Y | Redo |
| Ctrl + , | Settings |

## Tips and Tricks

1. **Use the search bar** to quickly find projects
2. **Pin frequently used projects** to the top
3. **Use keyboard shortcuts** for faster navigation
4. **Customize your layout** for better workflow
5. **Enable notifications** to stay updated
      `,
      category: 'user-guide',
      difficulty: 'beginner',
      estimatedReadTime: 8,
      lastUpdated: new Date('2024-06-02'),
      tags: ['dashboard', 'navigation', 'interface'],
      relatedSections: ['getting-started-intro', 'user-guide-projects'],
      codeExamples: [
        {
          language: 'javascript',
          code: `// Dashboard API Example
const dashboard = await designOS.getDashboard();
const recentProjects = dashboard.getRecentProjects();
const createProject = dashboard.createProject({
  name: 'My New Project',
  template: 'blank'
});`,
          description: 'Example of using the dashboard API'
        }
      ],
      images: ['/docs/dashboard-layout.png', '/docs/project-cards.png'],
      videos: ['/docs/dashboard-tour.mp4']
    },
    {
      id: 'developer-api-introduction',
      title: 'API Introduction',
      description: 'Get started with the DesignOS developer API and integration',
      content: `
# Developer API Introduction

The DesignOS API provides programmatic access to all design platform features, allowing developers to integrate DesignOS into their applications and workflows.

## Authentication

### API Keys
To use the API, you'll need an API key from your dashboard:

\`\`\`bash
curl -H "Authorization: Bearer YOUR_API_KEY" \\
     -H "Content-Type: application/json" \\
     https://api.designos.com/v1/projects
\`\`\`

### OAuth 2.0
For applications requiring user authentication:

\`\`\`javascript
const authUrl = 'https://api.designos.com/oauth/authorize';
const params = new URLSearchParams({
  client_id: 'your_client_id',
  redirect_uri: 'https://your-app.com/callback',
  response_type: 'code',
  scope: 'projects.read projects.write'
});
\`\`\`

## API Endpoints

### Projects
- \`GET /v1/projects\` - List all projects
- \`POST /v1/projects\` - Create new project
- \`GET /v1/projects/:id\` - Get project details
- \`PUT /v1/projects/:id\` - Update project
- \`DELETE /v1/projects/:id\` - Delete project

### AI Generation
- \`POST /v1/ai/generate\` - Generate design with AI
- \`GET /v1/ai/models\` - List available AI models
- \`POST /v1/ai/enhance\` - Enhance existing design

### Animations
- \`GET /v1/animations/:id\` - Get animation data
- \`POST /v1/animations/:id/keyframes\` - Add keyframe
- \`PUT /v1/animations/:id/export\` - Export animation

## Rate Limits

- **Free Plan**: 100 requests/hour
- **Pro Plan**: 1,000 requests/hour
- **Enterprise**: 10,000 requests/hour

## SDKs and Libraries

### JavaScript/TypeScript
\`\`\`bash
npm install @designos/sdk
\`\`\`

\`\`\`javascript
import { DesignOS } from '@designos/sdk';

const client = new DesignOS({
  apiKey: 'your-api-key'
});

const projects = await client.projects.list();
\`\`\`

### Python
\`\`\`bash
pip install designos-python
\`\`\`

\`\`\`python
from designos import DesignOS

client = DesignOS(api_key='your-api-key')
projects = client.projects.list()
\`\`\`

## Webhooks

Configure webhooks to receive real-time updates:

\`\`\`json
{
  "url": "https://your-app.com/webhook",
  "events": ["project.created", "project.updated"],
  "secret": "your-webhook-secret"
}
\`\`\`

## Error Handling

\`\`\`javascript
try {
  const project = await client.projects.create(data);
} catch (error) {
  if (error.status === 429) {
    // Rate limit exceeded
    console.log('Rate limit exceeded');
  } else if (error.status === 401) {
    // Unauthorized
    console.log('Invalid API key');
  }
}
\`\`\`

## Best Practices

1. **Use exponential backoff** for rate limit handling
2. **Cache responses** to reduce API calls
3. **Use webhooks** for real-time updates
4. **Implement proper error handling**
5. **Monitor API usage** to avoid limits
      `,
      category: 'developer-api',
      difficulty: 'intermediate',
      estimatedReadTime: 12,
      lastUpdated: new Date('2024-06-03'),
      tags: ['api', 'development', 'integration'],
      relatedSections: ['developer-api-examples', 'developer-api-webhooks'],
      codeExamples: [
        {
          language: 'javascript',
          code: `// API Client Setup
import { DesignOS } from '@designos/sdk';

const client = new DesignOS({
  apiKey: process.env.DESIGNOS_API_KEY,
  baseUrl: 'https://api.designos.com'
});

// Create Project
const project = await client.projects.create({
  name: 'API Test Project',
  type: 'design',
  settings: {
    width: 1920,
    height: 1080,
    dpi: 72
  }
});

console.log('Project created:', project.id);`,
          description: 'Setting up the API client and creating a project'
        },
        {
          language: 'python',
          code: `# Python API Example
from designos import DesignOS
import asyncio

async def create_design():
    client = DesignOS(api_key='your-api-key')
    
    # Generate AI design
    design = await client.ai.generate({
        prompt: 'Modern website homepage',
        style: 'minimalist',
        colors: ['#3b82f6', '#1e40af']
    })
    
    print(f"Design generated: {design.id}")
    return design

# Run the function
asyncio.run(create_design())`,
          description: 'Python example for AI generation'
        }
      ],
      images: ['/docs/api-dashboard.png', '/docs/webhook-setup.png'],
      videos: ['/docs/api-introduction.mp4']
    }
  ])

  const [supportTickets, setSupportTickets] = useState<SupportTicket[]>([
    {
      id: 'ticket-1',
      title: 'AI Generator Not Working',
      description: 'The AI generator is not responding when I try to create a new design. I get an error message saying "Service temporarily unavailable".',
      category: 'technical',
      priority: 'high',
      status: 'in-progress',
      user_id: 'user-123',
      userName: 'John Doe',
      userEmail: 'john@example.com',
      assignedTo: 'support-456',
      createdat: new Date('2024-06-01T10:30:00'),
      updatedat: new Date('2024-06-01T14:20:00'),
      responses: [
        {
          id: 'resp-1',
          user_id: 'support-456',
          userName: 'Support Agent',
          content: 'Thank you for reporting this issue. Our team is investigating the AI generator service. We\'ll update you as soon as we have more information.',
          createdat: new Date('2024-06-01T11:00:00'),
          isInternal: false
        },
        {
          id: 'resp-2',
          user_id: 'support-456',
          userName: 'Support Agent',
          content: 'We\'ve identified the issue and are working on a fix. Expected resolution time is 2-3 hours.',
          createdat: new Date('2024-06-01T14:20:00'),
          isInternal: false
        }
      ],
      attachments: ['/error-screenshot.png']
    },
    {
      id: 'ticket-2',
      title: 'Feature Request: Dark Mode for Mobile',
      description: 'Please add dark mode support for the mobile app. The current bright interface is hard to use at night.',
      category: 'feature',
      priority: 'medium',
      status: 'open',
      user_id: 'user-789',
      userName: 'Jane Smith',
      userEmail: 'jane@example.com',
      createdat: new Date('2024-06-02T09:15:00'),
      updatedat: new Date('2024-06-02T09:15:00'),
      responses: [],
      attachments: []
    }
  ])

  const [knowledgeBase, setKnowledgeBase] = useState<KnowledgeBaseArticle[]>([
    {
      id: 'kb-1',
      title: 'How to Reset Your Password',
      content: `
# How to Reset Your Password

If you've forgotten your password, you can easily reset it using the following steps:

## Steps to Reset Password

1. Go to the login page
2. Click on "Forgot Password?"
3. Enter your email address
4. Check your email for the reset link
5. Click the link and create a new password
6. Log in with your new password

## Troubleshooting

**Didn't receive the email?**
- Check your spam folder
- Make sure you entered the correct email
- Wait up to 10 minutes for delivery

**Link expired?**
- Password reset links expire after 24 hours
- Request a new reset link if needed

**Still having issues?**
- Contact support for assistance
- Try clearing your browser cache
      `,
      category: 'Account',
      tags: ['password', 'login', 'account'],
      views: 1234,
      helpful: 89,
      notHelpful: 12,
      lastUpdated: new Date('2024-06-01'),
      relatedArticles: ['kb-2', 'kb-3']
    },
    {
      id: 'kb-2',
      title: 'Common AI Generator Issues',
      content: `
# Common AI Generator Issues

## Issue: Generation Takes Too Long

**Possible Causes:**
- High server load
- Complex design request
- Large image dimensions

**Solutions:**
- Try again in a few minutes
- Simplify your prompt
- Reduce image size
- Upgrade to Pro plan for priority processing

## Issue: Poor Quality Results

**Possible Causes:**
- Vague or unclear prompt
- Conflicting instructions
- Low-quality reference images

**Solutions:**
- Be specific in your prompt
- Use clear, descriptive language
- Provide high-quality reference images
- Try different AI models

## Issue: "Service Unavailable" Error

**Possible Causes:**
- Scheduled maintenance
- Temporary server issues
- API rate limits

**Solutions:**
- Check our status page
- Wait a few minutes and try again
- Upgrade your plan for higher limits
      `,
      category: 'Technical',
      tags: ['ai', 'generator', 'issues'],
      views: 2345,
      helpful: 156,
      notHelpful: 23,
      lastUpdated: new Date('2024-06-02'),
      relatedArticles: ['kb-1', 'kb-4']
    }
  ])

  // Filter documentation based on search and filters
  const filteredDocumentation = documentationSections.filter(section => {
    const matchesSearch = searchQuery === '' || 
      section.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      section.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      section.tags.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase()))
    
    const matchesCategory = selectedCategory === 'all' || section.category === selectedCategory
    const matchesDifficulty = selectedDifficulty === 'all' || section.difficulty === selectedDifficulty
    
    return matchesSearch && matchesCategory && matchesDifficulty
  })

  // Search functionality
  const handleSearch = useCallback((query: string) => {
    setSearchQuery(query)
    setShowSearchResults(query.length > 0)
    announce(`Searching for: ${query}`)
  }, [announce])

  // Format date
  const formatDate = useCallback((date: Date) => {
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    })
  }, [])

  // Format read time
  const formatReadTime = useCallback((minutes: number) => {
    return minutes === 1 ? '1 min read' : `${minutes} min read`
  }, [])

  return (
    <div className="pt-24 min-h-screen bg-[var(--dark)] text-[var(--text)]">
      <SkipLink />
      <Navigation />
      {/* Header */}
      <div className="bg-[var(--dark2)] border-b border-[var(--border)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div>
              <h1 className="text-xl font-semibold text-[var(--text)]">
                Documentation & Support
              </h1>
              <p className="text-sm text-[var(--text-muted)]">
                Comprehensive guides, API documentation, and support resources
              </p>
            </div>

            <div className="flex items-center space-x-4">
              <div className="relative">
                <input
                  type="text"
                  placeholder="Search documentation..."
                  value={searchQuery}
                  onChange={(e) => handleSearch(e.target.value)}
                  className="w-64 px-4 py-2 border border-[var(--border)] rounded-md focus:outline-none focus:ring-2 focus:ring-[var(--gold)] bg-[var(--mid)] text-[var(--text)] placeholder-[var(--text-muted)]"
                />
                {showSearchResults && (
                  <div className="absolute top-full mt-1 w-full bg-[var(--dark2)] border border-[var(--border)] rounded-md shadow-lg z-10">
                    {filteredDocumentation.length > 0 ? (
                      <div className="max-h-64 overflow-y-auto">
                        {filteredDocumentation.slice(0, 5).map(section => (
                          <div
                            key={section.id}
                            className="p-3 hover:bg-[var(--mid)] cursor-pointer border-b border-[var(--border)] last:border-b-0"
                          >
                            <div className="text-sm font-medium text-[var(--text)]">
                              {section.title}
                            </div>
                            <div className="text-xs text-[var(--text-muted)]">
                              {section.category} • {formatReadTime(section.estimatedReadTime)}
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="p-3 text-sm text-[var(--text-muted)]">
                        No results found
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Tab Navigation */}
      <div className="bg-[var(--dark2)] border-b border-[var(--border)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex space-x-8" role="tablist" aria-label="Documentation Tabs">
            {[
              { id: 'documentation', name: 'Documentation', icon: '📚' },
              { id: 'support', name: 'Support', icon: '💬' },
              { id: 'knowledge-base', name: 'Knowledge Base', icon: '🧠' },
              { id: 'community', name: 'Community', icon: '👥' }
            ].map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`py-4 px-1 border-b-2 font-medium text-sm transition-colors ${
                  activeTab === tab.id
                    ? 'border-[var(--gold)] text-[var(--gold)]'
                    : 'border-transparent text-[var(--text-muted)] hover:text-[var(--text)] hover:border-[var(--border)]'
                }`}
                aria-current={activeTab === tab.id ? 'page' : undefined}
              >
                <span className="mr-2">{tab.icon}</span>
                {tab.name}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Tab Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.2 }}
          >
            {activeTab === 'documentation' && enableDocumentation && (
              <div className="space-y-6">
                {/* Filters */}
                <div className="bg-[var(--dark2)] rounded-lg border border-[var(--border)] p-4">
                  <div className="flex items-center space-x-4">
                    <div>
                      <label className="block text-sm font-medium text-[var(--text)] mb-1">
                        Category
                      </label>
                      <select
                        value={selectedCategory}
                        onChange={(e) => setSelectedCategory(e.target.value)}
                        className="px-3 py-2 border border-[var(--border)] rounded-md focus:outline-none focus:ring-2 focus:ring-[var(--gold)] bg-[var(--mid)] text-[var(--text)]"
                      >
                        <option value="all">All Categories</option>
                        <option value="getting-started">Getting Started</option>
                        <option value="user-guide">User Guide</option>
                        <option value="developer-api">Developer API</option>
                        <option value="tutorials">Tutorials</option>
                        <option value="troubleshooting">Troubleshooting</option>
                        <option value="faq">FAQ</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-[var(--text)] mb-1">
                        Difficulty
                      </label>
                      <select
                        value={selectedDifficulty}
                        onChange={(e) => setSelectedDifficulty(e.target.value)}
                        className="px-3 py-2 border border-[var(--border)] rounded-md focus:outline-none focus:ring-2 focus:ring-[var(--gold)] bg-[var(--mid)] text-[var(--text)]"
                      >
                        <option value="all">All Levels</option>
                        <option value="beginner">Beginner</option>
                        <option value="intermediate">Intermediate</option>
                        <option value="advanced">Advanced</option>
                      </select>
                    </div>
                  </div>
                </div>

                {/* Documentation Sections */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {filteredDocumentation.map(section => (
                    <div key={section.id} className="bg-[var(--dark2)] rounded-lg border border-[var(--border)] hover:border-[var(--gold)] transition-colors">
                      <div className="p-6">
                        <div className="flex items-center justify-between mb-4">
                          <span className={`px-2 py-1 text-xs rounded font-medium ${
                             section.difficulty === 'beginner' ? 'bg-emerald-950/30 text-emerald-400' :
                             section.difficulty === 'intermediate' ? 'bg-[var(--gold)]/10 text-[var(--gold)]' :
                             'bg-rose-950/30 text-rose-400'
                           }`}>
                            {section.difficulty}
                          </span>
                          <span className="text-xs text-[var(--text-muted)]">
                            {formatReadTime(section.estimatedReadTime)}
                          </span>
                        </div>

                        <h3 className="text-lg font-semibold text-[var(--text)] mb-2">
                          {section.title}
                        </h3>

                        <p className="text-sm text-[var(--text-muted)] mb-4">
                          {section.description}
                        </p>

                        <div className="flex flex-wrap gap-2 mb-4">
                          {section.tags.map(tag => (
                            <span key={tag} className="px-2 py-1 bg-[var(--mid)] text-xs text-[var(--text-muted)] rounded">
                              {tag}
                            </span>
                          ))}
                        </div>

                        <div className="flex items-center justify-between">
                          <span className="text-xs text-[var(--text-muted)]">
                            Updated {formatDate(section.lastUpdated)}
                          </span>
                          <button className="px-3 py-1 bg-[var(--gold)] text-[var(--dark)] rounded text-sm hover:bg-[var(--gold-light)]">
                            Read More
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {activeTab === 'support' && enableSupport && (
              <div className="space-y-6">
                {/* Support Tickets */}
                <div className="bg-[var(--dark2)] rounded-lg border border-[var(--border)] p-6">
                  <div className="flex items-center justify-between mb-6">
                    <h2 className="text-lg font-semibold text-[var(--text)]">
                      Support Tickets
                    </h2>
                    
                    <button className="px-4 py-2 bg-[var(--gold)] text-[var(--dark)] rounded-md hover:bg-[var(--gold-light)] font-medium">
                      Create Ticket
                    </button>
                  </div>

                  <div className="space-y-4">
                    {supportTickets.map(ticket => (
                      <div key={ticket.id} className="border border-[var(--border)] rounded-lg p-4">
                        <div className="flex items-center justify-between mb-2">
                          <div>
                            <h3 className="text-md font-medium text-[var(--text)]">
                              {ticket.title}
                            </h3>
                            <div className="flex items-center space-x-4 text-sm text-[var(--text-muted)]">
                              <span>{ticket.userName}</span>
                              <span>{ticket.userEmail}</span>
                              <span>{formatDate(ticket.createdat)}</span>
                            </div>
                          </div>
                          
                          <div className="flex items-center space-x-2">
                             <span className={`px-2 py-1 text-xs rounded font-medium ${
                               ticket.priority === 'urgent' ? 'bg-rose-950/30 text-rose-400' :
                               ticket.priority === 'high' ? 'bg-orange-950/30 text-orange-400' :
                               ticket.priority === 'medium' ? 'bg-[var(--gold)]/10 text-[var(--gold)]' :
                               'bg-[var(--mid)] text-[var(--text-muted)]'
                             }`}>
                               {ticket.priority}
                             </span>
                             
                             <span className={`px-2 py-1 text-xs rounded font-medium ${
                               ticket.status === 'open' ? 'bg-sky-950/30 text-sky-400' :
                               ticket.status === 'in-progress' ? 'bg-[var(--gold)]/10 text-[var(--gold)]' :
                               ticket.status === 'resolved' ? 'bg-emerald-950/30 text-emerald-400' :
                               'bg-[var(--mid)] text-[var(--text-muted)]'
                             }`}>
                               {ticket.status}
                             </span>
                          </div>
                        </div>

                        <p className="text-sm text-[var(--text-muted)] mb-3">
                          {ticket.description}
                        </p>

                        {ticket.responses.length > 0 && (
                          <div className="border-t border-[var(--border)] pt-3">
                            <div className="text-sm text-[var(--text-muted)] mb-2">
                              {ticket.responses.length} responses
                            </div>
                            {ticket.responses.slice(-1).map(response => (
                              <div key={response.id} className="text-sm">
                                <span className="font-medium text-[var(--text)]">
                                  {response.userName}:
                                </span>
                                <span className="text-[var(--text-muted)]">
                                  {response.content}
                                </span>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'knowledge-base' && enableKnowledgeBase && (
              <div className="space-y-6">
                {/* Knowledge Base Articles */}
                <div className="bg-[var(--dark2)] rounded-lg border border-[var(--border)] p-6">
                  <h2 className="text-lg font-semibold text-[var(--text)] mb-6">
                    Knowledge Base
                  </h2>

                  <div className="space-y-4">
                    {knowledgeBase.map(article => (
                      <div key={article.id} className="border border-[var(--border)] rounded-lg p-4">
                        <div className="flex items-center justify-between mb-2">
                          <h3 className="text-md font-medium text-[var(--text)]">
                            {article.title}
                          </h3>
                          
                          <div className="flex items-center space-x-4 text-sm text-[var(--text-muted)]">
                            <span>{article.views} views</span>
                            <span>👍 {article.helpful}</span>
                            <span>👎 {article.notHelpful}</span>
                          </div>
                        </div>

                        <div className="flex items-center space-x-4 text-sm text-[var(--text-muted)] mb-3">
                          <span>{article.category}</span>
                          <span>Updated {formatDate(article.lastUpdated)}</span>
                        </div>

                        <div className="flex flex-wrap gap-2 mb-3">
                          {article.tags.map(tag => (
                            <span key={tag} className="px-2 py-1 bg-[var(--mid)] text-xs text-[var(--text-muted)] rounded">
                              {tag}
                            </span>
                          ))}
                        </div>

                        <button className="px-3 py-1 bg-[var(--gold)] text-[var(--dark)] rounded text-sm hover:bg-[var(--gold-light)]">
                          Read Article
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'community' && enableCommunity && (
              <div className="space-y-6">
                {/* Community Forum */}
                <div className="bg-[var(--dark2)] rounded-lg border border-[var(--border)] p-6">
                  <h2 className="text-lg font-semibold text-[var(--text)] mb-6">
                    Community Forum
                  </h2>

                  <div className="text-center py-12">
                    <div className="text-4xl mb-4">👥</div>
                    <h3 className="text-lg font-medium text-[var(--text)] mb-2">
                      Join Our Community
                    </h3>
                    <p className="text-[var(--text-muted)] mb-6">
                      Connect with other DesignOS users, share your work, and get help from the community.
                    </p>
                    
                    <div className="space-y-4">
                      <button className="px-6 py-2 bg-[var(--gold)] text-[var(--dark)] rounded-md hover:bg-[var(--gold-light)] font-medium">
                        Join Forum
                      </button>
                      
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-8">
                        <div className="text-center">
                          <div className="text-2xl mb-2">💬</div>
                          <h4 className="font-medium text-[var(--text)] mb-1">
                            Discussions
                          </h4>
                          <p className="text-sm text-[var(--text-muted)]">
                            Ask questions and share ideas
                          </p>
                        </div>
                        
                        <div className="text-center">
                          <div className="text-2xl mb-2">🎨</div>
                          <h4 className="font-medium text-[var(--text)] mb-1">
                            Show & Tell
                          </h4>
                          <p className="text-sm text-[var(--text-muted)]">
                            Share your designs and get feedback
                          </p>
                        </div>
                        
                        <div className="text-center">
                          <div className="text-2xl mb-2">🤝</div>
                          <h4 className="font-medium text-[var(--text)] mb-1">
                            Collaboration
                          </h4>
                          <p className="text-sm text-[var(--text-muted)]">
                            Find collaborators for your projects
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Accessibility Announcements */}
      <div className="sr-only" role="status" aria-live="polite">
        {activeTab === 'documentation' && 'Documentation loaded'}
        {activeTab === 'support' && 'Support tickets loaded'}
        {activeTab === 'knowledge-base' && 'Knowledge base loaded'}
        {activeTab === 'community' && 'Community forum loaded'}
      </div>
    </div>
  )
}

