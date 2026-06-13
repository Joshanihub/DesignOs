'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { SkipLink } from '@/components/accessibility/skip-link'
import { useScreenReader } from '@/hooks/use-accessibility'
import { Navigation } from '@/components/navigation'
import { Footer } from '@/components/footer'
import { 
  Calendar, 
  User, 
  Clock, 
  Heart, 
  MessageSquare, 
  Search,
  Filter,
  ChevronRight,
  ArrowRight,
  PenTool,
  Palette,
  Zap,
  TrendingUp,
  BookOpen,
  Share2,
  Bookmark,
  Eye
} from 'lucide-react'

const blogCategories = [
  { id: 'all', name: 'All Posts', icon: BookOpen },
  { id: 'design-trends', name: 'Design Trends', icon: TrendingUp },
  { id: 'tutorials', name: 'Tutorials', icon: PenTool },
  { id: 'ai-insights', name: 'AI Insights', icon: Zap },
  { id: 'case-studies', name: 'Case Studies', icon: Palette },
  { id: 'company', name: 'Company', icon: User }
]

const blogPosts = [
  {
    id: 'future-of-ai-design',
    title: 'The Future of AI-Powered Design: What to Expect in 2025',
    excerpt: 'Explore the cutting-edge developments in AI design technology and how they\'re reshaping the creative industry. From generative models to collaborative workflows, discover what\'s next.',
    content: `# The Future of AI-Powered Design: What to Expect in 2025

The world of design is undergoing a revolutionary transformation, driven by artificial intelligence. As we look toward 2025, several key trends are emerging that will reshape how designers work and create.

## The Rise of Generative Design

AI is no longer just assisting designers—it\'s becoming a creative partner. Recent advances in large language models and diffusion models have enabled:

- **Real-time collaboration** between human designers and AI systems
- **Context-aware generation** that understands brand guidelines and project requirements
- **Multi-modal design** combining text, images, and 3D elements seamlessly

## Enhanced Creative Workflows

The traditional design workflow is evolving into something more fluid and intuitive:

### 1. Prompt-First Design
Instead of starting with blank canvases, designers now begin with detailed prompts that generate initial concepts, which are then refined and perfected.

### 2. Iterative AI Refinement
AI systems can now take designer feedback and make intelligent adjustments, understanding context and maintaining brand consistency.

### 3. Automated Asset Generation
From icons to illustrations to 3D models, AI can generate complete asset libraries tailored to specific project needs.

## The Human-AI Partnership

Rather than replacing designers, AI is amplifying their capabilities:

- **Creative Direction**: Humans provide vision and strategic thinking
- **AI Execution**: Rapid prototyping and variation generation
- **Curated Refinement**: Human taste and judgment guide final outcomes

## What This Means for Designers

The designers who thrive in this new landscape will be those who:

1. **Master prompt engineering** - Understanding how to communicate effectively with AI
2. **Develop AI literacy** - Knowing which tools work best for different scenarios
3. **Maintain creative vision** - Using AI as a tool, not a replacement for creativity
4. **Focus on strategy** - Providing the human insight that AI cannot replicate

## Looking Ahead

As we move into 2025, expect to see:

- **More sophisticated AI models** with better understanding of design principles
- **Integrated workflows** where AI tools work seamlessly with existing design software
- **New job roles** that combine design skills with AI expertise
- **Educational shifts** as design schools adapt their curricula

The future of design isn\'t about AI replacing humans—it\'s about humans and AI creating together in ways we\'re only beginning to imagine.

---

*What are your thoughts on the future of AI in design? Share your perspective in the comments below.*`,
    author: {
      name: 'Sarah Chen',
      avatar: '/authors/sarah.jpg',
      bio: 'Lead Designer at DesignOS, exploring the intersection of AI and creativity',
      twitter: '@sarahchen'
    },
    category: 'ai-insights',
    tags: ['AI', 'Future of Design', 'Trends', 'Innovation'],
    publishedAt: new Date('2024-06-15'),
    readTime: 8,
    featured: true,
    coverImage: '/blog/future-ai-design.jpg',
    views: 15420,
    likes: 892,
    comments: 67,
    relatedPosts: ['design-systems-evolution', 'collaborative-workflows']
  },
  {
    id: 'design-systems-evolution',
    title: 'Design Systems in the Age of AI: Evolution or Revolution?',
    excerpt: 'How AI is transforming design systems from static component libraries to dynamic, intelligent ecosystems that adapt and evolve with your product.',
    content: `# Design Systems in the Age of AI: Evolution or Revolution?

Design systems have long been the backbone of consistent digital products. But AI is fundamentally changing what a design system can be—and should be.

## From Static to Dynamic

Traditional design systems are essentially static collections:
- Fixed color palettes
- Pre-defined typography scales
- Static component variants
- Manual documentation

AI-powered design systems are living ecosystems:
- Generative color systems that adapt to context
- Dynamic typography that responds to content
- Intelligent components that self-optimize
- Automated documentation that stays current

## The AI Design System Advantage

### 1. Intelligent Consistency
AI can maintain visual consistency while allowing for contextual variation. A button might subtly change its appearance based on usage context, user behavior, or content type.

### 2. Automated Accessibility
AI systems can automatically ensure accessibility compliance:
- Real-time contrast checking
- Automatic alt text generation
- Dynamic sizing for different devices
- Contextual color adjustments for colorblind users

### 3. Predictive Scaling
As your product grows, AI can predict what new components you\'ll need and generate them automatically, maintaining consistency while accelerating development.

## Implementation Strategies

### Start with Hybrid Approach
Begin by augmenting existing systems with AI capabilities:
- AI-powered color generation within established brand guidelines
- Intelligent spacing systems that adapt to content density
- Automated component variant generation

### Focus on Data
AI design systems thrive on data:
- Usage analytics to inform optimizations
- User feedback to train improvements
- Performance metrics to guide refinements

### Maintain Human Oversight
Critical for brand integrity:
- Human review of AI-generated components
- Brand guideline enforcement
- Quality assurance processes

## Challenges and Considerations

### 1. Brand Consistency
Ensuring AI variations still feel "on-brand" requires careful prompt engineering and constraint setting.

### 2. Performance
AI-generated systems can be more resource-intensive. Optimization is crucial.

### 3. Team Adoption
Designers need training and new workflows to effectively use AI-enhanced systems.

## The Future Landscape

Looking ahead, expect to see:

- **Self-improving systems** that learn from user interactions
- **Cross-platform intelligence** that adapts designs for different contexts
- **Voice and gesture interfaces** integrated into design systems
- **Real-time collaboration** between human designers and AI systems

## Getting Started

If you\'re ready to explore AI-enhanced design systems:

1. **Audit your current system** - Identify pain points and opportunities
2. **Experiment with AI tools** - Start small with color or typography generation
3. **Measure impact** - Track efficiency gains and quality improvements
4. **Scale gradually** - Expand AI integration based on proven results

The question isn\'t whether AI will transform design systems—it\'s how quickly we can adapt to harness its potential while maintaining the human touch that makes design great.

---

*How is your organization approaching AI in design systems? Share your experiences and challenges.*`,
    author: {
      name: 'Maya Patel',
      avatar: '/authors/maya.jpg',
      bio: 'UX Design Systems Lead, passionate about scalable design solutions',
      twitter: '@mayapatel'
    },
    category: 'design-trends',
    tags: ['Design Systems', 'AI', 'Scalability', 'UX'],
    publishedAt: new Date('2024-06-10'),
    readTime: 12,
    featured: false,
    coverImage: '/blog/design-systems-ai.jpg',
    views: 8934,
    likes: 567,
    comments: 34,
    relatedPosts: ['future-of-ai-design', 'component-intelligence']
  },
  {
    id: 'collaborative-workflows',
    title: 'Building Better Design Teams: Collaborative Workflows for Remote Teams',
    excerpt: 'Discover proven strategies and tools for effective design collaboration in distributed teams. From async communication to shared design systems.',
    content: `# Building Better Design Teams: Collaborative Workflows for Remote Teams

Remote design collaboration isn\'t just about using the right tools—it\'s about building workflows that amplify team creativity and productivity.

## The Remote Design Challenge

Distributed design teams face unique challenges:
- Time zone coordination
- Communication delays
- Version control complexity
- Maintaining design consistency
- Preserving team culture

## Foundation: Communication Protocols

### 1. Async-First Communication
Establish clear expectations for response times and preferred channels:

- **Urgent**: Slack/Teams mention with 2-hour response SLA
- **Important**: Email with 24-hour response SLA
- **Updates**: Shared channels with no immediate response required
- **Feedback**: Scheduled review sessions with prepared materials

### 2. Documentation Standards
Create living documentation that stays current:

- **Decision logs** with rationale and outcomes
- **Process documentation** with step-by-step workflows
- **Tool guides** with best practices and shortcuts
- **Meeting summaries** with action items and owners

## Technical Infrastructure

### 1. Centralized Design System
Single source of truth for all design assets:
- Component libraries with version control
- Design tokens synchronized across tools
- Documentation integrated with components
- Automated testing for consistency

### 2. Collaborative Design Tools
Choose tools that enhance, rather than hinder, collaboration:

**Real-time Collaboration:**
- Figma for UI design with live cursors
- Miro for brainstorming and workshops
- Notion for documentation and planning

**Version Control:**
- Abstract for design file management
- Git for code-based design systems
- Automated backups and recovery

### 3. Review and Feedback Systems
Structured processes for quality and alignment:

**Design Reviews:**
- Weekly design critique sessions
- Rotating facilitators for diverse perspectives
- Clear frameworks for constructive feedback
- Action item tracking and follow-up

**Feedback Tools:**
- Structured feedback forms
- Video recordings for context
- Annotated screenshots for specific issues
- Voting systems for group decisions

## Workflow Optimization

### 1. Design Sprints
Break large projects into manageable cycles:

**Sprint Planning:**
- Clear objectives and deliverables
- Role assignments and responsibilities
- Timeline with checkpoints and reviews
- Risk assessment and mitigation plans

**Daily Standups:**
- 15-minute async updates via shared channel
- Blockers and support needs
- Progress toward sprint goals
- Cross-team dependency updates

### 2. Handoff Processes
Smooth transitions from design to development:

**Pre-Handoff:**
- Design system compliance checks
- Accessibility validation
- Performance optimization
- Device testing documentation

**Handoff Package:**
- All design assets and specifications
- Interactive prototypes and user flows
- Component documentation
- Implementation guidelines

**Post-Handoff:**
- Implementation review sessions
- Bug triage and prioritization
- Design iteration based on feedback
- Knowledge sharing and documentation

## Team Culture and Connection

### 1. Virtual Watercooler
Create informal connection opportunities:

- **Virtual coffee chats** - Random pairings for non-work conversation
- **Show and tell** - Weekly sharing of personal projects or inspirations
- **Team rituals** - Virtual happy hours, game sessions, or book clubs
- **Recognition programs** - Peer appreciation and achievement celebration

### 2. Learning and Development
Continuous growth as a team:

- **Skill sharing workshops** - Team members teach their expertise
- **External learning budgets** - Conference attendance and course access
- **Mentorship programs** - Senior and junior designer pairing
- **Innovation time** - Dedicated hours for experimentation and exploration

## Measuring Success

### Key Metrics
Track what matters for remote team effectiveness:

**Productivity:**
- Design output and quality
- Project completion rates
- Revision and iteration counts
- Time to market for new features

**Collaboration:**
- Cross-team project involvement
- Feedback quality and timeliness
- Knowledge sharing contributions
- Process improvement suggestions

**Satisfaction:**
- Team engagement surveys
- Retention and turnover rates
- Work-life balance indicators
- Career growth opportunities

### Continuous Improvement

Regular workflow assessment:
- **Quarterly retrospectives** with full team participation
- **Process documentation updates** based on lessons learned
- **Tool evaluation and optimization** based on usage data
- **Training program adjustments** based on skill gaps

## Technology Stack Recommendations

Based on successful remote design teams:

**Core Tools:**
- Figma (design and prototyping)
- Linear (project management)
- Notion (documentation)
- Slack (communication)

**Enhancement Tools:**
- Abstract (version control)
- Maze (user testing)
- Statsig (A/B testing)
- Loom (video communication)

## Implementation Roadmap

### Phase 1: Foundation (Weeks 1-4)
- Establish communication protocols
- Set up core tool stack
- Create documentation standards
- Begin team culture initiatives

### Phase 2: Optimization (Weeks 5-8)
- Implement review processes
- Optimize handoff workflows
- Launch learning programs
- Establish success metrics

### Phase 3: Scale (Weeks 9-12)
- Refine based on feedback
- Expand automation opportunities
- Document best practices
- Plan next quarter improvements

## Common Pitfalls to Avoid

1. **Over-communication** - Too many meetings and notifications
2. **Tool fragmentation** - Using too many disconnected tools
3. **Documentation decay** - Outdated processes and information
4. **Culture neglect** - Focusing only on processes, not people
5. **Rigid processes** - Inability to adapt to changing needs

## The Human Element

Remember that great remote design teams aren\'t just about efficient processes—they\'re about:

- **Psychological safety** for creative risk-taking
- **Trust and autonomy** in decision-making
- **Shared purpose** and vision alignment
- **Individual growth** and career development

The best workflows serve the team, not the other way around. Start with principles, iterate based on reality, and always keep the human experience at the center of your decisions.

---

*What workflows have worked well for your remote design team? Share your insights and learn from others in the comments.*`,
    author: {
      name: 'Alex Rivera',
      avatar: '/authors/alex.jpg',
      bio: 'Design Operations expert, optimizing creative workflows for global teams',
      twitter: '@alexrivera'
    },
    category: 'case-studies',
    tags: ['Collaboration', 'Remote Work', 'Workflows', 'Team Management'],
    publishedAt: new Date('2024-06-05'),
    readTime: 15,
    featured: false,
    coverImage: '/blog/collaborative-workflows.jpg',
    views: 6782,
    likes: 445,
    comments: 28,
    relatedPosts: ['design-systems-evolution', 'future-of-ai-design']
  }
]

const featuredAuthors = [
  {
    name: 'Sarah Chen',
    role: 'Lead Designer at DesignOS',
    avatar: '/authors/sarah.jpg',
    bio: 'Exploring the intersection of AI and creativity, with 10+ years in design leadership.',
    postCount: 24,
    specialties: ['AI Design', 'Design Systems', 'Creative Strategy'],
    twitter: '@sarahchen',
    linkedin: 'linkedin.com/in/sarahchen'
  },
  {
    name: 'Maya Patel',
    role: 'UX Design Systems Lead',
    avatar: '/authors/maya.jpg',
    bio: 'Passionate about building scalable design solutions that serve both users and businesses.',
    postCount: 18,
    specialties: ['Design Systems', 'UX Research', 'Accessibility'],
    twitter: '@mayapatel',
    linkedin: 'linkedin.com/in/mayapatel'
  },
  {
    name: 'Alex Rivera',
    role: 'Design Operations Expert',
    avatar: '/authors/alex.jpg',
    bio: 'Optimizing creative workflows for global teams and distributed collaboration.',
    postCount: 15,
    specialties: ['Design Operations', 'Remote Work', 'Process Optimization'],
    twitter: '@alexrivera',
    linkedin: 'linkedin.com/in/alexrivera'
  }
]

export default function BlogPage() {
  const [selectedCategory, setSelectedCategory] = useState('all')
  const [searchQuery, setSearchQuery] = useState('')
  const [filteredPosts, setFilteredPosts] = useState(blogPosts)
  const { announce } = useScreenReader()

  useEffect(() => {
    const filtered = blogPosts.filter(post => {
      const matchesCategory = selectedCategory === 'all' || post.category === selectedCategory
      const matchesSearch = searchQuery === '' || 
        post.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        post.excerpt.toLowerCase().includes(searchQuery.toLowerCase()) ||
        post.tags.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase()))
      
      return matchesCategory && matchesSearch
    })
    
    setFilteredPosts(filtered)
    announce(`Found ${filtered.length} blog posts`)
  }, [selectedCategory, searchQuery, announce])

  const formatDate = (date: Date) => {
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    })
  }

  const formatReadTime = (minutes: number) => {
    return minutes === 1 ? '1 min read' : `${minutes} min read`
  }

  const formatViews = (views: number) => {
    if (views >= 1000000) return `${(views / 1000000).toFixed(1)}M`
    if (views >= 1000) return `${(views / 1000).toFixed(1)}K`
    return views.toString()
  }

  return (
    <div className="pt-20 min-h-screen bg-[var(--dark)] text-[var(--text)]">
      <SkipLink />
      <Navigation />
      
      {/* Screen reader announcements */}
      <div aria-live="polite" aria-atomic="true" className="sr-only">
        {searchQuery && `Searching for: ${searchQuery}`}
      </div>

      {/* Hero Section */}
      <div className="bg-gradient-to-b from-[var(--dark2)] to-[var(--dark)] border-b border-[var(--border)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <div className="text-center">
            <div className="flex items-center justify-center mb-6">
              <PenTool className="w-12 h-12 text-[var(--gold)] mr-4" />
              <h1 className="text-4xl md:text-5xl font-bold text-[var(--text)]">
                Design Blog
              </h1>
            </div>
            <p className="text-xl text-[var(--text-muted)] max-w-3xl mx-auto mb-8">
              Insights, trends, and stories from the forefront of design innovation. Explore AI-powered creativity, design systems, and the future of digital experiences.
            </p>

            {/* Search Bar */}
            <div className="max-w-2xl mx-auto mb-8">
              <div className="relative">
                <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-[var(--text-muted)]" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search blog posts..."
                  className="w-full pl-12 pr-4 py-4 bg-[var(--dark2)] border border-[var(--border)] rounded-xl text-[var(--text)] placeholder-[var(--text-muted)] focus:outline-none focus:ring-2 focus:ring-[var(--gold)] focus:border-transparent"
                  aria-label="Search blog posts"
                />
              </div>
            </div>

            {/* Stats */}
            <div className="flex flex-wrap justify-center gap-8 text-center">
              <div>
                <div className="text-3xl font-bold text-[var(--gold)]">150+</div>
                <div className="text-[var(--text-muted)]">Articles Published</div>
              </div>
              <div>
                <div className="text-3xl font-bold text-[var(--gold)]">50K+</div>
                <div className="text-[var(--text-muted)]">Monthly Readers</div>
              </div>
              <div>
                <div className="text-3xl font-bold text-[var(--gold)]">12</div>
                <div className="text-[var(--text-muted)]">Expert Writers</div>
              </div>
              <div>
                <div className="text-3xl font-bold text-[var(--gold)]">4.8</div>
                <div className="text-[var(--text-muted)]">Average Rating</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Category Filter */}
      <div className="sticky top-0 z-10 bg-[var(--dark)]/95 backdrop-blur-sm border-b border-[var(--border)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center space-x-1 py-4 overflow-x-auto">
            {blogCategories.map((category) => {
              const Icon = category.icon
              return (
                <button
                  key={category.id}
                  onClick={() => setSelectedCategory(category.id)}
                  className={`flex items-center space-x-2 px-4 py-2 rounded-lg font-medium transition-colors whitespace-nowrap ${
                    selectedCategory === category.id
                      ? 'bg-[var(--gold)] text-[var(--dark)] border-0'
                      : 'text-[var(--text-muted)] hover:text-[var(--text)] hover:bg-[var(--mid)] border border-[var(--border)]'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{category.name}</span>
                </button>
              )
            })}
          </div>
        </div>
      </div>

      {/* Blog Posts */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {filteredPosts.length === 0 ? (
          <div className="text-center py-16">
            <PenTool className="w-16 h-16 text-[var(--text-muted)] mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-[var(--text)] mb-2">
              No blog posts found
            </h3>
            <p className="text-[var(--text-muted)]">
              Try adjusting your search or filter criteria.
            </p>
          </div>
        ) : (
          <div className="space-y-12">
            {/* Featured Post */}
            {filteredPosts.filter(post => post.featured).map((post) => (
              <article key={post.id} className="bg-gradient-to-r from-[var(--gold)]/5 to-[var(--gold-light)]/5 rounded-2xl p-8 border border-[var(--gold)]/20">
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                  <div className="lg:col-span-2">
                    <div className="flex items-start space-x-4 mb-4">
                      <div className="w-12 h-12 bg-[var(--gold)]/20 rounded-full" />
                      <div>
                        <div className="flex items-center space-x-2">
                          <h2 className="text-2xl font-bold text-[var(--text)]">
                            {post.title}
                          </h2>
                          <span className="px-2 py-1 bg-[var(--gold)] text-[var(--dark)] text-xs rounded-full">
                            Featured
                          </span>
                        </div>
                        <div className="flex items-center space-x-4 text-sm text-[var(--text-muted)] mt-1">
                          <span>{post.author.name}</span>
                          <span>•</span>
                          <time>{formatDate(post.publishedAt)}</time>
                          <span>•</span>
                          <span>{formatReadTime(post.readTime)}</span>
                        </div>
                      </div>
                    </div>
                    
                    <p className="text-lg text-[var(--text)] mb-6 leading-relaxed">
                      {post.excerpt}
                    </p>
                    
                    <div className="flex flex-wrap gap-2 mb-6">
                      {post.tags.map((tag) => (
                        <span key={tag} className="px-3 py-1 bg-[var(--mid)] text-[var(--text-muted)] text-sm rounded-full">
                          {tag}
                        </span>
                      ))}
                    </div>

                    <Link
                      href={`/blog/${post.id}`}
                      className="inline-flex items-center space-x-2 text-[var(--gold)] hover:text-[var(--gold-light)] font-medium"
                    >
                      <span>Read Full Article</span>
                      <ArrowRight className="w-4 h-4" />
                    </Link>
                  </div>

                  <div className="aspect-video bg-[var(--mid)] rounded-xl overflow-hidden">
                    <div className="w-full h-full bg-gradient-to-br from-[var(--gold)]/20 to-[var(--gold-light)]/10" />
                  </div>
                </div>
              </article>
            ))}

            {/* Regular Posts */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {filteredPosts.filter(post => !post.featured).map((post) => (
                <article key={post.id} className="group">
                  <div className="bg-[var(--mid)]/30 rounded-2xl overflow-hidden border border-[var(--border)] hover:border-[var(--gold)]/50 transition-all h-full">
                    {/* Cover Image */}
                    <div className="aspect-video bg-[var(--dark)] overflow-hidden">
                      <div className="w-full h-full bg-gradient-to-br from-[var(--gold)]/20 to-[var(--gold-light)]/10" />
                    </div>

                    {/* Content */}
                    <div className="p-6">
                      <div className="flex items-center space-x-2 mb-3">
                        <div className="w-8 h-8 bg-[var(--gold)]/20 rounded-full" />
                        <div className="flex-1">
                          <div className="text-sm font-medium text-[var(--text)]">{post.author.name}</div>
                          <div className="text-xs text-[var(--text-muted)]">
                            {formatDate(post.publishedAt)} • {formatReadTime(post.readTime)}
                          </div>
                        </div>
                      </div>

                      <h3 className="text-lg font-semibold text-[var(--text)] mb-3 group-hover:text-[var(--gold)] transition-colors line-clamp-2">
                        {post.title}
                      </h3>
                      
                      <p className="text-[var(--text-muted)] text-sm mb-4 line-clamp-3">
                        {post.excerpt}
                      </p>

                      {/* Stats */}
                      <div className="flex items-center justify-between text-sm text-[var(--text-muted)] mb-4">
                        <div className="flex items-center space-x-4">
                          <div className="flex items-center">
                            <Eye className="w-4 h-4 mr-1" />
                            {formatViews(post.views)}
                          </div>
                          <div className="flex items-center">
                            <Heart className="w-4 h-4 mr-1" />
                            {post.likes}
                          </div>
                          <div className="flex items-center">
                            <MessageSquare className="w-4 h-4 mr-1" />
                            {post.comments}
                          </div>
                        </div>
                      </div>

                      {/* Tags */}
                      <div className="flex flex-wrap gap-2 mb-4">
                        {post.tags.slice(0, 2).map((tag) => (
                          <span key={tag} className="px-2 py-1 bg-[var(--dark)] text-xs text-[var(--text-muted)] rounded">
                            {tag}
                          </span>
                        ))}
                        {post.tags.length > 2 && (
                          <span className="px-2 py-1 bg-[var(--dark)] text-xs text-[var(--text-muted)] rounded">
                            +{post.tags.length - 2}
                          </span>
                        )}
                      </div>

                      {/* Actions */}
                      <div className="flex items-center justify-between">
                        <Link
                          href={`/blog/${post.id}`}
                          className="flex items-center space-x-2 text-[var(--gold)] hover:text-[var(--gold-light)] font-medium text-sm"
                        >
                          <span>Read More</span>
                          <ChevronRight className="w-4 h-4" />
                        </Link>
                        <div className="flex items-center space-x-2">
                          <button className="p-2 text-[var(--text-muted)] hover:text-[var(--text)]">
                            <Bookmark className="w-4 h-4" />
                          </button>
                          <button className="p-2 text-[var(--text-muted)] hover:text-[var(--text)]">
                            <Share2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>
        )}

        {/* Featured Authors */}
        <div className="mt-16">
          <h2 className="text-2xl font-bold text-[var(--text)] mb-8 text-center">
            Meet Our Authors
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {featuredAuthors.map((author) => (
              <div key={author.name} className="text-center">
                <div className="w-20 h-20 bg-[var(--gold)]/20 rounded-full mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-[var(--text)] mb-1">
                  {author.name}
                </h3>
                <p className="text-[var(--text-muted)] text-sm mb-2">
                  {author.role}
                </p>
                <p className="text-[var(--text-muted)] text-sm mb-4 line-clamp-2">
                  {author.bio}
                </p>
                <div className="flex items-center justify-center space-x-4 text-sm text-[var(--text-muted)] mb-4">
                  <div className="flex items-center">
                    <PenTool className="w-4 h-4 mr-1" />
                    {author.postCount}
                  </div>
                  <div className="flex items-center">
                    <User className="w-4 h-4 mr-1" />
                    {author.specialties.length}
                  </div>
                </div>
                <div className="flex flex-wrap justify-center gap-2">
                  {author.specialties.slice(0, 2).map((specialty) => (
                    <span key={specialty} className="px-2 py-1 bg-[var(--mid)] text-xs text-[var(--text-muted)] rounded">
                      {specialty}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Newsletter Signup */}
        <div className="mt-16 text-center bg-gradient-to-r from-[var(--gold)]/10 to-[var(--gold-light)]/10 rounded-2xl p-8 border border-[var(--gold)]/20">
          <h3 className="text-2xl font-bold text-[var(--text)] mb-4">
            Stay Updated
          </h3>
          <p className="text-[var(--text-muted)] mb-6 max-w-2xl mx-auto">
            Get the latest design insights, trends, and tutorials delivered to your inbox every week.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 max-w-md mx-auto">
            <input
              type="email"
              placeholder="Enter your email"
              className="flex-1 px-4 py-3 bg-[var(--mid)] border border-[var(--border)] rounded-lg text-[var(--text)] placeholder-[var(--text-muted)] focus:outline-none focus:ring-2 focus:ring-[var(--gold)] focus:border-transparent"
            />
            <button className="px-6 py-3 bg-[var(--gold)] hover:bg-[var(--gold-light)] text-[var(--dark)] font-medium rounded-lg transition-colors">
              Subscribe
            </button>
          </div>
        </div>
      </div>
      <Footer />
    </div>
  )
}

