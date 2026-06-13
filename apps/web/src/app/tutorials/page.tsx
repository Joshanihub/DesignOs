'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { SkipLink } from '@/components/accessibility/skip-link'
import { useScreenReader } from '@/hooks/use-accessibility'
import { Navigation } from '@/components/navigation'
import { Footer } from '@/components/footer'
import { 
  Play, 
  Clock, 
  Users, 
  Star, 
  BookOpen, 
  Code, 
  Palette, 
  Zap, 
  Filter,
  Search,
  ChevronRight,
  PlayCircle,
  FileText,
  Download,
  Heart,
  MessageSquare,
  TrendingUp,
  Award,
  Target,
  Lightbulb
} from 'lucide-react'

const tutorialCategories = [
  { id: 'all', name: 'All Tutorials', icon: BookOpen },
  { id: 'getting-started', name: 'Getting Started', icon: Target },
  { id: 'ai-generator', name: 'AI Generator', icon: Zap },
  { id: 'design-tools', name: 'Design Tools', icon: Palette },
  { id: 'animation', name: 'Animation', icon: Play },
  { id: 'advanced', name: 'Advanced', icon: Code }
]

const tutorials = [
  {
    id: 'quick-start',
    title: 'DesignOS Quick Start Guide',
    description: 'Get up and running with DesignOS in under 10 minutes. Learn the basics of the interface and create your first AI-powered design.',
    category: 'getting-started',
    difficulty: 'beginner',
    duration: '8 min',
    type: 'video',
    thumbnail: '/tutorials/quick-start.jpg',
    videoUrl: '/tutorials/quick-start.mp4',
    views: 15420,
    likes: 892,
    instructor: 'Sarah Chen',
    instructorAvatar: '/instructors/sarah.jpg',
    tags: ['beginner', 'interface', 'basics'],
    resources: [
      { type: 'pdf', title: 'Quick Start Cheat Sheet', url: '/resources/quick-start.pdf' },
      { type: 'link', title: 'Sample Projects', url: '/examples' }
    ],
    chapters: [
      { title: 'Introduction', duration: '1:30' },
      { title: 'Interface Overview', duration: '2:45' },
      { title: 'Creating First Design', duration: '3:15' },
      { title: 'Exporting Your Work', duration: '1:30' }
    ]
  },
  {
    id: 'ai-prompt-mastery',
    title: 'AI Prompt Engineering Mastery',
    description: 'Master the art of writing effective prompts for AI design generation. Learn techniques, best practices, and advanced strategies.',
    category: 'ai-generator',
    difficulty: 'intermediate',
    duration: '15 min',
    type: 'video',
    thumbnail: '/tutorials/ai-prompts.jpg',
    videoUrl: '/tutorials/ai-prompts.mp4',
    views: 8934,
    likes: 567,
    instructor: 'Alex Rivera',
    instructorAvatar: '/instructors/alex.jpg',
    tags: ['ai', 'prompts', 'intermediate'],
    resources: [
      { type: 'pdf', title: 'Prompt Engineering Guide', url: '/resources/prompt-guide.pdf' },
      { type: 'code', title: 'Example Prompts', url: '/examples/prompts' }
    ],
    chapters: [
      { title: 'Understanding AI Prompts', duration: '3:00' },
      { title: 'Basic Prompt Structure', duration: '4:00' },
      { title: 'Advanced Techniques', duration: '5:00' },
      { title: 'Common Pitfalls', duration: '3:00' }
    ]
  },
  {
    id: 'visual-editor-basics',
    title: 'Visual Editor Complete Guide',
    description: 'Learn to use the powerful visual editor with drag-and-drop functionality, layers, and advanced design tools.',
    category: 'design-tools',
    difficulty: 'beginner',
    duration: '12 min',
    type: 'video',
    thumbnail: '/tutorials/visual-editor.jpg',
    videoUrl: '/tutorials/visual-editor.mp4',
    views: 12045,
    likes: 723,
    instructor: 'Maya Patel',
    instructorAvatar: '/instructors/maya.jpg',
    tags: ['editor', 'visual', 'beginner'],
    resources: [
      { type: 'pdf', title: 'Editor Shortcuts', url: '/resources/shortcuts.pdf' },
      { type: 'link', title: 'Component Library', url: '/components' }
    ],
    chapters: [
      { title: 'Editor Interface', duration: '2:30' },
      { title: 'Working with Layers', duration: '3:30' },
      { title: 'Design Tools Overview', duration: '4:00' },
      { title: 'Tips and Tricks', duration: '2:00' }
    ]
  },
  {
    id: 'animation-fundamentals',
    title: 'Animation Fundamentals',
    description: 'Create stunning animations with DesignOS. Learn keyframes, timelines, and animation principles.',
    category: 'animation',
    difficulty: 'intermediate',
    duration: '18 min',
    type: 'video',
    thumbnail: '/tutorials/animation.jpg',
    videoUrl: '/tutorials/animation.mp4',
    views: 6782,
    likes: 445,
    instructor: 'Jordan Kim',
    instructorAvatar: '/instructors/jordan.jpg',
    tags: ['animation', 'keyframes', 'timeline'],
    resources: [
      { type: 'project', title: 'Animation Examples', url: '/examples/animations' },
      { type: 'pdf', title: 'Animation Principles', url: '/resources/animation.pdf' }
    ],
    chapters: [
      { title: 'Animation Basics', duration: '4:00' },
      { title: 'Working with Timelines', duration: '5:00' },
      { title: 'Keyframe Animation', duration: '6:00' },
      { title: 'Exporting Animations', duration: '3:00' }
    ]
  },
  {
    id: 'advanced-workflows',
    title: 'Advanced Design Workflows',
    description: 'Optimize your design process with advanced workflows, automation, and professional techniques.',
    category: 'advanced',
    difficulty: 'advanced',
    duration: '22 min',
    type: 'video',
    thumbnail: '/tutorials/workflows.jpg',
    videoUrl: '/tutorials/workflows.mp4',
    views: 3456,
    likes: 234,
    instructor: 'Sarah Chen',
    instructorAvatar: '/instructors/sarah.jpg',
    tags: ['advanced', 'workflow', 'automation'],
    resources: [
      { type: 'code', title: 'Workflow Scripts', url: '/scripts/workflows' },
      { type: 'link', title: 'API Documentation', url: '/docs/api' }
    ],
    chapters: [
      { title: 'Workflow Planning', duration: '5:00' },
      { title: 'Automation Tools', duration: '6:00' },
      { title: 'Team Collaboration', duration: '6:00' },
      { title: 'Performance Optimization', duration: '5:00' }
    ]
  },
  {
    id: '3d-design-basics',
    title: '3D Design Introduction',
    description: 'Step into the third dimension. Learn 3D design principles, lighting, and rendering in DesignOS.',
    category: 'design-tools',
    difficulty: 'intermediate',
    duration: '16 min',
    type: 'video',
    thumbnail: '/tutorials/3d-design.jpg',
    videoUrl: '/tutorials/3d-design.mp4',
    views: 5234,
    likes: 389,
    instructor: 'Alex Rivera',
    instructorAvatar: '/instructors/alex.jpg',
    tags: ['3d', 'rendering', 'lighting'],
    resources: [
      { type: 'project', title: '3D Templates', url: '/templates/3d' },
      { type: 'pdf', title: '3D Design Guide', url: '/resources/3d-guide.pdf' }
    ],
    chapters: [
      { title: '3D Interface Overview', duration: '3:00' },
      { title: 'Working with 3D Objects', duration: '4:30' },
      { title: 'Lighting and Materials', duration: '5:00' },
      { title: 'Rendering Techniques', duration: '3:30' }
    ]
  }
]

const featuredInstructors = [
  {
    name: 'Sarah Chen',
    role: 'Lead Designer Educator',
    avatar: '/instructors/sarah.jpg',
    bio: '10+ years teaching design, specializes in AI-powered workflows and creative problem-solving.',
    tutorials: 12,
    students: 15420,
    rating: 4.9
  },
  {
    name: 'Alex Rivera',
    role: '3D & Animation Expert',
    avatar: '/instructors/alex.jpg',
    bio: 'Professional 3D artist and animator with experience in film and game development.',
    tutorials: 8,
    students: 8934,
    rating: 4.8
  },
  {
    name: 'Maya Patel',
    role: 'UI/UX Specialist',
    avatar: '/instructors/maya.jpg',
    bio: 'UX designer focused on creating intuitive interfaces and user-centered design solutions.',
    tutorials: 6,
    students: 12045,
    rating: 4.9
  }
]

export default function TutorialsPage() {
  const [selectedCategory, setSelectedCategory] = useState('all')
  const [searchQuery, setSearchQuery] = useState('')
  const [filteredTutorials, setFilteredTutorials] = useState(tutorials)
  const [selectedTutorial, setSelectedTutorial] = useState<typeof tutorials[0] | null>(null)
  const { announce } = useScreenReader()

  useEffect(() => {
    const filtered = tutorials.filter(tutorial => {
      const matchesCategory = selectedCategory === 'all' || tutorial.category === selectedCategory
      const matchesSearch = searchQuery === '' || 
        tutorial.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        tutorial.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        tutorial.tags.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase()))
      
      return matchesCategory && matchesSearch
    })
    
    setFilteredTutorials(filtered)
    announce(`Found ${filtered.length} tutorials`)
  }, [selectedCategory, searchQuery, announce])

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'beginner': return 'text-green-400 bg-green-400/10'
      case 'intermediate': return 'text-yellow-400 bg-yellow-400/10'
      case 'advanced': return 'text-red-400 bg-red-400/10'
      default: return 'text-gray-400 bg-gray-400/10'
    }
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
              <PlayCircle className="w-12 h-12 text-[var(--gold)] mr-4" />
              <h1 className="text-4xl md:text-5xl font-bold text-[var(--text)]">
                Video Tutorials
              </h1>
            </div>
            <p className="text-xl text-[var(--text-muted)] max-w-3xl mx-auto mb-8">
              Learn DesignOS from expert instructors with step-by-step video tutorials. From beginner basics to advanced techniques.
            </p>

            {/* Search Bar */}
            <div className="max-w-2xl mx-auto mb-8">
              <div className="relative">
                <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-[var(--text-muted)]" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search tutorials..."
                  className="w-full pl-12 pr-4 py-4 bg-[var(--dark2)] border border-[var(--border)] rounded-xl text-[var(--text)] placeholder-[var(--text-muted)] focus:outline-none focus:ring-2 focus:ring-[var(--gold)] focus:border-transparent"
                  aria-label="Search tutorials"
                />
              </div>
            </div>

            {/* Stats */}
            <div className="flex flex-wrap justify-center gap-8 text-center">
              <div>
                <div className="text-3xl font-bold text-[var(--gold)]">50+</div>
                <div className="text-[var(--text-muted)]">Video Tutorials</div>
              </div>
              <div>
                <div className="text-3xl font-bold text-[var(--gold)]">15+</div>
                <div className="text-[var(--text-muted)]">Expert Instructors</div>
              </div>
              <div>
                <div className="text-3xl font-bold text-[var(--gold)]">100K+</div>
                <div className="text-[var(--text-muted)]">Students</div>
              </div>
              <div>
                <div className="text-3xl font-bold text-[var(--gold)]">4.9</div>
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
            {tutorialCategories.map((category) => {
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

      {/* Tutorials Grid */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {filteredTutorials.length === 0 ? (
          <div className="text-center py-16">
            <PlayCircle className="w-16 h-16 text-[var(--text-muted)] mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-[var(--text)] mb-2">
              No tutorials found
            </h3>
            <p className="text-[var(--text-muted)]">
              Try adjusting your search or filter criteria.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 mb-16">
            {filteredTutorials.map((tutorial) => (
              <div key={tutorial.id} className="group">
                <div className="bg-[var(--mid)]/30 rounded-2xl overflow-hidden border border-[var(--border)] hover:border-[var(--gold)]/50 transition-all">
                  {/* Thumbnail */}
                  <div className="relative aspect-video bg-[var(--dark)] overflow-hidden">
                    <div className="absolute inset-0 bg-gradient-to-br from-[var(--gold)]/20 to-[var(--gold-light)]/10" />
                    <PlayCircle className="absolute inset-0 m-auto w-16 h-16 text-white/80 opacity-0 group-hover:opacity-100 transition-opacity" />
                    <div className="absolute top-4 left-4">
                      <span className={`px-2 py-1 text-xs rounded-full ${getDifficultyColor(tutorial.difficulty)}`}>
                        {tutorial.difficulty}
                      </span>
                    </div>
                    <div className="absolute top-4 right-4 bg-black/60 px-2 py-1 rounded text-xs text-white">
                      {tutorial.duration}
                    </div>
                  </div>

                  {/* Content */}
                  <div className="p-6">
                    <h3 className="text-lg font-semibold text-[var(--text)] mb-2 group-hover:text-[var(--gold)] transition-colors">
                      {tutorial.title}
                    </h3>
                    <p className="text-[var(--text-muted)] text-sm mb-4 line-clamp-2">
                      {tutorial.description}
                    </p>

                    {/* Instructor */}
                    <div className="flex items-center mb-4">
                      <div className="w-8 h-8 bg-[var(--gold)]/20 rounded-full mr-3" />
                      <div>
                        <div className="text-sm font-medium text-[var(--text)]">{tutorial.instructor}</div>
                        <div className="text-xs text-[var(--text-muted)]">Instructor</div>
                      </div>
                    </div>

                    {/* Stats */}
                    <div className="flex items-center justify-between text-sm text-[var(--text-muted)] mb-4">
                      <div className="flex items-center space-x-4">
                        <div className="flex items-center">
                          <Users className="w-4 h-4 mr-1" />
                          {formatViews(tutorial.views)}
                        </div>
                        <div className="flex items-center">
                          <Heart className="w-4 h-4 mr-1" />
                          {tutorial.likes}
                        </div>
                      </div>
                      <div className="flex items-center">
                        <Clock className="w-4 h-4 mr-1" />
                        {tutorial.duration}
                      </div>
                    </div>

                    {/* Tags */}
                    <div className="flex flex-wrap gap-2 mb-4">
                      {tutorial.tags.slice(0, 3).map((tag) => (
                        <span key={tag} className="px-2 py-1 bg-[var(--dark)] text-xs text-[var(--text-muted)] rounded">
                          {tag}
                        </span>
                      ))}
                    </div>

                    {/* Actions */}
                    <div className="flex items-center justify-between">
                      <button
                        onClick={() => setSelectedTutorial(tutorial)}
                        className="flex items-center space-x-2 text-[var(--gold)] hover:text-[var(--gold-light)] font-medium text-sm"
                      >
                        <Play className="w-4 h-4" />
                        <span>Watch Now</span>
                      </button>
                      <div className="flex items-center space-x-2">
                        {tutorial.resources.length > 0 && (
                          <button className="p-2 text-[var(--text-muted)] hover:text-[var(--text)]">
                            <Download className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Featured Instructors */}
        <div className="mb-16">
          <h2 className="text-2xl font-bold text-[var(--text)] mb-8 text-center">
            Meet Our Instructors
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {featuredInstructors.map((instructor) => (
              <div key={instructor.name} className="text-center">
                <div className="w-24 h-24 bg-[var(--gold)]/20 rounded-full mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-[var(--text)] mb-1">
                  {instructor.name}
                </h3>
                <p className="text-[var(--text-muted)] text-sm mb-2">
                  {instructor.role}
                </p>
                <p className="text-[var(--text-muted)] text-sm mb-4 line-clamp-2">
                  {instructor.bio}
                </p>
                <div className="flex items-center justify-center space-x-4 text-sm text-[var(--text-muted)]">
                  <div className="flex items-center">
                    <BookOpen className="w-4 h-4 mr-1" />
                    {instructor.tutorials}
                  </div>
                  <div className="flex items-center">
                    <Users className="w-4 h-4 mr-1" />
                    {formatViews(instructor.students)}
                  </div>
                  <div className="flex items-center">
                    <Star className="w-4 h-4 mr-1 text-[var(--gold)]" />
                    {instructor.rating}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Call to Action */}
        <div className="text-center bg-gradient-to-r from-[var(--gold)]/10 to-[var(--gold-light)]/10 rounded-2xl p-8 border border-[var(--gold)]/20">
          <Lightbulb className="w-12 h-12 text-[var(--gold)] mx-auto mb-4" />
          <h3 className="text-2xl font-bold text-[var(--text)] mb-4">
            Want to become an instructor?
          </h3>
          <p className="text-[var(--text-muted)] mb-6 max-w-2xl mx-auto">
            Share your expertise with thousands of designers. Join our instructor program and create engaging tutorials that help others learn DesignOS.
          </p>
          <div className="flex flex-wrap justify-center gap-4">
            <Link
              href="/instructor-application"
              className="flex items-center space-x-2 px-6 py-3 bg-[var(--gold)] hover:bg-[var(--gold-light)] text-[var(--dark)] font-medium rounded-lg transition-colors border-0"
            >
              <Award className="w-4 h-4" />
              <span>Apply to Teach</span>
            </Link>
            <Link
              href="/tutorials/guidelines"
              className="flex items-center space-x-2 px-6 py-3 bg-[var(--mid)] hover:bg-[var(--mid)]/80 text-[var(--text)] font-medium rounded-lg transition-colors border border-[var(--border)]"
            >
              <FileText className="w-4 h-4" />
              <span>View Guidelines</span>
            </Link>
          </div>
        </div>
      </div>

      {/* Tutorial Modal */}
      {selectedTutorial && (
        <div className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4">
          <div className="bg-[var(--dark)] rounded-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-xl font-semibold text-[var(--text)]">
                  {selectedTutorial.title}
                </h3>
                <button
                  onClick={() => setSelectedTutorial(null)}
                  className="p-2 text-[var(--text-muted)] hover:text-[var(--text)]"
                >
                  ×
                </button>
              </div>

              <div className="aspect-video bg-[var(--mid)] rounded-lg mb-6 flex items-center justify-center">
                <PlayCircle className="w-16 h-16 text-[var(--gold)]" />
              </div>

              <p className="text-[var(--text-muted)] mb-6">
                {selectedTutorial.description}
              </p>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <h4 className="font-semibold text-[var(--text)] mb-3">Chapters</h4>
                  <div className="space-y-2">
                    {selectedTutorial.chapters.map((chapter, index) => (
                      <div key={index} className="flex items-center justify-between p-3 bg-[var(--mid)]/50 rounded-lg">
                        <span className="text-sm text-[var(--text)]">{chapter.title}</span>
                        <span className="text-xs text-[var(--text-muted)]">{chapter.duration}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div>
                  <h4 className="font-semibold text-[var(--text)] mb-3">Resources</h4>
                  <div className="space-y-2">
                    {selectedTutorial.resources.map((resource, index) => (
                      <a
                        key={index}
                        href={resource.url}
                        className="flex items-center justify-between p-3 bg-[var(--mid)]/50 rounded-lg hover:bg-[var(--mid)] transition-colors"
                      >
                        <span className="text-sm text-[var(--text)]">{resource.title}</span>
                        <Download className="w-4 h-4 text-[var(--text-muted)]" />
                      </a>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
      <Footer />
    </div>
  )
}

